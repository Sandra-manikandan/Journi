import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Loading } from "./Feedback";

export default function RequireAuth() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="auth-loading">
                <Loading label="Opening Journi..." />
            </div>
        );
    }

    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: `${location.pathname}${location.search}` }}
            />
        );
    }

    return <Outlet />;
}

export function PublicOnly() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="auth-loading">
                <Loading label="Opening Journi..." />
            </div>
        );
    }

    if (user) {
        return <Navigate to="/trips" replace />;
    }

    return <Outlet />;
}
