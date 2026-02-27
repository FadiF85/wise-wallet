import axios, { AxiosError } from "axios";

// @ts-ignore
const baseURL = import.meta.env.VITE_API_BASE_URL as string;

export const http = axios.create({
    baseURL,
    headers: { Accept: "application/json" },
    withCredentials: false, // set true only if using Sanctum cookie SPA auth
});

http.interceptors.request.use((config) => {
    const token = localStorage.getItem("auth_token");
    if (token) {
        // @ts-ignore
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export type NormalizedApiError = AxiosError & { normalizedMessage?: string };

http.interceptors.response.use(
    (res) => res,
    (error: AxiosError<any>) => {
        const msg =
            error?.response?.data?.message ||
            error?.message ||
            "Request failed";
        // @ts-ignore
        const normalized: NormalizedApiError = Object.assign(error, {
            normalizedMessage: msg,
        });
        // @ts-ignore
        return Promise.reject(normalized);
    }
);
