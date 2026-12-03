import { Button } from "./ui/button";
import { CircleUserRound } from "lucide-react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useCurrentUser } from "@/features/auth/useCurrentUser";
import { shortName } from "@/lib/shortName";

export function UserAccountButton() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { data: currentUser } = useCurrentUser();
    const buttonLabel = currentUser?.name ? shortName(currentUser.name) : t("account.defaultName");

    return (
        <>
            <Button type="button" onClick={() => navigate("/account")}>
                <CircleUserRound />
                {buttonLabel}
            </Button>
        </>
    );
}
