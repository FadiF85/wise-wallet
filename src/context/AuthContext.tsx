// @ts-ignore
import React, { createContext, useContext, useMemo, useState } from "react";

type AuthUser = {
    id: number;
    name: string;
    email: string;
    account_id?: number;
};

type AuthContextValue = {
    user: AuthUser | null;
    isAuthenticated: boolean;
    setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
    setToken: (token: string | null) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);

    const token = localStorage.getItem("auth_token");

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            isAuthenticated: !!token,
            setUser,

            setToken(newToken) {
                if (newToken) localStorage.setItem("auth_token", newToken);
                else localStorage.removeItem("auth_token");
            },

            logout() {
                localStorage.removeItem("auth_token");
                setUser(null);
            },
        }),
        [user, token]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
