import { http } from "../http";

export type Summary = {
    id: number;
    title: string;
    budget: number;
    total_spent: number;
    transactions_count: number;
};

export type ApiList<T> = T[] | { data: T[] };

export const summariesApi = {

    // @ts-ignore
    async listByAccount(accountId: string | number): Promise<ApiList<Summary>> {
        const { data } = await http.get(`/api/summary/${accountId}`);
        return data;
    },

};
