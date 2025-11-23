import { useCallback, useState } from "react"
import { AuthContext } from "./AuthContext"
import { api } from "@/services/api"
import type { FormLoginType } from "@/types/FormLogin"
import type { FromRegisterType } from "@/types/FormRegister"
import type { dataProfileType } from "@/types/DataProfile"



export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"))
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [dataProfile, setDataProfile] = useState<dataProfileType | null>(null)

    const login = async (formLogin: FormLoginType) => {
        try {
            setLoading(true);
            const response = await api.post('/login', formLogin);

            const { token, full_name, username, user_id, avatar } = response.data.data;

            console.log('Login successful:', response.data.data);
            setToken(token)

            localStorage.setItem("token", token);
            localStorage.setItem("image_pp", avatar);
            localStorage.setItem("full_name", full_name);
            localStorage.setItem("username", username);
            localStorage.setItem("user_id", user_id);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            const responseError = error.response.data.message
            setError(responseError)
            console.error('Login failed:',);
        } finally {
            setLoading(false);
        }
    };

    const register = async (formRegister: FromRegisterType) => {
        try {
            setLoading(true)
            const response = await api.post('/register', formRegister);

            const { token } = response.data.data;

            console.log('register successful:', response.data.data);
            setToken(token)

            localStorage.setItem("token", token);

        } catch (error) {
            console.error('Login failed:', error);
        } finally {
            setLoading(false)
        }
    }

    const logout = async () => {
        setLoading(true)
        localStorage.clear()
        setToken(null)
        setLoading(false)
    }

    const profile = useCallback(
        async () => {
            setLoading(true);
            const token = localStorage.getItem('token');
            try {
                const response = await api.get('/profile', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                setDataProfile(response.data.data);
            } catch (error) {
                console.error('Get Profile failed:', error);
            } finally {
                setLoading(false);
            }
        },
        [] 
    );


    return (
        <AuthContext.Provider value={{ login, register, logout, profile, dataProfile, loading, token, error }}>
            {children}
        </AuthContext.Provider>
    )
}