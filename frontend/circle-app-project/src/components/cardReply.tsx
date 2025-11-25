import { formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';

interface CardReply {
    id: number; // Tambahkan id
    image: string
    full_name: string
    username: string
    content: string
    isLiked: boolean
    profile_picture: string | null
    created_at: string
}

const CardReply = (props: CardReply) => {
    const image = props.image
    const pp = props.profile_picture

    console.log("pp di card reply: ", pp)

    return (
        <div className="flex w-full min-h-40 p-5 border-b border-b-white box-border gap-5">
            <div className="flex-1">
                <img className="rounded-full w-[70px] h-[70px]" src={pp ?? undefined} alt={pp ? `${props.full_name}'s profile` : 'profile'} />
            </div>
            <div className="flex-10 flex flex-col justify-between">
                {/* Area yang bisa diklik untuk navigasi */}
                <div className="flex flex-col">
                    <div className="flex justify-between">
                        <div className="flex gap-3">
                            <p className="font-bold">{props.full_name || localStorage.getItem('full_name')}</p>
                            <p className="font-light">@{props.username || localStorage.getItem('username')}</p>
                        </div>
                        <p>{formatDistanceToNow(new Date(props.created_at), {
                            addSuffix: false,
                            locale: id
                        })}</p>
                    </div>
                    <div>{props.content}</div>
                    <div>
                        {image && (
                            <div className="m-5">
                                <img
                                    className="rounded-2xl  max-h-[500px]"
                                    src={image}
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
            </div>
        </div>
    );
}

export default CardReply