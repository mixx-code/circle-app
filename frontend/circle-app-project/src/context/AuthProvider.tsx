import { useCallback, useState } from "react"
import { AuthContext } from "./AuthContext"
import { api } from "@/services/api"
import type { FormLoginType } from "@/types/FormLogin"
import type { FromRegisterType } from "@/types/FormRegister"
import type { dataProfileType } from "@/types/DataProfile"
import type { ProfileData } from "@/pages/Profile"
import type { SuggestedType } from "@/types/Suggested"



export interface SearchResult {
    id: number;
    username: string;
    full_name: string;
    photo_profile?: string;
    is_following: boolean;
    is_my_account?: boolean;
    keyword?: string;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"))
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [dataProfile, setDataProfile] = useState<dataProfileType | null>(null)
    const [dataSuggestion, setDataSuggestion] = useState<SuggestedType[]>([])
    const [listFollows, setListFollows] = useState<SuggestedType[]>([])
    const [listDataSearch, setListDataSearch] = useState<SearchResult[]>([])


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

    const editProfile = async (formEditProfile: ProfileData) => {
        try {
            setLoading(true)
            const token = localStorage.getItem('token');
            const response = await api.put('/edit-profile', formEditProfile, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                }
            });

            console.log('edit profile successful:', response.data.data);
            setDataProfile(response.data.data)
            profile()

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



    const getSuggested = useCallback(
        async () => {
            setLoading(true);
            const token = localStorage.getItem('token');
            try {
                const response = await api.get('/suggested', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log("suggested: ", response.data.data.suggested);

                // Ambil 5 user secara random dari response
                const allSuggested = response.data.data.suggested;
                const randomSuggested = allSuggested
                    .sort(() => 0.5 - Math.random()) // Acak array
                    .slice(0, 5); // Ambil 5 pertama setelah diacak

                setDataSuggestion(randomSuggested);
            } catch (error) {
                console.error('Get Suggested failed:', error);
            } finally {
                setLoading(false);
            }
        },
        []
    );


    const toggleFollowing = async (idTarget: number, currentListType?: string, keyword?: string) => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');

            // Optimistic update
            setDataSuggestion(prevSuggestions =>
                prevSuggestions.map(suggestion =>
                    suggestion.id === idTarget
                        ? { ...suggestion, is_following: !suggestion.is_following }
                        : suggestion
                )
            );

            const response = await api.post('/follows', {
                followed_user_id: Number(idTarget)
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            console.log('toggle following successful:', response.data);

            // Refresh data setelah berhasil
            await Promise.all([
                profile(),
                getSuggested(),
                getListFollows(currentListType || ''),
                shearch(keyword || '')
                
            ]);

            // Refresh list follows jika ada currentListType
            if (currentListType) {
                await getListFollows(currentListType);
            }

        } catch (error) {
            console.error('Toggle Following failed:', error);

            // Rollback optimistic update
            setDataSuggestion(prevSuggestions =>
                prevSuggestions.map(suggestion =>
                    suggestion.id === idTarget
                        ? { ...suggestion, is_following: !suggestion.is_following }
                        : suggestion
                )
            );

            alert('Failed to toggle follow. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    const getListFollows = useCallback(async (type: string) => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await api.get(`/follows?type=${type}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setListFollows(response.data.data[type]);
            console.log(`Get List ${type} successful:`, response.data.data[type]);
        } catch (error) {
            console.error('Get List Follows failed:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const shearch = useCallback(async (keyword: string) => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await api.get(`/search?keyword=${keyword}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            // Pastikan selalu set array, bahkan jika response tidak sesuai
            const users = response.data.data?.users || [];
            setListDataSearch(users);
            
            console.log('Search successful:', users);
        } catch (error) {
            console.error('Search failed:', error);
            setListDataSearch([]); // Set ke array kosong jika error
        } finally {
            setLoading(false);
        }
    }, []);


    return (
        <AuthContext.Provider value={{ login, register, logout, profile, dataProfile, getSuggested, dataSuggestion, getListFollows, listFollows, shearch, listDataSearch, toggleFollowing, editProfile, loading, token, error }}>
            {children}
        </AuthContext.Provider>
    )
}