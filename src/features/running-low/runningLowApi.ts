import { api } from "@/lib/api";
import type { components } from "@/lib/api-types";

export type RunningLowNotification = components["schemas"]["RunningLowNotificationDto"];

export async function fetchRunningLowCodes() {
    const { data } = await api.get<string[]>("/api/running-low");
    return data;
}

export async function fetchRunningLowNotifications() {
    const { data } = await api.get<RunningLowNotification[]>("/api/running-low/notifications");
    return data;
}

export async function setRunningLow(code: string, flagged: boolean) {
    const url = `/api/running-low/${encodeURIComponent(code)}`;
    await (flagged ? api.put(url) : api.delete(url));
}
