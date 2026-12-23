import { useTranslation } from "react-i18next";
import axios from "axios";
import { toast } from "sonner";
import { z } from "zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { InputField } from "@/components/InputField";
import { SelectField } from "@/components/SelectField";
import { useCurrentUser } from "@/features/auth/useCurrentUser";
import { emailField, requiredField } from "@/lib/validation";
import { needsDepartment, ROLE } from "@/lib/roles";
import { fetchDepartments, fetchPositions, fetchRoles } from "./register/registerApi";
import {
    getDepartmentOptions,
    getPositionOptions,
    getRoleOptions,
} from "./register/registerOptions";
import { canDeactivateUser } from "./userPermissions";
import { setUserActive, updateUser, type UserRow } from "./usersApi";

const editSchema = z.object({
    name: requiredField,
    email: emailField.pipe(requiredField),
    roleId: requiredField,
    departmentId: z.string(),
    positionId: requiredField,
});

type EditValues = z.infer<typeof editSchema>;

const fieldByApiKey = {
    name: "name",
    email: "email",
    roleId: "roleId",
    departmentId: "departmentId",
    positionId: "positionId",
} as const;

type UserEditSheetProps = { user: UserRow | null; onClose: () => void };

export function UserEditSheet({ user, onClose }: UserEditSheetProps) {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const { data: currentUser } = useCurrentUser();
    const isManager = currentUser?.role.name === ROLE.MANAGER;

    const {
        register,
        handleSubmit,
        control,
        setError,
        setValue,
        formState: { errors },
    } = useForm<EditValues>({
        resolver: zodResolver(editSchema),
        mode: "onTouched",
        values: user
            ? {
                  name: user.name ?? "",
                  email: user.email,
                  roleId: String(user.role.id),
                  departmentId: user.department ? String(user.department.id) : "",
                  positionId: String(user.position.id),
              }
            : undefined,
    });
    const roleId = useWatch({ control, name: "roleId" });
    const departmentId = useWatch({ control, name: "departmentId" });

    const { data: roles = [] } = useQuery({ queryKey: ["roles"], queryFn: fetchRoles });
    const { data: departments = [] } = useQuery({
        queryKey: ["departments"],
        queryFn: fetchDepartments,
    });
    const { data: positions = [] } = useQuery({
        queryKey: ["positions"],
        queryFn: fetchPositions,
    });

    const role = roles.find((role) => String(role.id) === roleId);
    const showDepartment = !role || needsDepartment(role.name);
    const roleOptions = getRoleOptions(roles, currentUser, (name) => t(`roles.${name}`));
    const departmentOptions = getDepartmentOptions(departments, currentUser);
    const positionOptions = getPositionOptions(
        positions,
        role,
        departmentId ? Number(departmentId) : null,
    );

    function refreshUsers() {
        queryClient.invalidateQueries({ queryKey: ["users"] });
        onClose();
    }

    const updateMutation = useMutation({
        mutationFn: updateUser,
        onSuccess: () => {
            toast.success(t("toasts.userUpdated"));
            refreshUsers();
        },
        onError: (error) => {
            if (!axios.isAxiosError(error) || error.response?.status !== 422) return;
            toast.error(t("errors.validation"));
            const apiErrors: Record<string, string[]> = error.response.data.errors ?? {};
            for (const [key, messages] of Object.entries(apiErrors)) {
                const field = fieldByApiKey[key as keyof typeof fieldByApiKey];
                if (field) setError(field, { message: messages[0] });
            }
        },
    });

    const activeMutation = useMutation({
        mutationFn: setUserActive,
        onSuccess: (updated) => {
            toast.success(t(updated.isActive ? "toasts.userActivated" : "toasts.userDeactivated"));
            refreshUsers();
        },
    });

    function onRoleChange(value: string) {
        const name = roles.find((role) => String(role.id) === value)?.name ?? "";
        setValue("roleId", value, { shouldValidate: true });
        setValue(
            "departmentId",
            needsDepartment(name) ? (currentUser?.department?.id.toString() ?? "") : "",
        );
        setValue("positionId", "");
    }

    function onDepartmentChange(value: string) {
        setValue("departmentId", value, { shouldValidate: true });
        setValue("positionId", "");
    }

    function onSubmit(values: EditValues) {
        if (!user) return;
        if (role && needsDepartment(role.name) && !values.departmentId) {
            setError("departmentId", { message: "validation.required" });
            return;
        }
        updateMutation.mutate({
            id: user.id,
            name: values.name,
            email: values.email,
            roleId: Number(values.roleId),
            departmentId: values.departmentId ? Number(values.departmentId) : undefined,
            positionId: Number(values.positionId),
        });
    }

    const placeholder = t("auth.register.placeholder");
    const isBusy = updateMutation.isPending || activeMutation.isPending;

    return (
        <Sheet open={!!user} onOpenChange={(open) => !open && onClose()}>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle className="font-sans text-lg font-bold">
                        {t("users.edit.title")}
                    </SheetTitle>
                    <SheetDescription>{user?.email}</SheetDescription>
                </SheetHeader>
                <form
                    id="user-edit-form"
                    className="flex flex-col gap-1 overflow-y-auto px-4"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <InputField
                        label={t("auth.register.name")}
                        id="edit-name"
                        type="text"
                        {...register("name")}
                        disabled={isManager}
                        error={errors.name?.message && t(errors.name.message)}
                    />
                    <InputField
                        label={t("auth.register.email")}
                        id="edit-email"
                        type="email"
                        {...register("email")}
                        disabled={isManager}
                        error={errors.email?.message && t(errors.email.message)}
                    />
                    <Controller
                        control={control}
                        name="roleId"
                        render={({ field }) => (
                            <SelectField
                                label={t("auth.register.roles")}
                                id="edit-roleId"
                                value={field.value}
                                onValueChange={onRoleChange}
                                options={roleOptions}
                                placeholder={placeholder}
                                disabled={isManager}
                                error={errors.roleId?.message && t(errors.roleId.message)}
                            />
                        )}
                    />
                    {showDepartment && (
                        <Controller
                            control={control}
                            name="departmentId"
                            render={({ field }) => (
                                <SelectField
                                    label={t("auth.register.department")}
                                    id="edit-departmentId"
                                    value={field.value}
                                    onValueChange={onDepartmentChange}
                                    options={departmentOptions}
                                    placeholder={placeholder}
                                    disabled={isManager && departmentOptions.length < 2}
                                    error={
                                        errors.departmentId?.message &&
                                        t(errors.departmentId.message)
                                    }
                                />
                            )}
                        />
                    )}
                    <Controller
                        control={control}
                        name="positionId"
                        render={({ field }) => (
                            <SelectField
                                label={t("auth.register.positions")}
                                id="edit-positionId"
                                value={field.value}
                                onValueChange={field.onChange}
                                options={positionOptions}
                                placeholder={placeholder}
                                disabled={positionOptions.length === 0}
                                error={errors.positionId?.message && t(errors.positionId.message)}
                            />
                        )}
                    />
                </form>
                <SheetFooter>
                    <Button type="submit" form="user-edit-form" disabled={isBusy}>
                        {t("users.edit.save")}
                    </Button>
                    {user && user.isActive && canDeactivateUser(currentUser, user) && (
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={isBusy}
                            onClick={() => activeMutation.mutate({ id: user.id, isActive: false })}
                        >
                            {t("users.edit.deactivate")}
                        </Button>
                    )}
                    {user && !user.isActive && (
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => activeMutation.mutate({ id: user.id, isActive: true })}
                        >
                            {t("users.edit.activate")}
                        </Button>
                    )}
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
