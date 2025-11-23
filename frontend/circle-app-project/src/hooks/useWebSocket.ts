/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import type { ThreadType } from '@/types/Thread';
import type { ReplyType } from '@/types/Reply';

type SetNewLikeType = (likeData: {
    thread_id: number;
    user_id: number;
    action: string;
    total_likes: number;
    is_liked: boolean;
    thread_owner_id?: number;
}) => void;


export const useWebSocket = (setNewLike?: SetNewLikeType) => {
    const [isConnected, setIsConnected] = useState(false);
    const [newThreads, setNewThreads] = useState<ThreadType[]>([]);
    
    const [thread, setThread] = useState<ThreadType | null>(null)
    const [newReplies, setNewReplies] = useState<ReplyType[]>([]);
    const [connectionError, setConnectionError] = useState<string>('');
    const socketRef = useRef<Socket | null>(null);

    const [isMyThread, setIsMyThread] = useState(false)

    const connect = useCallback(() => {
        // Jika sudah connected, jangan connect lagi
        if (socketRef.current?.connected) return;

        try {
            // Buat socket connection
            const socket = io('http://localhost:3000', {
                transports: ['websocket', 'polling'], // Fallback ke polling jika websocket gagal
                timeout: 10000,
                reconnection: true,
                reconnectionAttempts: 5,
                reconnectionDelay: 1000,
            });

            socketRef.current = socket;

            socket.on('connect', () => {
                setIsConnected(true);
                setConnectionError('');
                console.log('✅ Connected to WebSocket server');
            });

            socket.on('disconnect', (reason) => {
                setIsConnected(false);
                console.log('❌ Disconnected from WebSocket server. Reason:', reason);

                if (reason === 'io server disconnect') {
                    // Server memutuskan koneksi, coba reconnect
                    socket.connect();
                }
            });

            socket.on('new_reply', (data) => {
                console.log('🎉 New Replies received via WebSocket:', data);

                // Pastikan data valid sebelum menambah ke state
                if (data && data.data) {
                    setNewReplies(prev => [data.data, ...prev]);

                    const cekIsMyReply = data.data.user.id === Number(localStorage.getItem("user_id"))
                    setIsMyThread(cekIsMyReply)
                    console.log("cekIsMyReply: ", cekIsMyReply)

                    // Optional: Show browser notification
                    if ('Notification' in window && Notification.permission === 'granted') {
                        new Notification('New Replies!', {
                            body: `${data.data.user?.username || 'Someone'} posted a new thread`
                        });
                    }
                }
            });

            socket.on('new_thread', (data) => {
                console.log('🎉 New thread received via WebSocket:', data);

                // Pastikan data valid sebelum menambah ke state
                if (data && data.data) {
                    setNewThreads(prev => [data.data, ...prev]);

                    const cekIsMyThread = data.data.user.id === Number(localStorage.getItem("user_id"))
                    setIsMyThread(cekIsMyThread)
                    console.log("cekIsMyThread: ", cekIsMyThread)

                    // Optional: Show browser notification
                    if ('Notification' in window && Notification.permission === 'granted') {
                        new Notification('New Thread!', {
                            body: `${data.data.user?.username || 'Someone'} posted a new thread`
                        });
                    }
                }
            });

            // Di dalam useWebSocket.ts - perbaiki bagian like_updated event handler

            socket.on('like_updated', (data) => {
                console.log('🎉 Like updated via WebSocket:', data);

                if (data && data.data) {
                    const likeData = data.data;
                    const currentUserId = Number(localStorage.getItem("user_id"));

                    console.log('WebSocket like data:', likeData);
                    console.log('Current user ID:', currentUserId);

                    // KIRIM LIKE DATA KE THREADPROVIDER - INI YANG PENTING!
                    if (setNewLike) {
                        console.log('📤 Sending like data to ThreadProvider');
                        setNewLike(likeData);
                    }

                    // Update untuk newThreads
                    setNewThreads(prev => {
                        if (prev.length === 0) {
                            console.log('newThreads is empty, skipping update');
                            return prev;
                        }

                        return prev.map(thread => {
                            if (thread.id === likeData.thread_id) {
                                console.log(`Updating newThreads ${thread.id} with new like data`);

                                const updatedThread = {
                                    ...thread,
                                    likes: likeData.total_likes || 0
                                };

                                if (likeData.user_id === currentUserId) {
                                    updatedThread.isLiked = likeData.is_liked;
                                }

                                return updatedThread;
                            }
                            return thread;
                        });
                    });

                    // Update untuk single thread state di WebSocket
                    setThread(currentThread => {
                        if (!currentThread || currentThread.id !== likeData.thread_id) {
                            return currentThread;
                        }

                        console.log(`Updating single thread ${currentThread.id} with new like data`);

                        const updatedThread = {
                            ...currentThread,
                            likes: likeData.total_likes || 0
                        };

                        if (likeData.user_id === currentUserId) {
                            updatedThread.isLiked = likeData.is_liked;
                        }

                        return updatedThread;
                    });

                    // Cek jika like/unlike dilakukan pada thread milik user sendiri
                    const isMyThread = likeData.thread_owner_id === currentUserId;
                    console.log("Is this my thread?: ", isMyThread);
                    setIsMyThread(isMyThread);

                    // Notification untuk like pada thread milik sendiri
                    if ('Notification' in window &&
                        Notification.permission === 'granted' &&
                        isMyThread &&
                        likeData.action === "like" &&
                        likeData.user_id !== currentUserId) {

                        new Notification('Tweet Liked!', {
                            body: `Someone liked your tweet`,
                            icon: '/favicon.ico'
                        });
                    }
                }
            });

            socket.on('connect_error', (error) => {
                setIsConnected(false);
                setConnectionError(`Connection failed: ${error.message}`);
            });

            socket.on('reconnect_attempt', (attempt) => {
                console.log(`🔄 Reconnection attempt ${attempt}`);
            });

            socket.on('reconnect_failed', () => {
                setConnectionError('Failed to reconnect after multiple attempts');
                console.error('Reconnection failed');
            });

        } catch (error) {
            console.error('Error creating WebSocket connection:', error);
            setConnectionError('Failed to create WebSocket connection');
        }
    }, [setNewLike]);

    const disconnect = useCallback(() => {
        if (socketRef.current) {
            socketRef.current.disconnect();
            socketRef.current = null;
            setIsConnected(false);
            setConnectionError('');
        }
    }, []);

    const clearNewThreads = useCallback(() => {
        setNewThreads([]);
    }, []);
    const clearNewReplies = useCallback(() => {
        setNewReplies([]);
    }, []);

    // Auto-connect on mount
    useEffect(() => {
        connect();

        return () => {
            disconnect();
        };
    }, [connect, disconnect]);

    // Request notification permission on mount
    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                console.log('Notification permission:', permission);
            });
        }
    }, []);

    return {
        isConnected,
        newThreads,
        connectionError,
        connect,
        disconnect,
        clearNewThreads,
        clearNewReplies,
        isMyThread,
        newReplies
    };
};