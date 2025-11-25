import type { SuggestedType } from "@/types/Suggested"
import { Button } from "./ui/button"
import { useAuth } from "@/hooks/useAuth"

const CardListFollow = (props:SuggestedType) => {
    const {toggleFollowing, getListFollows} = useAuth()

    const toggleFollow = (idTarget: number, type:string) => {
        toggleFollowing(idTarget, type)
        getListFollows(type)
    }

    const pp = props.avatar ? props.avatar : "https://placehold.co/70"
  return (
    <div className="bg-white/20 flex items-center gap-3 mt-5 rounded-2xl py-2 px-5 justify-around">
        <div className="flex gap-3 items-center">
            <img className="rounded-full w-[70px] h-[70px]" src={pp} alt="" />
            <div>
                <p>{props.name}</p>
                <p>@{props.username}</p>
            </div>
        </div>
        {
            props.is_following ? (
                <Button className="ml-auto bg-gray-600 hover:bg-gray-700 text-white" onClick={() => toggleFollow(props.id, props.type)}>Following</Button>
            ) : (
                <Button className="ml-auto bg-white hover:bg-blue-700 text-black"  onClick={() => toggleFollow(props.id, props.type)}>
                    {
                        props.type === 'followers' ? 'Follow Back' : 'Follow'
                    }
                </Button>
            )
        }
    </div>
  )
}

export default CardListFollow
