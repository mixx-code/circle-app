import CardSearch from "@/components/cardSearch"
import { useAuth } from "@/hooks/useAuth"
import { useSearch } from "@/hooks/useSearch"
import { UserSearch } from "lucide-react"
import { useEffect, useState } from "react"

const Search = () => {
  const [searchInput, setSearchInput] = useState("")
  const searchUser = useSearch(searchInput, 1000)
  const {shearch, listDataSearch} = useAuth()

  useEffect(() => {
        if (searchUser) {
          //  panggil API search dengan nilai searchUser
          shearch(searchUser)
        }
    }, [searchUser, shearch])

    const handleOnChange = (i: React.ChangeEvent<HTMLInputElement>) => {
        setSearchInput(i.target.value)
    }

  return (
    <div className="h-screen flex flex-col">
      <div className="">
        <h1 className="text-2xl font-bold mt-3">SEARCH</h1>
        <div className="flex items-center gap-3 my-4 border p-2 px-8 rounded-full">
          <UserSearch size={35} />
          <input
            type="text"
            placeholder="Search..."
            onChange={(i) => handleOnChange(i)}
            className="focus:outline-none w-full text-lg bg-transparent"
          />
        </div>
          <h1>Hasil Pencarian:</h1>
      </div>
      
      {/* Container hasil pencarian yang scrollable */}
      <div className="flex-1 overflow-hidden pb-5">
        <div className="h-full overflow-y-auto ini-scroll">
          {listDataSearch.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500 text-center">Hasil Pencarian Tidak Ditemukan</p>
            </div>
          ) : (
            listDataSearch.map((data) => (
              <CardSearch
                key={data.id}
                id={data.id}
                username={data.username}
                full_name={data.full_name}
                photo_profile={data.photo_profile}
                is_following={data.is_following}
                keyword={searchUser}
                is_my_account={data.is_my_account}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Search