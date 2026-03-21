import { http } from "../http";

export type PaymentMethod = {
    id: number;
    name: string;
    account_id: number;
    created_at?: string | null;
    updated_at?: string | null;
};

export type PaymentMethodCreatePayload = {
    account_id: number;
    name: string;
};

type PaymentMethodsResponse = { data: { paymentMethods: PaymentMethod[] } };

export const paymentMethodsApi = {

    // @ts-ignore
    async listByAccount(accountId: string | number): Promise<PaymentMethodsResponse> {
        const { data } = await http.get(`/api/payment-methods/${accountId}`);
        return data;
    },

    // @ts-ignore
    async create(payload: PaymentMethodCreatePayload): Promise<PaymentMethod> {
        const { data } = await http.post(`/api/payment-methods`, payload);
        return data;
    },

    // @ts-ignore
    async update(methodId: number, payload: Partial<PaymentMethodCreatePayload>): Promise<PaymentMethod> {
        const { data } = await http.put(`/api/payment-methods/${methodId}`, payload);
        return data;
    },

    // @ts-ignore
    async delete(methodId: number): Promise<{ success?: boolean } | any> {
        const { data } = await http.delete(`/api/payment-methods/${methodId}`);
        return data;
    },

};
