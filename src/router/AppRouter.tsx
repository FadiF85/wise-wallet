import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import AuthLayout from "../components/layout/AuthLayout";

import TransactionsPage from "../pages/transactions/TransactionsPage";
// @ts-ignore
import LoginPage from "../pages/auth/LoginPage";
// @ts-ignore
import RegisterPage from "../pages/auth/RegisterPage";
// @ts-ignore
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
// @ts-ignore
import ResetPasswordPage from "../pages/auth/ResetPasswordPage";
// @ts-ignore
import NotFound from "../pages/NotFound";

import { useAuth } from "../context/AuthContext";
import {JSX} from "react";
import CategoriesPage from "../pages/categories/CategoriesPage";
import MerchantsPage from "../pages/merchants/MerchantsPage";
import SummariesPage from "../pages/summaries/SummariesPage";

function ProtectedRoute({ children }: { children: JSX.Element }) {
    const { isAuthenticated } = useAuth();

    // if (!isAuthenticated) return <Navigate to="/auth/login" replace />;

    return children;
}

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/auth" element={<AuthLayout />}>
                    <Route path="login" element={<LoginPage />} />
                    <Route path="register" element={<RegisterPage />} />
                    <Route path="forgot" element={<ForgotPasswordPage />} />
                    <Route path="reset" element={<ResetPasswordPage />} />
                </Route>

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <AppLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="transactions" element={<TransactionsPage />} />
                    <Route path="categories" element={<CategoriesPage />} />
                    <Route path="merchants" element={<MerchantsPage />} />
                    <Route path="" element={<Navigate to="/transactions" replace />} />
                    <Route path="summaries" element={<SummariesPage />} />
                </Route>

                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    );
}
