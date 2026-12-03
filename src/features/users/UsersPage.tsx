import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function UsersPage() {
    const { t } = useTranslation();
    return (
        <div className="flex items-center justify-between gap-4">
            <h1>{t("users.title")}</h1>
            <Button asChild>
                <NavLink to="/users/register">
                    <Plus />
                    {t("users.add")}
                </NavLink>
            </Button>
        </div>
    );
}
