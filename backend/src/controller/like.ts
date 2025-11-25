import { Request, Response } from "express"
import { verifyToken } from "../utils/jwt"
import { prisma } from "../prisma/client"
import { getIO } from "../utils/websocket"
import { invalidateThreadsCache } from "./thread"

export const toggleLikeThread = async (req: Request, res: Response) => {
    try {
        const { thread_id } = req.body
        const token = req.headers.authorization?.split(" ")[1]
        const { id: user_id } = verifyToken(String(token))
        
        console.log('User ID:', user_id)
        console.log('Thread ID:', thread_id)

        // Validasi: Cek apakah thread exists
        const thread = await prisma.threads.findUnique({
            where: { id: thread_id },
            include: {
                _count: {
                    select: {
                        likes: true
                    }
                }
            }
        })

        if (!thread) {
            return res.status(404).json({
                code: 404,
                status: "error",
                message: "Thread not found"
            })
        }

        // Cek apakah like sudah ada
        const existingLike = await prisma.likes.findUnique({
            where: {
                user_id_thread_id: {
                    user_id: user_id,
                    thread_id: thread_id
                }
            }
        })

        let result;
        let action;
        let total_likes;

        if (existingLike) {
            // Jika sudah like, lakukan UNLIKE (hapus like)
            await prisma.likes.delete({
                where: {
                    user_id_thread_id: {
                        user_id: user_id,
                        thread_id: thread_id
                    }
                }
            })

            // Get updated like count
            const updatedThread = await prisma.threads.findUnique({
                where: { id: thread_id },
                include: {
                    _count: {
                        select: {
                            likes: true
                        }
                    }
                }
            })

            total_likes = updatedThread?._count.likes || 0;

            result = {
                "message": "Tweet unliked successfully",
                "thread_id": thread_id,
                "user_id": user_id,
                "action": "unlike",
                "total_likes": total_likes,
                "is_liked": false
            }
            action = 'unlike'
            console.log(`User ${user_id} unliked thread ${thread_id}`)
            
            // ✅ INVALIDATE CACHE SETELAH UNLIKE
            await invalidateThreadsCache(user_id);
            console.log(`🗑️ Cache invalidated after unlike`);

        } else {
            // Jika belum like, buat LIKE baru
            const like = await prisma.likes.create({
                data: {
                    user_id: user_id,
                    thread_id: thread_id,
                    created_by: user_id,
                    updated_by: user_id
                }
            })

            // Get updated like count
            const updatedThread = await prisma.threads.findUnique({
                where: { id: thread_id },
                include: {
                    _count: {
                        select: {
                            likes: true
                        }
                    }
                }
            })

            total_likes = updatedThread?._count.likes || 0;

            result = {
                "message": "Tweet liked successfully",
                "thread_id": thread_id,
                "user_id": user_id,
                "like_id": like.id,
                "action": "like",
                "total_likes": total_likes,
                "is_liked": true
            }
            action = 'like'
            console.log(`User ${user_id} liked thread ${thread_id}`)
            
            // ✅ INVALIDATE CACHE SETELAH LIKE
            await invalidateThreadsCache(user_id);
            console.log(`🗑️ Cache invalidated after like`);
        }

        // WebSocket broadcast dengan data yang lengkap
        try {
            const io = getIO();
                io.emit('like_updated', {
                    data: {
                        thread_id: thread_id,
                        user_id: user_id,
                        action: action,
                        total_likes: total_likes,
                        is_liked: action === 'like',
                        thread_owner_id: user_id // Tambahkan ini untuk notifikasi
                    }
                });
                console.log(`[WebSocket] Broadcast ${action} for thread ${thread_id} - Total likes: ${total_likes}`)
        } catch (wsError) {
            console.error('WebSocket broadcast error:', wsError);
        }

        return res.status(200).json(result)

    } catch (error: any) {
        console.error('Error toggle like:', error);
        
        // Handle unique constraint error (seharusnya sudah dihandle oleh logic di atas)
        if (error.code === 'P2002') {
            // Jika masih terjadi error unique, coba unlike
            try {
                const { thread_id } = req.body
                const token = req.headers.authorization?.split(" ")[1]
                const { id: user_id } = verifyToken(String(token))
                
                await prisma.likes.delete({
                    where: {
                        user_id_thread_id: {
                            user_id: user_id,
                            thread_id: thread_id
                        }
                    }
                })

                // Get updated like count
                const updatedThread = await prisma.threads.findUnique({
                    where: { id: thread_id },
                    include: {
                        _count: {
                            select: {
                                likes: true
                            }
                        }
                    }
                })

                const total_likes = updatedThread?._count.likes || 0;

                // ✅ INVALIDATE CACHE DI ERROR HANDLER JUGA
                await invalidateThreadsCache(user_id);
                console.log(`🗑️ Cache invalidated in error handler`);

                return res.status(200).json({
                    "message": "Tweet unliked successfully",
                    "thread_id": thread_id,
                    "user_id": user_id,
                    "action": "unlike",
                    "total_likes": total_likes,
                    "is_liked": false
                })
            } catch (deleteError) {
                return res.status(400).json({
                    code: 400,
                    status: "error",
                    message: "Already liked this thread"
                });
            }
        }

        // Handle foreign key constraint error
        if (error.code === 'P2003') {
            return res.status(404).json({
                code: 404,
                status: "error",
                message: "Thread not found"
            });
        }

        // Handle not found error ketika delete
        if (error.code === 'P2025') {
            return res.status(404).json({
                code: 404,
                status: "error",
                message: "Like not found"
            });
        }
        
        return res.status(500).json({
            code: 500,
            status: "error",
            message: "Internal server error",
            error: error.message
        });
    }
}






