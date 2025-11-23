import { useReply } from '@/hooks/useReply';
import { useThread } from '@/hooks/useThread';
import { Heart, MessageSquareMore } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface CardThread {
    id: number; // Tambahkan id
    image: string
    full_name: string
    username: string
    content: string
    isLiked: boolean
    likes: number
    reply: number
    profile_picture: string
}

const CardThread = (props: CardThread) => {
    const navigate = useNavigate()
    const { isOpen } = useReply()
    const { likeThread } = useThread()
    const image = props.image
    const pp = props.profile_picture 
  ? `http://localhost:3000${props.profile_picture}`
  : 'https://placehold.co/70';

    const handleBtnReply = () => {
        navigate(`/home/thread/${props.id}`)
        isOpen()

    }

    const handleLike = () => {
        console.log("hallooo");
        console.log("id: ", props.id)
        likeThread(props.id)
    }

    return (
        <div className="flex w-full min-h-40 p-5 border-b border-b-white box-border gap-5">
            <div className="flex-1">
                <img className="rounded-full w-[70px] h-[70px]" src={pp} alt="" />
            </div>
            <div className="flex-10 flex flex-col justify-between">
                {/* Area yang bisa diklik untuk navigasi */}
                <Link to={`/home/thread/${props.id}`} className="flex flex-col">
                    <div className="flex flex-col">
                        <div className="flex gap-3">
                            <p className="font-bold">{props.full_name || localStorage.getItem('full_name')}</p>
                            <p className="font-light">@{props.username || localStorage.getItem('username')}</p>
                        </div>
                        <div>{props.content}</div>
                        <div>
                            {image && (
                                <div className="m-5">
                                    <img
                                        className="rounded-2xl max-w-96 h-auto"
                                        src={`http://localhost:3000${image}`}
                                        alt="Thread content"
                                        onError={(e) => {
                                            console.error('Gagal memuat gambar:', image);
                                            (e.target as HTMLImageElement).style.display = 'none';
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </Link>

                {/* Actions yang tidak trigger navigation */}
                <div className='flex items-center gap-5 mt-2'>
                    <div
                        onClick={handleLike}
                        className='flex gap-2 cursor-pointer items-center'
                    >
                        <div className="p-2 hover:bg-gray-400 hover:rounded-full">
                        <Heart className='text-red-500' fill={props.isLiked ? 'red' : 'none'} />
                        </div>
                        <p>{props.likes}</p>
                    </div>
                    <div className='flex gap-2 items-center'>
                        <div className="p-2 hover:bg-gray-400 hover:rounded-full">
                            <MessageSquareMore onClick={handleBtnReply} className='cursor-pointer' />
                        </div>
                        <p>{props.reply}</p>
                        <p>replies</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CardThread