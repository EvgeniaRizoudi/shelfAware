import type { CurrentUser } from "@/features/auth/authApi";

export const ROLE = {
    ADMIN: "admin",
    STOREKEEPER: "storekeeper",
    MANAGER: "manager",
    STAFF: "staff",
} as const;

export function hasRole(user: CurrentUser | undefined, allowed: string[]) {
    if (!user) return false;
    return allowed.includes(user.role.name);
}

export function needsDepartment(roleName: string) {
    return roleName === ROLE.MANAGER || roleName === ROLE.STAFF;
}

// Roles that may open Stock and Suppliers. Used by the menu and by the route guard.
export const MANAGER_ROLES: string[] = [ROLE.ADMIN, ROLE.STOREKEEPER, ROLE.MANAGER];

export const USER_ADMIN_ROLES: string[] = [ROLE.ADMIN, ROLE.MANAGER];

export const RECEIVER_ROLES: string[] = [ROLE.ADMIN, ROLE.STOREKEEPER];

// Chefs also register Tavern staff, who work for the main kitchen
export const TAVERN_DEPARTMENT_ID = 4;
export const TAVERN_REGISTRAR_POSITIONS: string[] = ["Chef", "Sous Chef"];
