import { Outlet, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AppLayout() {
    const { logout } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="bg-white border-b">
                <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
                    <Link to="/" className="font-semibold text-slate-900">
                        {import.meta.env.VITE_APP_NAME ?? "Budget App"}
                    </Link>
                    <button
                        onClick={logout}
                        className="text-sm px-3 py-1.5 rounded-md bg-slate-900 text-white"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 py-6">
                <Outlet />
            </main>
        </div>
    );
}
