import type { SearchResult } from '@/context/AuthProvider'
import { useAuth } from '@/hooks/useAuth'
import { Button } from './ui/button'
import { is } from 'date-fns/locale'

const CardSearch = (props:SearchResult) => {
      const {toggleFollowing} = useAuth()

    const toggleFollow = (idTarget: number) => {
        toggleFollowing(idTarget, props.keyword)
    }

    const pp = props.photo_profile ? props.photo_profile : "https://placehold.co/70"
  return (
    <div className="bg-white/20 flex items-center gap-3 mt-5 rounded-2xl py-2 px-5 justify-around">
        <div className="flex gap-3 items-center">
            <img className="rounded-full w-[70px] h-[70px]" src={pp} alt="" />
            <div>
                <p>{props.full_name}</p>
                <p>@{props.username}</p>
            </div>
        </div>
        {
            props.is_following ? (
                <Button className="ml-auto bg-gray-600 hover:bg-gray-700 text-white" onClick={() => toggleFollow(props.id)}>Following</Button>
            ) : (
                props.is_my_account ? (
                    <Button className="ml-auto visible" disabled >This is you
                    </Button>
                ) : (
                    <Button className="ml-auto bg-white hover:bg-blue-700 text-black"  onClick={() => toggleFollow(props.id)}>
                    Follow
                </Button>
                )
            )
        }
    </div>
  )
}

export default CardSearch
