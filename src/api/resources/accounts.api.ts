import { http } from "../http";

export const accountsApi = {
    async list() {
        const { data } = await http.get("/api/accounts");
        return data;
    },
};
