import { Outlet, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { AppDataProvider } from "../../context/AppDataProvider";
import {
    Avatar,
    Dropdown, DropdownDivider,
    DropdownHeader,
    DropdownItem,
    Navbar,
    NavbarBrand,
    NavbarCollapse, NavbarLink,
    NavbarToggle
} from "flowbite-react";

export default function AppLayout() {
    const { logout } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="bg-white border-b">
                {/*<div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">*/}
                {/*    <Link to="/" className="font-semibold text-slate-900 text-3xl">*/}
                {/*        {import.meta.env.VITE_APP_NAME ?? "Wise Wallet"}*/}
                {/*    </Link>*/}

                {/*    <div className="flex items-center justify-between gap-6">*/}
                {/*        <Link to="/transactions" className="text-slate-900">*/}
                {/*            Spendings*/}
                {/*        </Link>*/}
                {/*        <Link to="/categories" className="text-slate-900">*/}
                {/*            Categories*/}
                {/*        </Link>*/}
                {/*        <Link to="/merchants" className="text-slate-900">*/}
                {/*            Merchants*/}
                {/*        </Link>*/}
                {/*        /!*<button onClick={logout} className="text-sm px-3 py-1.5 rounded-md bg-slate-900 text-white">*!/*/}
                {/*        /!*    Logout*!/*/}
                {/*        /!*</button>*!/*/}
                {/*    </div>*/}

                {/*</div>*/}

                <Navbar fluid rounded className="max-w-6xl mx-auto px-4 py-3">
                    <NavbarBrand href="https://app.sharpsyntax.com">
                        <span className="font-semibold text-slate-900 text-3xl">Wise Wallet</span>
                    </NavbarBrand>
                    <div className="flex md:order-2 md:hidden">
                        <NavbarToggle className="text-slate-900" />
                    </div>
                    <NavbarCollapse className="justify-end">
                        <NavbarLink className="text-slate-900 md:font-semibold" href="/summaries">Summaries</NavbarLink>
                        <NavbarLink className="text-slate-900 md:font-semibold" href="/transactions">Transactions</NavbarLink>
                        <NavbarLink className="text-slate-900 md:font-semibold" href="/categories">Categories</NavbarLink>
                        <NavbarLink className="text-slate-900 border-b-0 md:font-semibold" href="/merchants">Merchants</NavbarLink>
                    </NavbarCollapse>
                </Navbar>

            </header>

            <main className="max-w-6xl mx-auto px-4 py-6">
                <AppDataProvider>
                    <Outlet/>
                </AppDataProvider>
            </main>
        </div>
    );
}
