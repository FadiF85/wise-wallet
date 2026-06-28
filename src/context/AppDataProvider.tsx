import { useEffect, useState } from "react";
import { AppDataContext } from "./AppDataContext";

import {
    categoriesApi,
    Category
} from "../api/resources/categories.api";

import {
    merchantsApi,
    Merchant
} from "../api/resources/merchants.api";

import type { NormalizedApiError } from "../api/http";

export function AppDataProvider({ children }: { children: React.ReactNode }) {

    const accountId = 1;

    const [categories, setCategories] = useState<Category[]>([]);
    const [merchants, setMerchants] = useState<Merchant[]>([]);

    const [loadingCategories, setLoadingCategories] = useState(false);
    const [loadingMerchants, setLoadingMerchants] = useState(false);

    const [categoriesError, setCategoriesError] = useState("");
    const [merchantsError, setMerchantsError] = useState("");

    // @ts-ignore
    async function reloadCategories() {
        if (!accountId) return;

        setLoadingCategories(true);
        setCategoriesError("");

        try {
            const data = await categoriesApi.listByAccount(accountId);
            setCategories(data.data.categories);
        } catch (e) {
            const err = e as NormalizedApiError;
            setCategoriesError(err.normalizedMessage);
        } finally {
            setLoadingCategories(false);
        }
    }

    // @ts-ignore
    async function reloadMerchants() {
        if (!accountId) return;

        setLoadingMerchants(true);
        setMerchantsError("");

        try {
            const data = await merchantsApi.listByAccount(accountId);
            setMerchants(data.data.merchants);
        } catch (e) {
            const err = e as NormalizedApiError;
            setMerchantsError(err.normalizedMessage);
        } finally {
            setLoadingMerchants(false);
        }
    }

    useEffect(() => {
        reloadCategories();
        reloadMerchants();
    }, [accountId]);

    return (
        <AppDataContext.Provider
            value={{
                categories,
                merchants,

                loadingCategories,
                loadingMerchants,

                categoriesError,
                merchantsError,

                reloadCategories,
                reloadMerchants,
            }}
        >
            {children}
        </AppDataContext.Provider>
    );
}
