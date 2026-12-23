import type { SelectOption } from "@/components/SelectField";
import type { CurrentUser } from "@/features/auth/authApi";
import { managedDepartmentIds, needsDepartment, ROLE } from "@/lib/roles";
import type { Department, Position, Role } from "./registerApi";

export function getRoleOptions(
    roles: Role[],
    registrar: CurrentUser | undefined,
    labelOf: (roleName: string) => string,
): SelectOption[] {
    const allowed =
        registrar?.role.name === ROLE.ADMIN
            ? roles
            : roles.filter((role) => needsDepartment(role.name));
    return allowed.map((role) => ({ value: String(role.id), label: labelOf(role.name) }));
}

export function getDepartmentOptions(
    departments: Department[],
    registrar: CurrentUser | undefined,
): SelectOption[] {
    const allowed =
        registrar?.role.name === ROLE.ADMIN
            ? departments
            : departments.filter((department) =>
                  managedDepartmentIds(registrar).includes(department.id),
              );
    return allowed.map((department) => ({ value: String(department.id), label: department.name }));
}

export function getPositionOptions(
    positions: Position[],
    role: Role | undefined,
    departmentId: number | null,
): SelectOption[] {
    if (!role) return [];
    if (needsDepartment(role.name) && departmentId === null) return [];
    return positions
        .filter(
            (position) =>
                position.roleId === role.id &&
                (!needsDepartment(role.name) || position.departmentId === departmentId),
        )
        .map((position) => ({ value: String(position.id), label: position.name }));
}
