import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useAuthRedux } from "@/hooks/useAuthRedux";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
    const navigate = useNavigate();
    const { clearError } = useAuthRedux();
    const {login, loading, error, token} = useAuth()

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    // const [handleError, setHandleError] = useState('')

    useEffect(() => {
        if (token) {
            navigate('/home')
        }
    }, [token, navigate])



    // Clear error saat component mount
    useEffect(() => {
        clearError();
    }, [clearError]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!identifier || !password) {
            alert('Please fill in all fields');
            return;
        }

        try {
            login({ identifier, password });
            navigate('/home')

        } catch (error) {
            console.error('Login error:', error);
        }
    };



    return (
        <Card className="w-full max-w-sm min-h-96">
            <CardHeader>
                <img src="../../public/images/circle-app.png" alt="" />
                <p className="text-2xl">Login to Circle</p>
            </CardHeader>
            <CardContent>
                {/* Tampilkan error dari Redux */}
                {error && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                        {error}
                    </div>
                )}
                <form onSubmit={handleLogin}>
                    <div className="flex flex-col gap-6">
                        <div className="grid gap-2">
                            <Label htmlFor="identifier">Email/Username</Label>
                            <Input
                                id="identifier"
                                type="identifier"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                placeholder="Email/Username"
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
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required />
                        </div>
                    </div>
                    <Button type="submit" className="w-full mt-6" disabled={loading}>
                        Login
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

export default Login;