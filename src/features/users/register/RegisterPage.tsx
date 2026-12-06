import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { PasswordInputField } from "@/components/PasswordInputField";
import { InputField } from "@/components/InputField";
import { PasswordStrengthMeter } from "@/components/PasswordStrengthMeter";
import { SelectField } from "@/components/SelectField";
import { emailField, newPasswordField, PASSWORD_MIN_LENGTH, requiredField } from "@/lib/validation";
import { needsDepartment, ROLE } from "@/lib/roles";
import { z } from "zod";
import axios from "axios";
import { toast } from "sonner";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useCurrentUser } from "@/features/auth/useCurrentUser";
import { fetchDepartments, fetchPositions, fetchRoles, registerUser } from "./registerApi";
import { getDepartmentOptions, getPositionOptions, getRoleOptions } from "./registerOptions";

const registerSchema = z.object({
    name: requiredField,
    email: emailField.pipe(requiredField),
    password: newPasswordField,
    roleId: requiredField,
    departmentId: z.string(),
    positionId: requiredField,
});

type registerValues = z.infer<typeof registerSchema>;

// backend error key -> form field
const fieldByApiKey = {
    name: "name",
    email: "email",
    password: "password",
    roleId: "roleId",
    departmentId: "departmentId",
    positionId: "positionId",
} as const;

export function RegisterPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { data: currentUser } = useCurrentUser();
    const registerTitle = t("auth.register.title");
    const nameLabel = t("auth.register.name");
    const emailLabel = t("auth.register.email");
    const roleLabel = t("auth.register.roles");
    const departmentLabel = t("auth.register.department");
    const positionLabel = t("auth.register.positions");
    const placeholder = t("auth.register.placeholder");
    const chooseRoleHint = t("auth.register.chooseRoleFirst");
    const chooseDepartmentHint = t("auth.register.chooseDepartmentFirst");
    const newPasswordLabel = t("auth.register.password");
    const submitButtonLabel = t("auth.register.submit");
    const isManager = currentUser?.role.name === ROLE.MANAGER;
    const managerDepartmentId = isManager ? String(currentUser?.department?.id ?? "") : "";

    const {
        register,
        handleSubmit,
        control,
        setError,
        setValue,
        formState: { errors },
    } = useForm<registerValues>({
        resolver: zodResolver(registerSchema),
        mode: "onTouched",
        defaultValues: { roleId: "", departmentId: managerDepartmentId, positionId: "" },
    });
    const password = useWatch({ control, name: "password" }) ?? "";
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

    const registerMutation = useMutation({
        mutationFn: registerUser,
        onSuccess: () => {
            toast.success(t("toasts.registerSuccess"));
            queryClient.invalidateQueries({ queryKey: ["users"] });
            navigate("/users");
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

    const role = roles.find((role) => String(role.id) === roleId);
    const roleName = role?.name;
    const showDepartment = !roleName || needsDepartment(roleName);
    const roleOptions = getRoleOptions(roles, currentUser, (name) => t(`roles.${name}`));
    const departmentOptions = getDepartmentOptions(departments, currentUser);
    const positionOptions = getPositionOptions(
        positions,
        role,
        departmentId ? Number(departmentId) : null,
    );
    const positionHint = !roleName
        ? chooseRoleHint
        : positionOptions.length === 0
          ? chooseDepartmentHint
          : undefined;

    function onRoleChange(value: string) {
        const name = roles.find((role) => String(role.id) === value)?.name ?? "";
        setValue("roleId", value, { shouldValidate: true });
        setValue("departmentId", needsDepartment(name) ? managerDepartmentId : "");
        setValue("positionId", "");
    }

    function onDepartmentChange(value: string) {
        setValue("departmentId", value, { shouldValidate: true });
        setValue("positionId", "");
    }

    function onSubmit(values: registerValues) {
        if (roleName && needsDepartment(roleName) && !values.departmentId) {
            setError("departmentId", { message: "validation.required" });
            return;
        }
        registerMutation.mutate({
            name: values.name,
            email: values.email,
            password: values.password,
            roleId: Number(values.roleId),
            departmentId: values.departmentId ? Number(values.departmentId) : undefined,
            positionId: Number(values.positionId),
        });
    }

    return (
        <form
            className="mx-auto flex w-full max-w-md flex-col gap-1"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
        >
            <h2 className="mb-6 text-2xl font-bold">{registerTitle}</h2>
            <InputField
                label={nameLabel}
                id="name"
                type="text"
                {...register("name")}
                error={errors.name?.message && t(errors.name.message)}
            />
            <InputField
                label={emailLabel}
                id="email"
                type="email"
                {...register("email")}
                error={errors.email?.message && t(errors.email.message)}
            />
            <Controller
                control={control}
                name="roleId"
                render={({ field }) => (
                    <SelectField
                        label={roleLabel}
                        id="roleId"
                        value={field.value}
                        onValueChange={onRoleChange}
                        options={roleOptions}
                        placeholder={placeholder}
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
                            label={departmentLabel}
                            id="departmentId"
                            value={field.value}
                            onValueChange={onDepartmentChange}
                            options={departmentOptions}
                            placeholder={placeholder}
                            disabled={isManager}
                            error={errors.departmentId?.message && t(errors.departmentId.message)}
                        />
                    )}
                />
            )}
            <Controller
                control={control}
                name="positionId"
                render={({ field }) => (
                    <SelectField
                        label={positionLabel}
                        id="positionId"
                        value={field.value}
                        onValueChange={field.onChange}
                        options={positionOptions}
                        placeholder={placeholder}
                        hint={positionHint}
                        disabled={positionOptions.length === 0}
                        error={errors.positionId?.message && t(errors.positionId.message)}
                    />
                )}
            />
            <PasswordInputField
                label={newPasswordLabel}
                id="newPassword"
                {...register("password")}
                error={
                    errors.password?.message &&
                    t(errors.password.message, { min: PASSWORD_MIN_LENGTH })
                }
            />
            <PasswordStrengthMeter password={password} />

            <Button type="submit" className="mt-4" disabled={registerMutation.isPending}>
                {submitButtonLabel}
            </Button>
        </form>
    );
}
