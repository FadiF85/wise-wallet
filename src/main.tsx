// @ts-ignore
import React from "react";
// @ts-ignore
import ReactDOM from "react-dom/client";
import "./index.css";
import "flowbite";

import AppRouter from "./router/AppRouter";
import { AuthProvider } from "./context/AuthContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <AuthProvider children={undefined}>
            <AppRouter />
        </AuthProvider>
    </React.StrictMode>
);
