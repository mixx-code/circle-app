import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { loginSchema, registerSchema, User } from "../validation/auth";
import { prisma } from "../prisma/client";
import { signToken, verifyToken } from "../utils/jwt";
import { any } from "joi";
import { invalidateThreadsCache } from "./thread";

export const hashPassword = (password: string) => {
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

export const editProfile = async (req: Request, res: Response) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        const { id } = verifyToken(String(token));

        const { username, name, bio } = req.body;

        // 1. CEK USER EXISTS
        const currentUser = await prisma.users.findUnique({
            where: { id: id },
            select: { username: true, full_name: true, bio: true, photo_profile: true, cover_photo: true }
        });

        if (!currentUser) {
            return res.status(404).json({
                code: 404,
                status: "error",
                message: "User tidak ditemukan"
            });
        }

        // 2. VALIDASI USERNAME
        if (username && username !== currentUser.username) {
            const existingUser = await prisma.users.findFirst({
                where: { username: username, id: { not: id } }
            });

            if (existingUser) {
                return res.status(400).json({
                    code: 400,
                    status: "error",
                    message: "Username sudah dipakai"
                });
            }
        }

        // 3. BUILD UPDATE DATA
        const updateData: any = {};

        if (username !== undefined) updateData.username = username;
        if (name !== undefined) updateData.full_name = name;
        if (bio !== undefined) updateData.bio = bio;

        // 4. HANDLE FILE UPLOADS - PAKE MINIO URLs
        const files = (req as any).files;
        const minioUrls = (req as any).minioUrls;

        // Handle avatar - PRIORITAS MINIO
        if (minioUrls && minioUrls.avatar) {
            updateData.photo_profile = minioUrls.avatar;
            console.log("✅ Using MinIO avatar URL:", minioUrls.avatar);
        } else if (files && files.avatar) {
            // Fallback ke local file
            const avatarFile = files.avatar[0];
            updateData.photo_profile = `/uploads/${avatarFile.filename}`;
            console.log("⚠️ Using local avatar file");
        }

        // Handle cover_photo - PRIORITAS MINIO  
        if (minioUrls && minioUrls.cover) {
            updateData.cover_photo = minioUrls.cover;
            console.log("✅ Using MinIO cover URL:", minioUrls.cover);
        } else if (files && files.cover_photo) {
            // Fallback ke local file
            const coverFile = files.cover_photo[0];
            updateData.cover_photo = `/uploads/${coverFile.filename}`;
            console.log("⚠️ Using local cover file");
        }


        // 5. UPDATE KE DATABASE
        const updatedUser = await prisma.users.update({
            where: { id: id },
            data: {
                username: updateData.username,
                full_name: updateData.full_name,
                bio: updateData.bio,
                photo_profile: updateData.photo_profile,
                cover_photo: updateData.cover_photo,
            },
        });

        await invalidateThreadsCache(id);
        console.log(`🗑️ Cache invalidated after edit profile`);


        return res.status(200).json({
            code: 200,
            status: "success",
            message: "Edit profile berhasil.",
            data: {
                user_id: updatedUser.id,
                username: updatedUser.username,
                name: updatedUser.full_name,
                avatar: updatedUser.photo_profile,
                cover_photo: updatedUser.cover_photo,
                bio: updatedUser.bio,
            }
        });

    } catch (error: any) {
        console.error("Error in editProfile:", error);

        if (error.code === "P2002") {
            return res.status(400).json({
                code: 400,
                status: "error",
                message: "Username sudah dipakai"
            });
        }

        return res.status(500).json({
            code: 500,
            status: "error",
            message: "Gagal edit data profile"
        });
    }
};

export const searchUsers = async (req: Request, res: Response) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        const { id } = verifyToken(String(token));
        const currentUserId = Number(id);

        const { keyword } = req.query;

        const users = await prisma.users.findMany({
            where: {
                OR: [
                    { username: { contains: String(keyword), mode: 'insensitive' } },
                    { full_name: { contains: String(keyword), mode: 'insensitive' } }
                ]
            },
            select: {
                id: true,
                username: true,
                full_name: true,
                photo_profile: true
            },
            take: 10 // Limit hasil pencarian
        });

        // Ambil daftar user yang sudah di-follow oleh current user
        const userFollows = await prisma.following.findMany({
            where: {
                follower_id: currentUserId
            },
            select: {
                following_id: true
            }
        });

        // Convert ke Set untuk pencarian yang lebih efisien
        const followingIds = new Set(userFollows.map(follow => follow.following_id));

        // Tambahkan field is_following dan is_my_account ke setiap user
        const usersWithFollowingStatus = users.map(user => ({
            ...user,
            is_following: followingIds.has(user.id),
            is_my_account: user.id === currentUserId
        }));

        return res.status(200).json({
            code: 200,
            status: "success",
            data: {
                users: usersWithFollowingStatus
            }
        });
    } catch (error) {
        console.error("Error searching users:", error);
        return res.status(500).json({
            code: 500,
            status: "error",
            message: "Internal server error"
        });
    }
};