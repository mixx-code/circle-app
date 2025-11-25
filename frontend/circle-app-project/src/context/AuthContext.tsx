import type { ProfileData } from "@/pages/Profile";
import type { dataProfileType } from "@/types/DataProfile";
import type { FormLoginType } from "@/types/FormLogin";
import type { FromRegisterType } from "@/types/FormRegister";
import type { SuggestedType } from "@/types/Suggested";
import { createContext } from "react";
import type { SearchResult } from "./AuthProvider";

export type AuthContextType = {
    token: string | null
    login: (formLogin: FormLoginType) => void
    register: (formRegister: FromRegisterType) => void
    editProfile: (formEditProfile: ProfileData) => void
    getSuggested: () => void
    toggleFollowing: (idTarget: number, currentListType?: string, keyword?: string) => void
    getListFollows: (type: string) => void
    shearch: (keyword: string) => void
    listDataSearch: SearchResult[]
    profile: () => void
    logout: () => void
    listFollows: SuggestedType[] | []
    dataSuggestion: SuggestedType[] | []
    dataProfile: dataProfileType | null
    loading: boolean
    error: string
}

export const AuthContext = createContext<AuthContextType | null>(null)