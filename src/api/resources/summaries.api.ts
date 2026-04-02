import { http } from "../http";

export type Summary = {
    id: number;
    title: string;
    budget: number;
    total_spent: number;
    transactions_count: number;
    type: string;
};

export type SummaryPayload = {
    account_id: number;
    month?: number;
    year?: number;
}

type SummariesResponse = { data: { summary: Summary[] } };

export const summariesApi = {

    // @ts-ignore
    async listByAccount(payload: SummaryPayload): Promise<SummariesResponse> {
        const { data } = await http.get(`/api/summary`, { params: payload });
        return data;
    },

};
