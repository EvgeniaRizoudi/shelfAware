// YYYY-MM-DD in local time, as the backend and date inputs use it
export function daysFromToday(days: number, from = new Date()) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

export function formatDate(isoDate: string, language: string) {
    const [year, month, day] = isoDate.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString(
        language === "en" ? "en-GB" : language,
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        },
    );
}
