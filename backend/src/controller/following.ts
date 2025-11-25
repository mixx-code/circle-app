import { Request, Response } from "express";
import { prisma } from "../prisma/client";
import { verifyToken } from "../utils/jwt";
import { getIO } from "../utils/websocket";

// Type guards untuk check type response
function isFollowerResponse(follow: any): follow is { userFollower: any } {
    return follow.userFollower !== undefined;
}

function isFollowingResponse(follow: any): follow is { userFollowing: any } {
    return follow.userFollowing !== undefined;
}

export const getFollows = async (req: Request, res: Response) => {
    try {
        const { type } = req.query;
        console.log("type: ", type);
        const token = req.headers.authorization?.split(" ")[1];
        const { id } = verifyToken(String(token));

        let response;
        if (type === 'followers') {
            response = await prisma.following.findMany({
                where: {
                    following_id: Number(id) // User yang difollow adalah current user
                },
                include: {
                    userFollower: { // User yang memfollow current user
                        select: {
                            id: true,
                            username: true,
                            full_name: true,
                            photo_profile: true,
                        }
                    },
                },
                orderBy: {
                    create_at: 'desc'
                }
            });
        } else if (type === 'following') {
            response = await prisma.following.findMany({
                where: {
                    follower_id: Number(id) // Current user yang memfollow
                },
                include: {
                    userFollowing: { // User yang difollow oleh current user
                        select: {
                            id: true,
                            username: true,
                            full_name: true,
                            photo_profile: true,
                        }
                    }
                },
                orderBy: {
                    create_at: 'desc'
                }
            });
        } else {
            return res.status(400).json({
                code: 400,
                status: "error",
                message: "Type must be 'followers' or 'following'"
            });
        }

        // Ambil daftar user yang sudah di-follow oleh current user
        const userFollows = await prisma.following.findMany({
            where: {
                follower_id: Number(id)
            },
            select: {
                following_id: true
            }
        });

        // Convert ke Set untuk pencarian yang lebih efisien
        const followingIds = new Set(userFollows.map(follow => follow.following_id));

        // Format response dengan type safety
        const formattedData = response.map((follow) => {
            if (type === 'followers' && isFollowerResponse(follow)) {
                return {
                    id: follow.userFollower.id,
                    username: follow.userFollower.username,
                    name: follow.userFollower.full_name,
                    avatar: follow.userFollower.photo_profile,
                    is_following: followingIds.has(follow.userFollower.id) // ✅ FIX: gunakan user ID
                };
            } else if (type === 'following' && isFollowingResponse(follow)) {
                return {
                    id: follow.userFollowing.id,
                    username: follow.userFollowing.username,
                    name: follow.userFollowing.full_name,
                    avatar: follow.userFollowing.photo_profile,
                    is_following: true // Untuk following, selalu true karena current user memfollow mereka
                };
            }
            // Fallback untuk type safety
            throw new Error('Invalid follow type');
        });

        return res.status(200).json({
            code: 200,
            status: "success",
            data: {
                [type]: formattedData
            }
        });

    } catch (error) {
        console.error("Error fetching follows:", error);
        return res.status(500).json({
            code: 500,
            status: "error",
            message: "Internal server error",
        });
    }
};
export const toggleFollow = async (req: Request, res: Response) => {
    try {
        const { followed_user_id } = req.body; // ID user yang ingin di-follow/unfollow
        const token = req.headers.authorization?.split(" ")[1];
        const { id: follower_id } = verifyToken(String(token));
        
        console.log('Follower ID:', follower_id);
        console.log('Following ID:', followed_user_id);

        // Validasi: Tidak boleh follow diri sendiri
        if (follower_id === followed_user_id) {
            return res.status(400).json({
                code: 400,
                status: "error",
                message: "Cannot follow yourself"
            });
        }

        // Validasi: Cek apakah user yang ingin di-follow exists
        const userToFollow = await prisma.users.findUnique({
            where: { id: followed_user_id }
        });

        if (!userToFollow) {
            return res.status(404).json({
                code: 404,
                status: "error",
                message: "User not found"
            });
        }

        // Cek apakah follow sudah ada - PAKAI findFirst
        const existingFollow = await prisma.following.findFirst({
            where: {
                follower_id: follower_id,
                following_id: followed_user_id
            }
        });

        let result;
        let action;
        let total_followers;

        if (existingFollow) {
            // Jika sudah follow, lakukan UNFOLLOW (hapus follow)
            await prisma.following.delete({
                where: {
                    id: existingFollow.id // Delete by primary key
                }
            });

            // Get updated followers count
            const updatedUser = await prisma.users.findUnique({
                where: { id: followed_user_id },
                include: {
                    _count: {
                        select: {
                            Follower: true // Count followers
                        }
                    }
                }
            });

            total_followers = updatedUser?._count.Follower || 0;

            result = {
                "message": "Unfollowed successfully",
                "following_id": followed_user_id,
                "follower_id": follower_id,
                "action": "unfollow",
                "total_followers": total_followers,
                "is_following": false
            };
            action = 'unfollow';
            console.log(`User ${follower_id} unfollowed user ${followed_user_id}`);
            
            // ✅ INVALIDATE CACHE SETELAH UNFOLLOW
            await invalidateUserCache(follower_id);
            await invalidateUserCache(followed_user_id);
            console.log(`🗑️ Cache invalidated after unfollow`);

        } else {
            // Jika belum follow, buat FOLLOW baru
            const follow = await prisma.following.create({
                data: {
                    follower_id: follower_id,
                    following_id: followed_user_id
                    // created_at dan updated_at otomatis dari @default(now())
                }
            });

            // Get updated followers count
            const updatedUser = await prisma.users.findUnique({
                where: { id: followed_user_id },
                include: {
                    _count: {
                        select: {
                            Follower: true // Count followers
                        }
                    }
                }
            });

            total_followers = updatedUser?._count.Follower || 0;

            result = {
                "message": "Followed successfully",
                "following_id": followed_user_id,
                "follower_id": follower_id,
                "follow_id": follow.id,
                "action": "follow",
                "total_followers": total_followers,
                "is_following": true
            };
            action = 'follow';
            console.log(`User ${follower_id} followed user ${followed_user_id}`);
            
            // ✅ INVALIDATE CACHE SETELAH FOLLOW
            await invalidateUserCache(follower_id);
            await invalidateUserCache(followed_user_id);
            console.log(`🗑️ Cache invalidated after follow`);
        }

        // WebSocket broadcast dengan data yang lengkap
        try {
            const io = getIO();
            io.emit('follow_updated', {
                data: {
                    following_id: followed_user_id,
                    follower_id: follower_id,
                    action: action,
                    total_followers: total_followers,
                    is_following: action === 'follow'
                }
            });
            console.log(`[WebSocket] Broadcast ${action} for user ${followed_user_id} - Total followers: ${total_followers}`);
        } catch (wsError) {
            console.error('WebSocket broadcast error:', wsError);
        }

        return res.status(200).json(result);

    } catch (error: any) {
        console.error('Error toggle follow:', error);
        
        // Handle unique constraint error (jika masih pakai create)
        if (error.code === 'P2002') {
            return res.status(400).json({
                code: 400,
                status: "error",
                message: "Already following this user"
            });
        }

        // Handle foreign key constraint error
        if (error.code === 'P2003') {
            return res.status(404).json({
                code: 404,
                status: "error",
                message: "User not found"
            });
        }

        // Handle not found error ketika delete
        if (error.code === 'P2025') {
            // Coba create follow relationship
            try {
                const { followed_user_id } = req.body;
                const token = req.headers.authorization?.split(" ")[1];
                const { id: follower_id } = verifyToken(String(token));
                
                const follow = await prisma.following.create({
                    data: {
                        follower_id: follower_id,
                        following_id: followed_user_id
                    }
                });

                // Get updated followers count
                const updatedUser = await prisma.users.findUnique({
                    where: { id: followed_user_id },
                    include: {
                        _count: {
                            select: {
                                Follower: true
                            }
                        }
                    }
                });

                const total_followers = updatedUser?._count.Follower || 0;

                // ✅ INVALIDATE CACHE
                await invalidateUserCache(follower_id);
                await invalidateUserCache(followed_user_id);

                return res.status(200).json({
                    "message": "Followed successfully",
                    "following_id": followed_user_id,
                    "follower_id": follower_id,
                    "follow_id": follow.id,
                    "action": "follow",
                    "total_followers": total_followers,
                    "is_following": true
                });
            } catch (createError) {
                return res.status(500).json({
                    code: 500,
                    status: "error",
                    message: "Failed to follow user"
                });
            }
        }
        
        return res.status(500).json({
            code: 500,
            status: "error",
            message: "Internal server error",
            error: error.message
        });
    }
};


