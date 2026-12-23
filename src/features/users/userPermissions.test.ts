import { describe, expect, it } from "vitest";
import type { CurrentUser } from "@/features/auth/authApi";
import { canDeactivateUser, canEditUser } from "./userPermissions";
import type { UserRow } from "./usersApi";

const kitchen = { id: 1, name: "Kitchen" };
const bar = { id: 3, name: "Bar" };
const position = { id: 1, name: "Cook" };

function person(id: number, roleName: string, department: typeof kitchen | null) {
    return {
        id,
        email: `${id}@test.com`,
        name: `User ${id}`,
        isActive: true,
        role: { id, name: roleName },
        department,
        position,
    };
}

const admin = person(1, "admin", null) as CurrentUser;
const manager = person(2, "manager", kitchen) as CurrentUser;
const kitchenStaff = person(3, "staff", kitchen) as UserRow;
const barStaff = person(4, "staff", bar) as UserRow;
const tavernStaff = person(5, "staff", { id: 4, name: "Tavern" }) as UserRow;
const chef = { ...manager, position: { id: 2, name: "Chef" } };

describe("canEditUser", () => {
    it("lets an admin edit anyone, including themselves", () => {
        expect(canEditUser(admin, kitchenStaff)).toBe(true);
        expect(canEditUser(admin, admin as UserRow)).toBe(true);
    });

    it("lets a manager edit staff of their own department only", () => {
        expect(canEditUser(manager, kitchenStaff)).toBe(true);
        expect(canEditUser(manager, barStaff)).toBe(false);
    });

    it("lets only the chefs edit Tavern staff too", () => {
        expect(canEditUser(chef, tavernStaff)).toBe(true);
        expect(canEditUser(manager, tavernStaff)).toBe(false);
    });

    it("stops a manager from editing themselves or an admin", () => {
        expect(canEditUser(manager, manager as UserRow)).toBe(false);
        expect(canEditUser(manager, admin as UserRow)).toBe(false);
    });
});

describe("canDeactivateUser", () => {
    it("stops an admin from deactivating themselves", () => {
        expect(canDeactivateUser(admin, admin as UserRow)).toBe(false);
        expect(canDeactivateUser(admin, kitchenStaff)).toBe(true);
    });
});
