import type { dataProfileType } from "@/types/DataProfile";
import type { FormLoginType } from "@/types/FormLogin";
import type { FromRegisterType } from "@/types/FormRegister";
import { createContext } from "react";

export type AuthContextType = {
    token: string | null
    login: (formLogin: FormLoginType) => void
    register: (formRegister: FromRegisterType) => void
    profile: () => void
    logout: () => void
    dataProfile: dataProfileType | null
    loading: boolean
    error: string
}

export const AuthContext = createContext<AuthContextType | null>(null)