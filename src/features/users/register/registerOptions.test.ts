import { describe, expect, it } from "vitest";
import type { CurrentUser } from "@/features/auth/authApi";
import type { Department, Position, Role } from "./registerApi";
import { getDepartmentOptions, getPositionOptions, getRoleOptions } from "./registerOptions";

const roles: Role[] = [
    { id: 1, name: "admin" },
    { id: 2, name: "storekeeper" },
    { id: 3, name: "manager" },
    { id: 4, name: "staff" },
];
const departments: Department[] = [
    { id: 1, name: "Kitchen", positions: [] },
    { id: 3, name: "Bar", positions: [] },
    { id: 4, name: "Tavern", positions: [] },
];
const positions: Position[] = [
    { id: 1, name: "Admin", departmentId: null, roleId: 1 },
    { id: 2, name: "Storekeeper", departmentId: null, roleId: 2 },
    { id: 7, name: "Cook (Hot)", departmentId: 1, roleId: 4 },
    { id: 13, name: "Barman (Main Bar)", departmentId: 3, roleId: 4 },
    { id: 15, name: "F&B Manager", departmentId: 3, roleId: 3 },
];

function user(roleName: string, department: { id: number; name: string } | null): CurrentUser {
    return {
        id: 1,
        email: "a@b.c",
        name: "A",
        role: { id: 0, name: roleName },
        department,
        position: { id: 0, name: "" },
    };
}

const [adminRole, storekeeperRole, managerRole, staffRole] = roles;
const admin = user("admin", null);
const kitchenManager = user("manager", { id: 1, name: "Kitchen" });
const values = (options: { value: string }[]) => options.map((option) => option.value);

describe("register options", () => {
    it("gives admin every role and managers only manager and staff", () => {
        expect(values(getRoleOptions(roles, admin, (name) => name))).toEqual(["1", "2", "3", "4"]);
        expect(values(getRoleOptions(roles, kitchenManager, (name) => name))).toEqual(["3", "4"]);
    });

    it("gives a manager only their own department", () => {
        expect(values(getDepartmentOptions(departments, admin))).toEqual(["1", "3", "4"]);
        expect(values(getDepartmentOptions(departments, kitchenManager))).toEqual(["1"]);
    });

    it("also gives a chef and a sous chef the Tavern department", () => {
        for (const name of ["Chef", "Sous Chef"]) {
            const chef = { ...kitchenManager, position: { id: 3, name } };
            expect(values(getDepartmentOptions(departments, chef))).toEqual(["1", "4"]);
        }
    });

    it("lists positions of the chosen department and role", () => {
        expect(values(getPositionOptions(positions, staffRole, 1))).toEqual(["7"]);
        expect(values(getPositionOptions(positions, staffRole, 3))).toEqual(["13"]);
        expect(values(getPositionOptions(positions, managerRole, 3))).toEqual(["15"]);
        expect(getPositionOptions(positions, staffRole, null)).toEqual([]);
        expect(getPositionOptions(positions, undefined, 1)).toEqual([]);
    });

    it("gives admin and storekeeper only their own position", () => {
        expect(values(getPositionOptions(positions, adminRole, null))).toEqual(["1"]);
        expect(values(getPositionOptions(positions, storekeeperRole, null))).toEqual(["2"]);
    });
});
