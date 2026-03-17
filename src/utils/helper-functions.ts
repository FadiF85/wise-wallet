import type { ApiList } from "../api/resources/spendings.api";

export function normalizeList<T>(input: ApiList<T>): T[] {
    // 1. If the value already is an array, just use it as-is
    if (Array.isArray(input)) return input;

    // 2. Otherwise, if it has a `.data` property that is an array,
    //    return that array
    if (input && Array.isArray((input as any).data)) return (input as any).data;

    // 3. Fallback: if neither is true, use an empty array
    return [];
}


export function formatDateToYMD(date: Date): string {
    return date.toISOString().split("T")[0];
}