// export const toggleLikeThread = async (req: Request, res: Response) => {
//     try {
//         const { thread_id } = req.body
//         const token = req.headers.authorization?.split(" ")[1]
//         const { id: user_id } = verifyToken(String(token))
        
//         console.log('User ID:', user_id)
//         console.log('Thread ID:', thread_id)

//         // Validasi: Cek apakah thread exists
//         const thread = await prisma.threads.findUnique({
//             where: { id: thread_id },
//             include: {
//                 _count: {
//                     select: {
//                         likes: true
//                     }
//                 }
//             }
//         })

//         if (!thread) {
//             return res.status(404).json({
//                 code: 404,
//                 status: "error",
//                 message: "Thread not found"
//             })
//         }

//         // Cek apakah like sudah ada
//         const existingLike = await prisma.likes.findUnique({
//             where: {
//                 user_id_thread_id: {
//                     user_id: user_id,
//                     thread_id: thread_id
//                 }
//             }
//         })

//         let result;
//         let action;
//         let total_likes;

//         if (existingLike) {
//             // Jika sudah like, lakukan UNLIKE (hapus like)
//             await prisma.likes.delete({
//                 where: {
//                     user_id_thread_id: {
//                         user_id: user_id,
//                         thread_id: thread_id
//                     }
//                 }
//             })

//             // Get updated like count
//             const updatedThread = await prisma.threads.findUnique({
//                 where: { id: thread_id },
//                 include: {
//                     _count: {
//                         select: {
//                             likes: true
//                         }
//                     }
//                 }
//             })

//             total_likes = updatedThread?._count.likes || 0;

//             result = {
//                 "message": "Tweet unliked successfully",
//                 "thread_id": thread_id,
//                 "user_id": user_id,
//                 "action": "unlike",
//                 "total_likes": total_likes,
//                 "is_liked": false
//             }
//             action = 'unlike'
//             console.log(`User ${user_id} unliked thread ${thread_id}`)
//         } else {
//             // Jika belum like, buat LIKE baru
//             const like = await prisma.likes.create({
//                 data: {
//                     user_id: user_id,
//                     thread_id: thread_id,
//                     created_by: user_id,
//                     updated_by: user_id
//                 }
//             })

//             // Get updated like count
//             const updatedThread = await prisma.threads.findUnique({
//                 where: { id: thread_id },
//                 include: {
//                     _count: {
//                         select: {
//                             likes: true
//                         }
//                     }
//                 }
//             })

//             total_likes = updatedThread?._count.likes || 0;

//             result = {
//                 "message": "Tweet liked successfully",
//                 "thread_id": thread_id,
//                 "user_id": user_id,
//                 "like_id": like.id,
//                 "action": "like",
//                 "total_likes": total_likes,
//                 "is_liked": true
//             }
//             action = 'like'
//             console.log(`User ${user_id} liked thread ${thread_id}`)
//         }

//         // WebSocket broadcast dengan data yang lengkap
//         try {
//             const io = getIO();
//                 io.emit('like_updated', {
//                     data: {
//                         thread_id: thread_id,
//                         user_id: user_id,
//                         action: action,
//                         total_likes: total_likes,
//                         is_liked: action === 'like',
//                         thread_owner_id: user_id // Tambahkan ini untuk notifikasi
//                     }
//                 });
//                 console.log(`[WebSocket] Broadcast ${action} for thread ${thread_id} - Total likes: ${total_likes}`)
//         } catch (wsError) {
//             console.error('WebSocket broadcast error:', wsError);
//         }

//         return res.status(200).json(result)

//     } catch (error: any) {
//         console.error('Error toggle like:', error);
        
//         // Handle unique constraint error (seharusnya sudah dihandle oleh logic di atas)
//         if (error.code === 'P2002') {
//             // Jika masih terjadi error unique, coba unlike
//             try {
//                 const { thread_id } = req.body
//                 const token = req.headers.authorization?.split(" ")[1]
//                 const { id: user_id } = verifyToken(String(token))
                
//                 await prisma.likes.delete({
//                     where: {
//                         user_id_thread_id: {
//                             user_id: user_id,
//                             thread_id: thread_id
//                         }
//                     }
//                 })

//                 // Get updated like count
//                 const updatedThread = await prisma.threads.findUnique({
//                     where: { id: thread_id },
//                     include: {
//                         _count: {
//                             select: {
//                                 likes: true
//                             }
//                         }
//                     }
//                 })

//                 const total_likes = updatedThread?._count.likes || 0;

//                 return res.status(200).json({
//                     "message": "Tweet unliked successfully",
//                     "thread_id": thread_id,
//                     "user_id": user_id,
//                     "action": "unlike",
//                     "total_likes": total_likes,
//                     "is_liked": false
//                 })
//             } catch (deleteError) {
//                 return res.status(400).json({
//                     code: 400,
//                     status: "error",
//                     message: "Already liked this thread"
//                 });
//             }
//         }

//         // Handle foreign key constraint error
//         if (error.code === 'P2003') {
//             return res.status(404).json({
//                 code: 404,
//                 status: "error",
//                 message: "Thread not found"
//             });
//         }

//         // Handle not found error ketika delete
//         if (error.code === 'P2025') {
//             return res.status(404).json({
//                 code: 404,
//                 status: "error",
//                 message: "Like not found"
//             });
//         }
        
//         return res.status(500).json({
//             code: 500,
//             status: "error",
//             message: "Internal server error",
//             error: error.message
//         });
//     }
// }