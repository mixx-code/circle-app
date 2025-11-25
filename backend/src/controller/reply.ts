import { Request, Response } from "express";
import { verifyToken } from "../utils/jwt";
import { prisma } from "../prisma/client";
import { getIO } from "../utils/websocket";


export const getRepliesByThread = async (req: Request, res: Response) => {
    try {
        const { thread_id } = req.query;
        const id = Number(thread_id)
        console.log("thread_id: ", thread_id);

        // Validasi thread_id
        if (!id) {
            return res.status(400).json({
                code: 400,
                status: "error",
                message: "Thread ID is required",
            });
        }

        const replies = await prisma.replies.findMany({
            where: {
                thread_id: id
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        full_name: true,
                        photo_profile: true,
                    },
                },
            },
            orderBy: {
                created_at: 'desc'
            }
        });

        const formatReply = replies.map((reply) => {
            return {
                id: reply.id,
                content: reply.content,
                image: reply.image, // jangan lupa include image jika ada
                user: {
                    id: reply.user.id,
                    username: reply.user.username,
                    full_name: reply.user.full_name, // atau full_name tergantung kebutuhan
                    photo_profile: reply.user.photo_profile,
                },
                created_at: reply.created_at,
            };
        });


        return res.status(200).json({
            code: 200,
            status: "success",
            data: {
                replies: formatReply
            }
        });

    } catch (error) {
        console.error("Error fetching replies:", error);
        return res.status(500).json({
            code: 500,
            status: "error",
            message: "Internal server error",
        });
    }
};

export const createReply = async (req: Request, res: Response) => {
    try {
        const { content, thread_id } = req.body;
        const token = req.headers.authorization?.split(" ")[1];
        const { id } = verifyToken(String(token));
        console.log("User ID:", id);

        let imageReply: string | undefined = undefined;

        const file = (req as any).file;
        // PRIORITY 1: Gunakan MinIO URL jika berhasil
        if ((req as any).minioFileUrl) {
            imageReply = (req as any).minioFileUrl;
            console.log("✅ Using MinIO URL:", imageReply);
        }
        // PRIORITY 2: Fallback ke local file
        else if (file && file.filename) {
            imageReply = `/uploads/${file.filename}`;
            console.log("⚠️ Using local file:", imageReply);
        }

        // Validasi required fields
        if (!content || content.trim() === "") {
            return res.status(400).json({
                code: 400,
                status: "error",
                message: "Content is required",
            });
        }

        if (!thread_id) {
            return res.status(400).json({
                code: 400,
                status: "error",
                message: "Thread ID is required",
            });
        }

        // Cek apakah thread exists
        const threadExists = await prisma.threads.findUnique({
            where: { id: parseInt(thread_id) }
        });

        if (!threadExists) {
            return res.status(404).json({
                code: 404,
                status: "error",
                message: "Thread not found",
            });
        }

        // Create reply
        const create = await prisma.replies.create({
            data: {
                content: content.trim(),
                image: imageReply,
                user_id: id,
                thread_id: parseInt(thread_id),
                created_by: id,
                updated_by: id,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        full_name: true,
                        photo_profile: true,
                    },
                },
                thread: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                username: true,
                                full_name: true,
                            }
                        }
                    }
                },
            },
        });

        // Format data reply yang baru dibuat
        const newReplyData = {
            id: create.id,
            content: create.content,
            image: create.image,
            user: create.user,
            thread_id: create.thread_id,
            created_at: create.created_at,
            thread: {
                id: create.thread.id,
                content: create.thread.content,
                user: create.thread.user
            }
        };

        // Broadcast reply baru ke semua connected clients
        try {
            const io = getIO();
            io.emit("new_reply", {
                type: "NEW_REPLY",
                message: "New reply created!",
                data: newReplyData,
                timestamp: new Date().toISOString(),
            });
            console.log(`[WebSocket] Broadcast new reply: ${create.id}`);
        } catch (wsError) {
            console.error("WebSocket broadcast error:", wsError);
            // Jangan gagalkan request utama jika WebSocket error
        }

        const formatResult = {
            code: 201,
            status: "success",
            message: "Reply berhasil diposting.",
            data: {
                reply: newReplyData,
                broadcast: {
                    sent: true,
                    event: "new_reply",
                },
            },
        };

        return res.status(201).json(formatResult);
    } catch (error) {
        console.error("Error creating reply:", error);
        return res.status(500).json({
            code: 500,
            status: "error",
            message: "Internal server error",
        });
    }
};