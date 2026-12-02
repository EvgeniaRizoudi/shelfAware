import { api } from "@/lib/api";
import type { CurrentUser } from "@/features/auth/authApi";
import type { components } from "@/lib/api-types";

export type UpdateProfilePayload = components["schemas"]["UpdateProfileDto"];

export async function updateProfile(payload: UpdateProfilePayload) {
    const { data } = await api.patch<CurrentUser>("/api/user-update/user", payload);
    return data;
}
