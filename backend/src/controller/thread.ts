import { Request, Response } from "express";
import { prisma } from "../prisma/client";
import { verifyToken } from "../utils/jwt";
import { getIO } from "../utils/websocket";
import redisClient from "../redisClient";



export const getThreadsWithCache = async (limit: number, userId: number) => {
    const cacheKey = `threads:limit:${limit}:user:${userId}`;

    // Cek dulu di Redis
    const cachedThreads = await redisClient.get(cacheKey);

    if (cachedThreads) {
        console.log('✅ Data diambil dari Redis cache');
        return JSON.parse(cachedThreads);
    }

    // Kalo ga ada di cache, query dari database
    console.log('🔄 Data diambil dari database');
    const threads = await prisma.threads.findMany({
        take: Number(limit),
        orderBy: {
            created_at: "desc",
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
            _count: {
                select: {
                    likes: true,
                    replies: true,
                },
            },
            likes: {
                include: {
                    user: {
                        select: {
                            id: true,
                        },
                    },
                },
            },
        },
    });

    const threadsWithIsLiked = threads.map((thread) => ({
        ...thread,
        isLiked: thread.likes.some((like) => like.user_id === Number(userId)),
    }));

    const formattedThreads = threadsWithIsLiked.map((thread) => ({
        id: thread.id,
        content: thread.content,
        image: thread.image,
        user: {
            id: thread.user.id,
            username: thread.user.username,
            full_name: thread.user.full_name,
            photo_profile: thread.user.photo_profile,
        },
        created_at: thread.created_at,
        likes: thread._count.likes,
        replies_count: thread._count.replies,
        isLiked: thread.isLiked,
    }));

    // Simpan ke Redis dengan expire time (contoh: 5 menit)
    await redisClient.setEx(cacheKey, 300, JSON.stringify(formattedThreads));

    return formattedThreads;
};

// Function untuk invalidate cache ketika ada thread baru
export const invalidateThreadsCache = async (userId: number) => {
    const pattern = `threads:limit:*:user:${userId}`;

    // Hapus semua cache yang related ke user ini
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
        await redisClient.del(keys);
        console.log(`🗑️ Cache invalidated for user ${userId}`);
    }
};


export const getThreads = async (req: Request, res: Response) => {
    const token = req.headers.authorization?.split(" ")[1];
    const { id } = verifyToken(String(token));
    const idNumber = Number(id); 
    console.log(id);
    const { limit = 10 } = req.query;

    console.log("ini limit: ", limit);

    try {
        const threads = await getThreadsWithCache(Number(limit), idNumber);

        res.status(200).json({
            code: 200,
            status: "success",
            message: "Get Data Thread Successfully",
            data: threads,
        });
    } catch (error) {
        console.error('Error getting threads:', error);
        res.status(500).json({
            message: "Internal server error",
        });
    }
};

export const createThread = async (req: Request, res: Response) => {
    try {
        const { content } = req.body;
        const token = req.headers.authorization?.split(" ")[1];
        const { id } = verifyToken(String(token));
        console.log("User ID:", id);

        let imageThread: string | undefined = undefined;

        const file = (req as any).file;
        // PRIORITY 1: Gunakan MinIO URL jika berhasil
        if ((req as any).minioFileUrl) {
            imageThread = (req as any).minioFileUrl;
            console.log("✅ Using MinIO URL:", imageThread);
        }
        // PRIORITY 2: Fallback ke local file
        else if (file && file.filename) {
            imageThread = `/uploads/${file.filename}`;
            console.log("⚠️ Using local file:", imageThread);
        }

        if (!content || content.trim() === "") {
            return res.status(400).json({
                code: 400,
                status: "error",
                message: "Content is required",
            });
        }

        const create = await prisma.threads.create({
            data: {
                content: content.trim(),
                image: imageThread,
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
            },
        });

        await invalidateThreadsCache(id);
        console.log(`🗑️ Cache invalidated after creating new thread`);

        // Format data thread yang baru dibuat
        const newThreadData = {
            id: create.id,
            content: create.content,
            image: create.image,
            user: create.user,
            created_at: create.created_at,
            likes: 0,
            replies: 0,
            isLiked: false,
        };

        // Broadcast thread baru ke semua connected clients
        try {
            const io = getIO();
            io.emit("new_thread", {
                type: "NEW_THREAD",
                message: "New thread created!",
                data: newThreadData,
                timestamp: new Date().toISOString(),
            });
            console.log(`[WebSocket] Broadcast new thread: ${create.id}`);
        } catch (wsError) {
            console.error("WebSocket broadcast error:", wsError);
            // Jangan gagalkan request utama jika WebSocket error
        }

        const formatResult = {
            code: 200,
            status: "success",
            message: "Thread berhasil diposting.",
            data: {
                tweet: newThreadData,
                broadcast: {
                    sent: true,
                    event: "new_thread",
                },
            },
        };

        return res.status(201).json(formatResult);
    } catch (error) {
        console.error("Error creating thread:", error);
        return res.status(500).json({
            code: 500,
            status: "error",
            message: "Internal server error",
        });
    }
};


