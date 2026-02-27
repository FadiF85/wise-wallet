import { http } from "../http";

export const vendorsApi = {
    async listByAccount(accountId: string | number) {
        const { data } = await http.get(`/api/accounts/${accountId}/vendors`);
        return data;
    },
};
