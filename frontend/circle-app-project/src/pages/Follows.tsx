import CardListFollow from "@/components/cardListFollow"
import { useAuth } from "@/hooks/useAuth"
import { useEffect, useState } from "react"

const Follows = () => {
    const { getListFollows, listFollows } = useAuth()
    const [tab, setTab] = useState<'followers' | 'following'>('followers')

    const handleTabClick = (selectedTab: 'followers' | 'following') => {
        setTab(selectedTab)
    }

    useEffect(() => {
        getListFollows(tab)
    }, [tab, getListFollows])




console.log("listFollows: ", listFollows)
    return (
        <div>
            <h1 className="text-2xl font-bold mt-3 scroll-auto">FOLLOWS</h1>
            <div className="flex border-b border-gray-600 mb-4">
                <button
                    className={`flex-1 py-2 text-center ${tab === 'followers' ? 'border-b-2 border-blue-500 font-semibold' : 'text-gray-400'}`}
                    onClick={() => handleTabClick('followers')}
                >
                    Followers
                </button>
                <button
                    className={`flex-1 py-2 text-center ${tab === 'following' ? 'border-b-2 border-blue-500 font-semibold' : 'text-gray-400'}`}
                    onClick={() => handleTabClick('following')}
                >
                    Following
                </button>
            </div>
            <div></div>
            {tab === 'followers' ? (
                <div>
                    {
                        listFollows.length > 0 ? (
                            listFollows.map(follow => (
                                <CardListFollow
                                    key={follow.id}
                                    id={follow.id}
                                    name={follow.name}
                                    username={follow.username}
                                    avatar={follow.avatar}
                                    is_following={follow.is_following}
                                    type={tab}
                                />
                            ))
                        ) : <p>Daftar Followers akan ditampilkan di sini.</p>
                    }
                </div>
            ) : (
                <div>
                    {
                        listFollows.length > 0 ? (
                            listFollows.map(follow => (
                                <CardListFollow
                                    key={follow.id}
                                    id={follow.id}
                                    name={follow.name}
                                    username={follow.username}
                                    avatar={follow.avatar}
                                    is_following={follow.is_following}
                                    type={tab}
                                />
                            ))
                        ) : <p>Daftar Followers akan ditampilkan di sini.</p>
                    }
                </div>
            )}
        </div>
    )
}

export default Follows
