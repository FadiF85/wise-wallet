import { Outlet, Link } from "react-router-dom";

export default function AuthLayout() {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
            <div className="w-full max-w-md bg-white border rounded-xl p-6 shadow-sm">
                <Link to="/auth/login" className="block text-center font-semibold mb-6">
                    {import.meta.env.VITE_APP_NAME ?? "Budget App"}
                </Link>
                <Outlet />
            </div>
        </div>
    );
}
