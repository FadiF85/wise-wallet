import { http } from "../http";

export type Summary = {
    id: number;
    title: string;
    budget: number;
    total_spent: number;
    transactions_count: number;
    type: string;
};

type SummariesResponse = { data: { summary: Summary[] } };

export const summariesApi = {

    // @ts-ignore
    async listByAccount(accountId: string | number): Promise<SummariesResponse> {
        const { data } = await http.get(`/api/summary/${accountId}`);
        return data;
    },

};
