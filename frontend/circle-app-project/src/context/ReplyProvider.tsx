import { useCallback, useState, useEffect } from "react"
import { api } from "@/services/api"
import { useWebSocket } from "@/hooks/useWebSocket"
import { ReplyContext } from "./ReplyContext"
import type { ReplyType } from "@/types/Reply"

export function ReplyProvider({ children }: { children: React.ReactNode }) {
    const [loading, setLoading] = useState(false)
    const [replies, setReplies] = useState<ReplyType[]>([])
    const [error, setError] = useState('')
    const [open, setopen] = useState(false)
    
    // Gunakan WebSocket hook
       const { newReplies, connectionError, clearNewReplies } = useWebSocket();

    // Gabungkan threads biasa dengan new threads dari WebSocket
    const allReplies = [...newReplies, ...replies];

    // Tampilkan WebSocket connection error
    useEffect(() => {
        if (connectionError) {
            console.error('WebSocket Error:', connectionError);
        }
    }, [connectionError]);

    const getReplyByIdThread = useCallback((idThread: number) => {
        const fetchReplies = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('token');
                const response = await api.get(`/reply?thread_id=${idThread}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log('Data:', response.data);
                setReplies(response.data.data.replies)
                // Clear new threads setelah load threads biasa
                clearNewReplies();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (error: any) {
                const responseError = error.response?.data?.message || 'Failed to fetch threads';
                setError(responseError)
                console.error('Get threads failed:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchReplies();
    }, [clearNewReplies])

    // const getThreadById = useCallback((idThread: number) => {
    //     const fetchThreadsById = async () => {
    //         try {
    //             setLoading(true);
    //             const token = localStorage.getItem('token');
    //             const response = await api.get(`/threads/${idThread}`, {
    //                 headers: {
    //                     'Authorization': `Bearer ${token}`
    //                 }
    //             });
    //             console.log('Data thread by id:', response.data);
    //             setThread(response.data.data)
    //             // Clear new threads setelah load threads biasa
    //             clearNewThreads();
    //         // eslint-disable-next-line @typescript-eslint/no-explicit-any
    //         } catch (error: any) {
    //             const responseError = error.response?.data?.message || 'Failed to fetch threads';
    //             setError(responseError)
    //             console.error('Get threads failed:', error);
    //         } finally {
    //             setLoading(false);
    //         }
    //     };

    //     fetchThreadsById();
    // }, [clearNewThreads])

    const createReply = async (idThread: number, content: string, image: File | null): Promise<void> => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('thread_id', idThread.toString());
            formData.append('content', content);
            if (image) {
                formData.append('image', image);
            }

            const response = await api.post(`/reply?thread_id=${idThread}`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                },
            });
            setopen(false)

            console.log('✅ Thread created successfully:', response.data.data);

            
            // Tidak perlu manually add ke state karena WebSocket akan handle
            // Thread akan otomatis muncul via WebSocket broadcast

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

    const isOpen = () => {
        setopen(!open)
    }

    return (
        <ReplyContext.Provider value={{ 
            getReplyByIdThread,
            createReply, 
            replies: allReplies, // Gunakan combined threads
            loading,
            isOpen,
            open,
            error
        }}>
            {children}
        </ReplyContext.Provider>
    )
}