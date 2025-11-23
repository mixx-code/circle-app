import { useAuth } from "@/hooks/useAuth";
// import { useAuthRedux } from "@/hooks/useAuthRedux";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

export default function PrivateRoute({ children }: { children: ReactNode }) {
    const { token } = useAuth();
    if (!token) {
        console.log('🚫 Not authenticated, redirecting to login');
        return <Navigate to="/" replace />;
    }
    
    console.log('✅ Authenticated, rendering children');
    return <>{children}</>;
}