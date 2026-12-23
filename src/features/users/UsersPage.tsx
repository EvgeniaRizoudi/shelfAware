import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { InputField } from "@/components/InputField";
import { SelectField } from "@/components/SelectField";
import { useCurrentUser } from "@/features/auth/useCurrentUser";
import { ROLE } from "@/lib/roles";
import { cn } from "@/lib/utils";
import { fetchRoles } from "./register/registerApi";
import { UserEditSheet } from "./UserEditSheet";
import { canEditUser } from "./userPermissions";
import { fetchUsers, type UserRow } from "./usersApi";

const SEARCH_DELAY_MS = 300;

export function UsersPage() {
    const { t } = useTranslation();
    const { data: currentUser } = useCurrentUser();
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [roleId, setRoleId] = useState("");
    const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => setSearch(searchInput.trim()), SEARCH_DELAY_MS);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const { data: roles = [] } = useQuery({ queryKey: ["roles"], queryFn: fetchRoles });
    const { data: users = [] } = useQuery({
        queryKey: ["users", { search, roleId }],
        queryFn: () => fetchUsers({ search, roleId }),
    });

    const roleOptions = roles.map((role) => ({
        value: String(role.id),
        label: t(`roles.${role.name}`),
    }));

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
                <h1>
                    {t(currentUser?.role.name === ROLE.ADMIN ? "users.title" : "users.teamTitle")}
                </h1>
                {currentUser?.role.name === ROLE.ADMIN && (
                    <Button asChild>
                        <NavLink to="/users/register">
                            <Plus />
                            {t("users.add")}
                        </NavLink>
                    </Button>
                )}
            </div>
            <div className="grid gap-x-4 sm:grid-cols-2 lg:max-w-2xl">
                <InputField
                    label={t("users.search")}
                    id="users-search"
                    type="search"
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                />
                <SelectField
                    label={t("users.columns.role")}
                    id="users-role"
                    value={roleId}
                    onValueChange={setRoleId}
                    options={roleOptions}
                    allLabel={t("users.allRoles")}
                />
            </div>
            <Table className="table-cards">
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("users.columns.name")}</TableHead>
                        <TableHead>{t("users.columns.email")}</TableHead>
                        <TableHead>{t("users.columns.role")}</TableHead>
                        <TableHead>{t("users.columns.department")}</TableHead>
                        <TableHead>{t("users.columns.position")}</TableHead>
                        <TableHead>{t("users.columns.status")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center text-muted-foreground">
                                {t("users.empty")}
                            </TableCell>
                        </TableRow>
                    )}
                    {users.map((user) => {
                        const editable = canEditUser(currentUser, user);
                        return (
                            <TableRow
                                key={user.id}
                                className={cn(
                                    editable && "cursor-pointer",
                                    !user.isActive && "text-muted-foreground",
                                )}
                                onClick={editable ? () => setSelectedUser(user) : undefined}
                            >
                                <TableCell
                                    data-label={t("users.columns.name")}
                                    className="font-medium"
                                >
                                    {user.name}
                                </TableCell>
                                <TableCell data-label={t("users.columns.email")}>
                                    {user.email}
                                </TableCell>
                                <TableCell data-label={t("users.columns.role")}>
                                    {t(`roles.${user.role.name}`)}
                                </TableCell>
                                <TableCell data-label={t("users.columns.department")}>
                                    {user.department?.name ?? ""}
                                </TableCell>
                                <TableCell data-label={t("users.columns.position")}>
                                    {user.position.name}
                                </TableCell>
                                <TableCell data-label={t("users.columns.status")}>
                                    <Badge
                                        variant="secondary"
                                        className={
                                            user.isActive
                                                ? "bg-success text-success-foreground"
                                                : "bg-muted text-muted-foreground"
                                        }
                                    >
                                        {t(
                                            user.isActive
                                                ? "users.status.active"
                                                : "users.status.inactive",
                                        )}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
            <UserEditSheet user={selectedUser} onClose={() => setSelectedUser(null)} />
        </div>
    );
}
