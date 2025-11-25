import CardReply from "@/components/cardReply";
import CardThread from "@/components/cardThread";
import FormReply from "@/components/formReply";
// import FormThread from "@/components/formThread";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useReply } from "@/hooks/useReply";
import { useThread } from "@/hooks/useThread";
import { useWebSocket } from "@/hooks/useWebSocket";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";

const DetailThread = () => {
    const { getThreadById, error, loading, thread } = useThread()
    const { dataProfile } = useAuth()
    const { newThreads, clearNewThreads, isMyThread } = useWebSocket();
    const { getReplyByIdThread, replies, open } = useReply()
    const { idThread } = useParams();

    const topRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (idThread) {
            getThreadById(Number(idThread)); // Langsung pass string, tidak perlu Number()
        }
    }, [getThreadById, idThread]);

    useEffect(() => {
        if (idThread) {
            getReplyByIdThread(Number(idThread)); // Langsung pass string, tidak perlu Number()
        }
    }, [getReplyByIdThread, idThread]);

    console.log("thread detail: ", thread)

    console.log("replies: ", replies)

    console.log("isMyThread: ", isMyThread)

    const handleBtnNewThread = () => {
        clearNewThreads()
        topRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }

    console.log("new thread ws: ", newThreads)

    // Loading state
    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-40">
                <p>Loading thread...</p>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="flex justify-center items-center min-h-40">
                <div className="text-red-500">Error: {error}</div>
            </div>
        );
    }

    // Thread not found state
    if (!thread) {
        return (
            <div className="flex justify-center items-center min-h-40">
                <div className="text-gray-500">Thread not found</div>
            </div>
        );
    }

    return (
        <div className="container mx-auto  py-6 w-full">
            <div className="flex items-center gap-4">
                <Link to="/home" className="text-white hover:underline"><ArrowLeft size={35} /></Link>
                <h1 className="text-2xl font-bold scroll-auto">Thread/@{thread.user.username}</h1>
            </div>
            <div ref={topRef}></div>

            {/* Tombol new threads dari WebSocket */}
            <div className="relative">
                {newThreads.length > 0 && !isMyThread && (
                    <Button
                        onClick={handleBtnNewThread}
                        className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-blue-500 hover:bg-blue-600 z-50 px-4 py-2 rounded-full shadow-lg"
                    >
                        {`New Thread ${newThreads.filter(thread =>
                            thread.user.id !== Number(localStorage.getItem("user_id"))
                        ).length}`}
                    </Button>
                )}
            </div>

            {/* Card Thread Detail */}
            <div className="mt-6">
                <CardThread
                    id={thread.id}
                    key={thread.id}
                    content={thread.content}
                    full_name={thread.user?.full_name || "Unknown User"}
                    image={thread.image}
                    likes={thread.likes || 0}
                    profile_picture={thread.user?.photo_profile || ""}
                    reply={Number(thread.replies_count) || thread.replies || 0} // Gunakan replies_count dari API
                    username={thread.user?.username || "unknown"}
                    isLiked={thread.isLiked || false}
                />
            </div>
            {open && (
                <FormReply image={dataProfile?.avatar ? dataProfile.avatar : "https://placehold.co/70"} threadId={Number(idThread)} />
            )}

            {Number(replies.length) === 0 && (<p>Belum ada yang reply</p>)}

            {/* Replies Section (jika ada data replies) */}
            {replies && replies.length > 0 && (
                <div className="mt-8">
                    <h3 className="text-lg font-semibold mb-4">Replies ({replies.length})</h3>
                    <div className="space-y-4 pl-10">
                        {replies.map((reply) => (
                            <CardReply
                                key={reply.id}
                                id={reply.id}
                                content={reply.content}
                                full_name={reply.user?.full_name || "Unknown User"}
                                image={reply.image}
                                profile_picture={reply.user?.photo_profile || null}
                                username={reply.user?.username || "unknown"}
                                isLiked={false}
                                created_at={reply.created_at}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default DetailThread