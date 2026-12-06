import type { CurrentUser } from "@/features/auth/authApi";
import { needsDepartment, ROLE } from "@/lib/roles";
import type { UserRow } from "./usersApi";

export function canEditUser(me: CurrentUser | undefined, user: UserRow) {
    if (!me) return false;
    if (me.role.name === ROLE.ADMIN) return true;
    return (
        me.role.name === ROLE.MANAGER &&
        me.id !== user.id &&
        me.department !== null &&
        me.department.id === user.department?.id &&
        needsDepartment(user.role.name)
    );
}

export function canDeactivateUser(me: CurrentUser | undefined, user: UserRow) {
    return !!me && me.id !== user.id && canEditUser(me, user);
}
