import { api } from "@/lib/api";
import type { components } from "@/lib/api-types";

export type UserRow = components["schemas"]["UserResponseDto"];
export type UpdateUserPayload = components["schemas"]["UpdateUserDto"];

export type UsersFilter = { search: string; roleId: string };

export async function fetchUsers({ search, roleId }: UsersFilter) {
    const { data } = await api.get<UserRow[]>("/api/users", {
        params: { search: search || undefined, roleId: roleId || undefined },
    });
    return data;
}

export async function updateUser({ id, ...payload }: UpdateUserPayload & { id: number }) {
    const { data } = await api.patch<UserRow>(`/api/users/${id}`, payload);
    return data;
}

export async function setUserActive({ id, isActive }: { id: number; isActive: boolean }) {
    const { data } = await api.patch<UserRow>(`/api/users/${id}/active`, { isActive });
    return data;
}
