import type { ApiList } from "../api/resources/transactions.api";

export function normalizeList<T>(input: ApiList<T>): T[] {
    // 1. If the value already is an array, just use it as-is
    if (Array.isArray(input)) return input;

    // 2. Otherwise, if it has a `.data` property that is an array,
    //    return that array
    if (input && Array.isArray((input as any).data)) return (input as any).data;

    // 3. Fallback: if neither is true, use an empty array
    return [];
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDateToYMD(date: Date): string {
    return date.toISOString().split("T")[0];
}

export function formatDate(date: Date, year:boolean, month:boolean, day:boolean): string {
    let formattedDate = "";
    let _year = date.getFullYear();
    let _month = date.getMonth();
    let _day = date.getDate();

    if (year && month && day) {
        formattedDate = `${months[_month]} ${_day}, ${_year}`;
    } else if (year && month && !day) {
        formattedDate = `${months[_month]} ${_year}`;
    }
    return formattedDate;
}
