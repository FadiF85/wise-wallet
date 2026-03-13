import { http } from "../http";

export type Category = {
    id: number;
    title: string;
    type: string;
    budget: string | number; // backend may return string for decimals
    account_id: number;
    created_at?: string | null;
    updated_at?: string | null;
};

export type CategoryCreatePayload = {
    account_id: number;
    title: string;
    type: string;
    budget: number | null;
};

export type ApiList<T> = T[] | { data: T[] };

export const categoriesApi = {

    // @ts-ignore
    async listByAccount(accountId: string | number): Promise<ApiList<Category>> {
        const { data } = await http.get(`/api/categories/${accountId}`);
        return data;
    },

    // @ts-ignore
    async create(accountId: string | number, payload: CategoryCreatePayload): Promise<Category> {
        const { data } = await http.post(`/api/categories`, payload);
        return data;
    },

    // @ts-ignore
    async update(categoryId: number, payload: Partial<CategoryCreatePayload>): Promise<Category> {
        const { data } = await http.put(`/api/categories/${categoryId}`, payload);
        return data;
    },

    // @ts-ignore
    async delete(categoryId: number): Promise<{ success?: boolean } | any> {
        const { data } = await http.delete(`/api/categories/${categoryId}`);
        return data;
    },

};
