import { http } from "../http";

export const categoriesApi = {
    async listByAccount(accountId: string | number) {
        const { data } = await http.get(`/api/accounts/${accountId}/categories`);
        return data;
    },
};
