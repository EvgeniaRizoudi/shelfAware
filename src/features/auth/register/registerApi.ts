import { api } from "@/lib/api";
import type { components } from "@/lib/api-types";

export type Department = components["schemas"]["DepartmentResponseDto"];

export type RegisterPayload = components["schemas"]["RegisterDto"];

export async function fetchDepartments() {
    const { data } = await api.get<Department[]>("/api/departments");
    return data;
}

export async function registerUser(payload: RegisterPayload) {
    const { data } = await api.post("/api/auth/register", payload);
    return data;
}
