
export function normalizeList<T>( input: T[] | { data: T[] } ): T[] {
    if (Array.isArray(input)) return input;
    if (input && Array.isArray((input as any).data)) return (input as any).data;
    return [];
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fullMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function formatDateToYMD(date: Date): string {
    return date.toISOString().split("T")[0];
}

export function formatDate(date: Date, year:boolean, month:boolean, day:boolean): string {
    let formattedDate = "";
    let _year = date.getFullYear();
    let _month = date.getMonth();
    let _day = date.getDate();

    // console.log("year", _year);
    // console.log("month", _month);
    // console.log("day", _day);

    if (year && month && day) {
        formattedDate = `${months[_month]} ${_day}, ${_year}`;
    } else if (year && month && !day) {
        formattedDate = `${months[_month]} ${_year}`;
    }
    return formattedDate;
}