export const getSuggestionFollowing = async (req: Request, res: Response) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        const { id } = verifyToken(String(token));

        // Ambil semua user kecuali diri sendiri
        const suggestion = await prisma.users.findMany({
            where: {
                NOT: {
                    id: Number(id)
                }
            },
            select: {
                id: true,
                username: true,
                full_name: true,
                photo_profile: true,
            },
            orderBy: {
                full_name: 'desc'
            }
        });

        // Ambil daftar user yang sudah di-follow oleh current user
        const userFollows = await prisma.following.findMany({
            where: {
                follower_id: Number(id)
            },
            select: {
                following_id: true
            }
        });

        // Convert ke Set untuk pencarian yang lebih efisien
        const followingIds = new Set(userFollows.map(follow => follow.following_id));

        // Format response dengan mengecek status follow
        const formattedData = suggestion.map((suggested) => {
            return {
                id: suggested.id,
                username: suggested.username,
                name: suggested.full_name,
                avatar: suggested.photo_profile,
                is_following: followingIds.has(suggested.id)
            };
        });

        return res.status(200).json({
            code: 200,
            status: "success",
            data: {
                suggested: formattedData
            }
        });

    } catch (error) {
        console.error("Error fetching suggested:", error);
        return res.status(500).json({
            code: 500,
            status: "error",
            message: "Internal server error",
        });
    }
};








// Function untuk invalidate cache (sesuaikan dengan cache system mu)
async function invalidateUserCache(userId: number) {
    try {
        // Contoh: Hapus cache untuk user profile, followers list, dll.
        // await redis.del(`user:${userId}`);
        // await redis.del(`user:${userId}:followers`);
        // await redis.del(`user:${userId}:following`);
        console.log(`Cache invalidated for user ${userId}`);
    } catch (cacheError) {
        console.error('Cache invalidation error:', cacheError);
    }
}