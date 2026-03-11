import { http } from "../http";
import {Activity} from "./activities.api";

export type Category = {
    id: number;
    title: string;
    type: string;
    budget: string | number; // backend may return string for decimals
    account_id: number;
    created_at?: string | null;
    updated_at?: string | null;
};

export type ApiList<T> = T[] | { data: T[] };

export const categoriesApi = {

    // @ts-ignore
    async listByAccount(accountId: string | number): Promise<ApiList<Category>> {
        const { data } = await http.get(`/api/categories/${accountId}`);
        return data;
    },

};
