import { createContext, useContext } from "react";
import { Category } from "../api/resources/categories.api";
import { Merchant } from "../api/resources/merchants.api";

export interface AppDataContextType {
    categories: Category[];
    merchants: Merchant[];

    loadingCategories: boolean;
    loadingMerchants: boolean;

    categoriesError: string;
    merchantsError: string;

    reloadCategories: () => Promise<void>;
    reloadMerchants: () => Promise<void>;
}

export const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export function useAppData() {
    const context = useContext(AppDataContext);

    if (!context) {
        throw new Error("useAppData must be used inside AppDataProvider");
    }

    return context;
}
