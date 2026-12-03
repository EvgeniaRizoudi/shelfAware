import { api } from "@/lib/api";
import type { components } from "@/lib/api-types";

export type Department = components["schemas"]["DepartmentResponseDto"];
export type Role = components["schemas"]["RoleSummaryDto"];
export type Position = components["schemas"]["PositionResponseDto"];
export type RegisterPayload = components["schemas"]["RegisterDto"];

export async function fetchDepartments() {
    const { data } = await api.get<Department[]>("/api/departments");
    return data;
}

export async function fetchRoles() {
    const { data } = await api.get<Role[]>("/api/roles");
    return data;
}

export async function fetchPositions() {
    const { data } = await api.get<Position[]>("/api/positions");
    return data;
}

export async function registerUser(payload: RegisterPayload) {
    const { data } = await api.post("/api/auth/register", payload);
    return data;
}
