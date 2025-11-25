import { useAuth } from "@/hooks/useAuth"
import { Button } from "./ui/button"
import { useEffect } from "react"
import { Link } from "react-router-dom"

const CardProfile = () => {
    const {dataProfile, profile} = useAuth()
    useEffect(() => {
        profile()
    }, [profile])

    console.log("dataProfile: ", dataProfile)
    return (
        <div className="bg-gray-800 border p-3 rounded-2xl">
            <h1 className="text-[1.3rem] font-medium mb-3">My Profile</h1>
            <div className="flex flex-col gap-3 relative mb-6">
                <img className="w-full h-48 rounded-2xl object-fill" src={dataProfile?.cover_photo} alt="" />
                <img className="w-24 h-24 rounded-full border-2 border-black absolute top-36 left-10"  src={dataProfile?.avatar ? dataProfile.avatar : "https://placehold.co/70"} alt="" />
                <Button asChild className="self-end hover:bg-accent hover:text-accent-foreground cursor-pointer">
                    <Link to="/home/profile">Edit Profile</Link>
                </Button>
            </div>

            <p className="text-3xl font-medium">{dataProfile?.name}</p>
            <p className="text-[1.1rem] font-extralight text-gray-400">@{dataProfile?.username}</p>
            <p className="text-[1rem] font-light">{dataProfile?.bio ? dataProfile.bio : "Bio Kosong"}</p>
            <div className="flex gap-3 mt-5">
                <div className="flex gap-1.5 items-center">
                    <p className="font-medium">{dataProfile?.following_count}</p>
                    <p>•</p>
                    <p className="text-[1.1rem] font-extralight text-gray-400">Following</p>
                </div>
                <div className="flex gap-1.5 items-center">
                    <p className="font-medium">{dataProfile?.follower_count}</p>
                    <p>•</p>
                    <p className="text-[1.1rem] font-extralight text-gray-400">Follower</p>
                </div>
            </div>
        </div>
    )
}

export default CardProfile
