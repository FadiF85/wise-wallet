import { http } from "../http";

export type Activity = {
    id: number;
    amount: string | number; // backend may return string for decimals
    user_id: number;
    category_id: number | null;
    vendor_id: number | null;
    note: string | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type ActivityCreatePayload = {
    amount: number;
    category_id: number | null;
    vendor_id: number | null;
    note: string | null;
};

export type ApiList<T> = T[] | { data: T[] };

export const activitiesApi = {
    // @ts-ignore
    async listByAccount(accountId: string | number): Promise<ApiList<Activity>> {
        const { data } = await http.get(`/api/activities/${accountId}`);
        return data;
    },

    // @ts-ignore
    async create(accountId: string | number, payload: ActivityCreatePayload): Promise<Activity> {
        const { data } = await http.post(`/api/accounts/${accountId}/activities`, payload);
        return data;
    },

    // v2
    // @ts-ignore
    async update(activityId: number, payload: Partial<ActivityCreatePayload>): Promise<Activity> {
        const { data } = await http.put(`/api/activities/${activityId}`, payload);
        return data;
    },

    // v2
    // @ts-ignore
    async remove(activityId: number): Promise<{ success?: boolean } | any> {
        const { data } = await http.delete(`/api/activities/${activityId}`);
        return data;
    },
};
