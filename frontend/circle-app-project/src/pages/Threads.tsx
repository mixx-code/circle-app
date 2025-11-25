import CardThread from "@/components/cardThread";
import FormThread from "@/components/formThread";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useThread } from "@/hooks/useThread";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useEffect, useRef } from "react";

const Threads = () => {
    const { getThreadLimit, error, loading, threads } = useThread()
    const { dataProfile } = useAuth()
    
    const { newThreads, clearNewThreads, isMyThread } = useWebSocket();

    // const [visible, setVisible] = useState(false);
    const topRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        getThreadLimit(100);
    }, [getThreadLimit]);

    console.log("isMyThread: ", isMyThread)


    const handleBtnNewThread = () => {
        clearNewThreads()

        topRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }


    console.log("new thread ws: ", newThreads)

    console.log('ini threads: ', threads);

    if (error) {
        return <div>Error: {error}</div>;
    }

    return (
        <div>
            <h1 className="text-2xl font-bold mt-3 scroll-auto">HOME</h1>
            <div ref={topRef}></div>
            <div ref={topRef}></div>
            <FormThread image={dataProfile?.avatar} />
            <div className="relative">
                {newThreads.length > 0 && !isMyThread && (
                    <Button
                        onClick={handleBtnNewThread}
                        className="fixed top-16 left-1/2 transform -translate-x-1/2 bg-blue-500 z-50"
                    >
                        {`New Thread ${newThreads.filter(thread =>
                            thread.user.id !== Number(localStorage.getItem("user_id"))
                        ).length}`}
                    </Button>
                )}
            </div>
            {loading && (<p>Loading</p>)}
            {threads.map((thread) => (
                <CardThread
                    key={thread.id}
                    id={thread.id} // Tambahkan prop id
                    content={thread.content}
                    full_name={thread.user?.full_name || ""}
                    image={thread.image}
                    likes={thread.likes || 0}
                    profile_picture={thread.user?.photo_profile || ""}
                    reply={Number(thread.replies_count) || 0}
                    username={thread.user?.username || ""}
                    isLiked={thread.isLiked || false}
                />
            ))}
        </div>
    )
}

export default Threads
