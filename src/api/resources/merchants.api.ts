import { http } from "../http";

export type Merchant = {
    id: number;
    name: string;
    category_id: number;
    category: string;
    account_id: number;
    created_at?: string | null;
    updated_at?: string | null;
};

export type MerchantCreatePayload = {
    name: string;
    category_id: number;
    account_id: number;
};

export type ApiList<T> = T[] | { data: T[] };

export const merchantsApi = {

    async listByAccount(accountId: string | number) {
        const { data } = await http.get(`/api/merchants/${accountId}`);
        return data;
    },

    // @ts-ignore
    async create(accountId: string | number, payload: MerchantCreatePayload): Promise<Merchant> {
        const { data } = await http.post(`/api/merchants`, payload);
        return data;
    },

    // @ts-ignore
    async update(merchantId: number, payload: Partial<MerchantCreatePayload>): Promise<Merchant> {
        const { data } = await http.put(`/api/merchants/${merchantId}`, payload);
        return data;
    },

    // @ts-ignore
    async delete(merchantId: number): Promise<{ success?: boolean } | any> {
        const { data } = await http.delete(`/api/merchants/${merchantId}`);
        return data;
    },
};
