import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi, clearToken, getToken, setToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(getToken()));

    useEffect(() => {
        let active = true;

        if (!getToken()) {
            setLoading(false);
            return undefined;
        }

        authApi
            .me()
            .then((data) => {
                if (active) {
                    setUser(data);
                }
            })
            .catch(() => {
                clearToken();
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        const handleUnauthorized = () => setUser(null);

        window.addEventListener("journi:unauthorized", handleUnauthorized);
        return () => window.removeEventListener("journi:unauthorized", handleUnauthorized);
    }, []);

    const login = useCallback(async (username, password) => {
        const data = await authApi.login({ username, password });
        setToken(data.token);
        setUser(data.user);
        return data.user;
    }, []);

    const signup = useCallback(async (username, password) => {
        const data = await authApi.signup({ username, password });
        setToken(data.token);
        setUser(data.user);
        return data.user;
    }, []);

    const logout = useCallback(async () => {
        try {
            await authApi.logout();
        } catch {
            // The local session still gets cleared if the server is unreachable.
        }

        clearToken();
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside an AuthProvider");
    }

    return context;
}
