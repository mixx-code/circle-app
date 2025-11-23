import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { loginSchema, registerSchema, User } from "../validation/auth";
import { prisma } from "../prisma/client";
import { signToken, verifyToken } from "../utils/jwt";
import { any } from "joi";

const hashPassword = (password: string) => {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds)
}

const comparePassword = (passwrod: string, hashPass: string) => {
    return bcrypt.compare(passwrod, hashPass);
}


export const handleRegister = async (req: Request, res: Response) => {
    try {
        const { error } = registerSchema.validate(req.body)
        if (error) return res.status(400).json({ message: error.message })

        const { username, full_name, email, password }: User = req.body

        const passhash = await hashPassword(password)

        const createUser = await prisma.users.create({
            data: {
                username,
                full_name,
                email,
                password: passhash,
            },
        })

        const token = signToken({
            id: createUser.id,
            username: createUser.username
        })

        return res.status(200).json({
            "code": 200,
            "status": "success",
            message: "Registrasi berhasil. Akun berhasil dibuat.",
            data: {
                user_id: createUser.id,
                username: createUser.username,
                full_name: createUser.password,
                email: createUser.email,
                token: token
            }
        })

    } catch (error: any) {
        if (error.code === "P2002") {
            return res.status(400).json({
                message: "email sudah dipakai"
            })
        }
        return res.status(500).json({
            message: "field created data user",
            error: error
        })

    }

}


export const handleLogin = async (req: Request, res: Response) => {
    try {
        const { error } = loginSchema.validate(req.body)
        if (error) return res.status(400).json({ message: error.message })

        const { identifier, password } = req.body

        const user = await prisma.users.findFirst({
            where: {
                OR: [
                    { email: identifier },
                    { username: identifier }
                ]
            }
        })

        if (!user) return res.status(404).json({ message: "Email/Username tidak ditemukan" })

        const cekPassword = await comparePassword(password, user.password)

        if (!cekPassword) return res.status(404).json({ message: "Email atau password salah" })

        const token = signToken({
            id: user.id,
            username: user.username
        })

        return res.status(200).json({
            "code": 200,
            "status": "success",
            "message": "Login successful.",
            data: {
                user_id: user.id,
                username: user.username,
                full_name: user.full_name,
                email: user.email,
                avatar: user.photo_profile,
                token: token
            }
        })

    } catch (error) {
        return res.status(500).json({
            message: "field created data user",
            error: error
        })
    }
}


export const getProfile = async (req: Request, res: Response) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        const { id } = verifyToken(String(token));

        console.log("token di controller: ", token)
        const dataProfile = await prisma.users.findUnique({
            where: {
                id: id
            },
            include: {
                _count: {
                    select: {
                        Follower: true,
                        following: true
                    }
                }
            }
        })

        const formatResponse = {
            "id": dataProfile?.id,
            "username": dataProfile?.username,
            "name": dataProfile?.full_name,
            "avatar": dataProfile?.photo_profile,
            "cover_photo": dataProfile?.cover_photo,
            "bio": dataProfile?.bio,
            "follower_count": dataProfile?._count.Follower,
            "following_count": dataProfile?._count.following,
        }

        if (!dataProfile) return res.status(400).json({ message: "data user kosong", data: dataProfile })

        return res.status(200).json({
            message: "success get data profile",
            data: formatResponse
        })

    } catch (error) {
        return res.status(500).json({
            message: "server error",
            error: error
        })
    }
}