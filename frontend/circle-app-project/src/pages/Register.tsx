import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useAuthRedux } from "@/hooks/useAuthRedux";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Register = () => {
    const navigate = useNavigate()
    const { error, token } = useAuthRedux()
    const {loading, register} = useAuth()
    const [formData, setFormData] = useState({
        full_name: '',
        username: '',
        email: '',
        password: ''
    });

    useEffect(() => {
        if (token) {
            navigate('/home')
        }
    }, [token, navigate])

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault()
        try {

            // dispatch(registerUser(formData))
            const result =  register(formData);

            console.log('ini result: ', result)

            // if (result.meta.requestStatus === 'fulfilled') {
            //     console.log('Register successful!', result.payload);
            //     // Redirect otomatis oleh useEffect di atas
            // } else {
            //     console.log('Login failed:', result.payload);
            // }

            // const { data } = await api.post('/register', {
            //     username,
            //     full_name: fullname,
            //     email,
            //     password
            // })
            // login(data.data.token)
            // console.log("data register", data.data.token)
            // navigate('/home')

        } catch (error) {
            console.error(error)
        }


    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    return (
        <Card className="w-full max-w-sm min-h-96">
            <CardHeader>
                <img src="../../public/images/circle-app.png" alt="" />
                <p className="text-2xl">Login to Circle</p>
            </CardHeader>
            <CardContent>
                {error && <div style={{ color: 'red' }}>{error}</div>}
                <form onSubmit={handleRegister}>
                    <div className="flex flex-col gap-6">
                        <div className="grid gap-2">
                            <Label htmlFor="fullname">Full Name</Label>
                            <Input
                                id="fullname"
                                type="fullname"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                placeholder="Fullname"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                type="username"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                placeholder="Username"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Email"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <div className="flex items-center">
                                <Label htmlFor="password">Password</Label>
                                <a
                                    href="#"
                                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                                >
                                    Forgot your password?
                                </a>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required />
                        </div>
                    </div>
                    <Button type="submit" className="w-full mt-6" disabled={loading}>
                        Create
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

export default Register;