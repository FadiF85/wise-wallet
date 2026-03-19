import { http } from "../http";
import {Merchant} from "./merchants.api";

export type Spending = {
    id: number;
    amount: string | number; // backend may return string for decimals
    user_id: number;
    category_id: number;
    category: string;
    merchant_id: number | null;
    merchant: string | null;
    payment_method_id: number | null;
    payment_method: string | null
    transaction_date: string | null;
    note: string | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type SpendingCreatePayload = {
    amount: number;
    user_id: number;
    category_id: number;
    merchant_id: number | null;
    payment_method_id: number | null;
    transaction_date: string | null;
    note: string | null;
};

export type ApiList<T> = T[] | { data: T[] };

export const spendingsApi = {
    // @ts-ignore
    async listByAccount(accountId: string | number): Promise<ApiList<Spending>> {
        const { data } = await http.get(`/api/spendings/${accountId}`);
        return data;
    },

    // @ts-ignore
    async create(accountId: string | number, payload: SpendingCreatePayload): Promise<Spending> {
        const { data } = await http.post(`/api/spendings`, payload);
        return data;
    },

    // @ts-ignore
    async update(spendingId: number, payload: Partial<SpendingCreatePayload>): Promise<Spending> {
        const { data } = await http.put(`/api/spendings/${spendingId}`, payload);
        return data;
    },

    // @ts-ignore
    async delete(spendingId: number): Promise<{ success?: boolean } | any> {
        const { data } = await http.delete(`/api/spendings/${spendingId}`);
        return data;
    },
};
