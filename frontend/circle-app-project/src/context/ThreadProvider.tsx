import { useCallback, useState, useEffect } from "react"
import { api } from "@/services/api"
import { ThreadContext } from "./ThreadContext"
import type { ThreadType } from "@/types/Thread"
import { useWebSocket } from "@/hooks/useWebSocket"

export function ThreadProvider({ children }: { children: React.ReactNode }) {
    const [loading, setLoading] = useState(false)
    const [threads, setThreads] = useState<ThreadType[]>([])
    const [thread, setThread] = useState<ThreadType | null>(null)
    const [error, setError] = useState('')
    const [openForm, setOpenForm] = useState(false)
    const [newLike, setNewLike] = useState<{
        thread_id: number;
        user_id: number;
        action: string;
        total_likes: number;
        is_liked: boolean;
        thread_owner_id?: number;
    } | null>(null);


    // Gunakan WebSocket hook
    const { newThreads, connectionError, clearNewThreads } = useWebSocket(setNewLike);


    useEffect(() => {
        if (newLike) {
            console.log('🔄 Processing like update:', newLike);

            // Update threads state
            setThreads(prev =>
                prev.map(t =>
                    t.id === newLike.thread_id
                        ? {
                            ...t,
                            likes: newLike.total_likes || 0,
                        }
                        : t
                )
            );

            // Update thread state (jika thread yang di-like sedang dilihat)
            setThread(prev => {
                if (!prev || prev.id !== newLike.thread_id) {
                    return prev;
                }

                return {
                    ...prev,
                    likes: newLike.total_likes || 0,
                    isLiked: newLike.user_id === Number(localStorage.getItem('user_id'))
                        ? newLike.is_liked
                        : prev.isLiked
                };
            });

            // Reset newLike setelah diproses
            setNewLike(null);
        }
    }, [newLike]);
    const allThreads = [...newThreads, ...threads];

    console.log("allThreads: ", allThreads)
    console.log("new like: ", newLike)
    console.log("ini threads: ", threads)

    // Tampilkan WebSocket connection error
    useEffect(() => {
        if (connectionError) {
            console.error('WebSocket Error:', connectionError);
        }
    }, [connectionError]);

    const getThreadLimit = useCallback((limit: number) => {
        const fetchThreads = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('token');
                const response = await api.get(`/threads?limit=${limit}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log('Data:', response.data);
                setThreads(response.data.data)
                // Clear new threads setelah load threads biasa
                clearNewThreads();
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (error: any) {
                const responseError = error.response?.data?.message || 'Failed to fetch threads';
                setError(responseError)
                console.error('Get threads failed:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchThreads();
    }, [clearNewThreads])

    const getThreadById = useCallback((idThread: number) => {
        const fetchThreadsById = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('token');
                const response = await api.get(`/threads/${idThread}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log('Data thread by id:', response.data);
                setThread(response.data.data)
                // Clear new threads setelah load threads biasa
                clearNewThreads();
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (error: any) {
                const responseError = error.response?.data?.message || 'Failed to fetch threads';
                setError(responseError)
                console.error('Get threads failed:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchThreadsById();
    }, [clearNewThreads])

    const createThread = async (content: string, image: File | null): Promise<void> => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem('token');
            const formData = new FormData();

            formData.append('content', content);
            if (image) {
                formData.append('image', image);
            }

            const response = await api.post('/thread', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                },
            });

            setOpenForm(false)

            console.log('✅ Thread created successfully:', response.data.data);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error('❌ Full error details:', error);

            const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to create thread';
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const isOpenForm = () => {
        setOpenForm(!openForm)
    }

    const likeThread = useCallback(async (thread_id: number) => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem('token');
            const user_id = localStorage.getItem('user_id');

            const payload = {
                "thread_id": thread_id,
                "user_id": user_id
            }

            // Optimistic update - simpan state sebelumnya untuk rollback
            setThreads((prev) =>
                prev.map((data) =>
                    data.id === thread_id
                        ? {
                            ...data,
                            isLiked: !data.isLiked,
                            likes: data.isLiked ? data.likes - 1 : data.likes + 1
                        }
                        : data
                )
            );

            setThread((data) =>
                data?.id === thread_id
                    ? {
                        ...data,
                        isLiked: !data.isLiked,
                        likes: data.isLiked ? data.likes - 1 : data.likes + 1
                    }
                    : data
            );

            const response = await api.post('/like', payload, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            setNewLike(response.data)

            console.log('✅ Like/Unlike Thread successfully:', response);

            setOpenForm(false);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error('❌ Full error details:', error);

            // Rollback optimistic update jika error
            setThreads((prev) =>
                prev.map((data) =>
                    data.id === thread_id
                        ? {
                            ...data,
                            isLiked: !data.isLiked, // Kembalikan ke state sebelumnya
                            likes: data.isLiked ? data.likes + 1 : data.likes - 1
                        }
                        : data
                )
            );

            setThread((data) =>
                data?.id === thread_id
                    ? {
                        ...data,
                        isLiked: !data.isLiked,
                        likes: data.isLiked ? data.likes + 1 : data.likes - 1
                    }
                    : data
            );

            const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to like thread';
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []); // Empty dependency array since we're using state setters

    return (
        <ThreadContext.Provider value={{
            likeThread,
            getThreadLimit,
            getThreadById,
            createThread,
            threads: allThreads, // Gunakan combined threads
            loading,
            isOpenForm,
            openForm,
            thread,
            error
        }}>
            {children}
        </ThreadContext.Provider>
    )
}