export const getThreadById = async (req: Request, res: Response) => {
    const token = req.headers.authorization?.split(" ")[1];
    const { id: userId } = verifyToken(String(token));
    const { idThread } = req.params;
    const id = Number(idThread)

    console.log("Thread ID:", id);
    // console.log("User ID:", userId);

    try {
        const thread = await prisma.threads.findUnique({
            where: {
                id: id,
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
                _count: {
                    select: {
                        likes: true,
                        replies: true,
                    },
                },
                likes: {
                    include: {
                        user: {
                            select: {
                                id: true,
                            },
                        },
                    },
                },
                replies: {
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
                        created_at: "desc",
                    },
                },
            },
        });

        if (!thread) {
            return res.status(404).json({
                code: 404,
                status: "error",
                message: "Thread not found",
            });
        }

        const threadWithIsLiked = {
            ...thread,
            isLiked: thread.likes.some((like) => like.user_id === userId),
        };

        const formattedThread = {
            id: threadWithIsLiked.id,
            content: threadWithIsLiked.content,
            image: threadWithIsLiked.image,
            user: {
                id: threadWithIsLiked.user.id,
                username: threadWithIsLiked.user.username,
                full_name: threadWithIsLiked.user.full_name,
                photo_profile: threadWithIsLiked.user.photo_profile,
            },
            created_at: threadWithIsLiked.created_at,
            likes: threadWithIsLiked._count.likes,
            replies_count: threadWithIsLiked._count.replies,
            isLiked: threadWithIsLiked.isLiked,
            replies: threadWithIsLiked.replies.map((reply) => ({
                id: reply.id,
                content: reply.content,
                image: reply.image,
                user: {
                    id: reply.user.id,
                    username: reply.user.username,
                    full_name: reply.user.full_name,
                    photo_profile: reply.user.photo_profile,
                },
                created_at: reply.created_at,
            })),
        };

        res.status(200).json({
            code: 200,
            status: "success",
            message: "Get Thread by ID Successfully",
            data: formattedThread,
        });
    } catch (error) {
        console.error("Error getting thread by ID:", error);
        res.status(500).json({
            code: 500,
            status: "error",
            message: "Internal server error",
            error: error instanceof Error ? error.message : error,
        });
    }
};






// export const getThreads = async (req: Request, res: Response) => {
//     const token = req.headers.authorization?.split(" ")[1];
//     const { id } = verifyToken(String(token));
//     console.log(id);
//     const { limit } = req.query;

//     console.log("ini limit: ", limit);

//     try {
//         const threads = await prisma.threads.findMany({
//             take: Number(limit),
//             orderBy: {
//                 created_at: "desc",
//             },
//             include: {
//                 user: {
//                     select: {
//                         id: true,
//                         username: true,
//                         full_name: true,
//                         photo_profile: true,
//                     },
//                 },
//                 _count: {
//                     select: {
//                         likes: true,
//                         replies: true,
//                     },
//                 },
//                 likes: {
//                     include: {
//                         user: {
//                             select: {
//                                 id: true,
//                             },
//                         },
//                     },
//                 },
//             },
//         });

//         const threadsWithIsLiked = threads.map((thread) => ({
//             ...thread,
//             isLiked: thread.likes.some((like) => like.user_id === id), // Cek apakah current user sudah like
//         }));

//         const formattedThreads = threadsWithIsLiked.map((thread) => ({
//             id: thread.id,
//             content: thread.content,
//             image: thread.image,
//             user: {
//                 id: thread.user.id,
//                 username: thread.user.username,
//                 full_name: thread.user.full_name,
//                 photo_profile: thread.user.photo_profile,
//             },
//             created_at: thread.created_at,
//             likes: thread._count.likes,
//             replies_count: thread._count.replies,
//             isLiked: thread.isLiked,
//         }));

//         res.status(200).json({
//             code: 200,
//             status: "success",
//             message: "Get Data Thread Successfully",
//             data: formattedThreads,
//         });
//     } catch (error) {
//         res.status(500).json({
//             message: error,
//         });
//     }
// };