import { useEffect } from "react"
import { Button } from "./ui/button"
import { useAuth } from "@/hooks/useAuth"

const CardSuggested = () => {
    const { getSuggested, dataSuggestion,loading, toggleFollowing, profile } = useAuth()


    useEffect(() => {
        getSuggested()
    }, [getSuggested])

    const toggleFollow = (idTarget: number) => {
        toggleFollowing(idTarget)
        profile()
    }

    console.log("dataSuggestion: ", dataSuggestion)
    return (
        <div className="bg-gray-800 border p-3 rounded-2xl">
            <div className="flex justify-between items-center mb-3">
                <h1 className="text-[1.3rem] font-medium">Suggested for you</h1>
                <button
                    onClick={getSuggested}
                    disabled={loading}
                    className="text-sm bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? "Refreshing..." : "Refresh"}
                </button>
            </div>
            <div className="flex flex-col max-h-[330px] rounded-t-2xl overflow-y-auto ini-scroll">
                {
                    dataSuggestion.length > 0 ? (
                        dataSuggestion.map((suggestion) => (
                            <div key={suggestion.id} className="flex items-center bg-white/5  gap-3 mt-5 rounded-2xl p-2 justify-around">
                                <div className="flex gap-3 items-center">
                                    <img className="rounded-full w-[50px] h-[50px]" src={suggestion.avatar ? suggestion.avatar : "https://placehold.co/70"} alt="" />
                                    <div className="">
                                        <p className="text-medium ">{suggestion.name}</p>
                                        <p className="font-sm text-gray-600">@{suggestion.username}</p>
                                    </div>
                                </div>
                                {
                                    suggestion.is_following ? (
                                        <Button className="ml-auto bg-gray-600 hover:bg-gray-700 text-white" onClick={() => toggleFollow(suggestion.id)}>Following</Button>
                                    ) : (
                                        <Button className="ml-auto bg-white hover:bg-blue-700 text-black" onClick={() => toggleFollow(suggestion.id)}>Follow</Button>
                                    )
                                }
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500">No suggestions available.</p>
                    )
                }
            </div>
        </div>
    )
}

export default CardSuggested
