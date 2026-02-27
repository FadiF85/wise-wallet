import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <div className="bg-white border rounded-xl p-6">
            <h1 className="text-xl font-semibold">404</h1>
            <p className="text-sm text-slate-600 mt-1">Page not found.</p>
            <Link className="inline-block mt-4 underline" to="/">
                Go home
            </Link>
        </div>
    );
}
