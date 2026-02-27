import { http } from "../http";

export const usersApi = {
    async me() {
        const { data } = await http.get("/api/me");
        return data;
    },
};
