import { http } from "../http";
import {Merchant} from "./merchants.api";

export type Transaction = {
    id: number;
    amount: string | number; // backend may return string for decimals
    type: string;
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

export type TransactionGetPayload = {
    account_id: number;
    type?: string;
    category_id?: number;
    merchant_id?: number;
    month?: number;
    year?: number;
};

export type TransactionCreatePayload = {
    amount: number;
    type: string;
    user_id: number;
    category_id: number;
    merchant_id: number | null;
    payment_method_id: number | null;
    transaction_date: string | null;
    note: string | null;
};

type TransactionsResponse = { data: { transactions: Transaction[] } };

export const transactionsApi = {
    // @ts-ignore
    async listByAccount(payload: TransactionGetPayload): Promise<TransactionsResponse> {
        // @ts-ignore
        const { data } = await http.get(`/api/transactions`, { params: payload });
        return data;
    },

    // @ts-ignore
    async create(payload: TransactionCreatePayload): Promise<Transaction> {
        const { data } = await http.post(`/api/transactions`, payload);
        return data;
    },

    // @ts-ignore
    async update(transactionId: number, payload: Partial<TransactionCreatePayload>): Promise<Transaction> {
        const { data } = await http.put(`/api/transactions/${transactionId}`, payload);
        return data;
    },

    // @ts-ignore
    async delete(transactionId: number): Promise<{ success?: boolean } | any> {
        const { data } = await http.delete(`/api/transactions/${transactionId}`);
        return data;
    },
};
