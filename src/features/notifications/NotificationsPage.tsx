import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Flag } from "lucide-react";
import { localizedName } from "@/features/storage-areas/localizedName";
import { fetchRunningLowNotifications } from "@/features/running-low/runningLowApi";
import { daysFromToday, formatDate } from "@/lib/dates";

export function NotificationsPage() {
    const { t, i18n } = useTranslation();
    const { data: notifications, isPending } = useQuery({
        queryKey: ["running-low", "notifications"],
        queryFn: fetchRunningLowNotifications,
        refetchOnMount: "always",
    });

    function when(createdAt: string) {
        const date = new Date(createdAt);
        const day = daysFromToday(0, date);
        const time = date.toLocaleTimeString(i18n.language, {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
        });
        return `${day === daysFromToday(0) ? t("notifications.today") : formatDate(day, i18n.language)} ${time}`;
    }

    return (
        <div className="flex max-w-2xl flex-col gap-4">
            <h1>{t("notifications.title")}</h1>
            {!isPending && !notifications?.length && (
                <p className="text-sm text-muted-foreground">{t("notifications.empty")}</p>
            )}
            <ul className="flex flex-col gap-3">
                {notifications?.map((notification) => (
                    <li
                        key={notification.code}
                        className="flex items-start gap-3 rounded-lg border bg-card p-4 shadow-sm"
                    >
                        <Flag className="mt-0.5 size-5 shrink-0" />
                        <div>
                            <p className="font-semibold">
                                {t("notifications.runningLow", {
                                    name: localizedName(notification, i18n.language),
                                })}
                            </p>
                            <p className="text-sm">
                                {t("notifications.inStorage", {
                                    amount: notification.storageQuantity.toLocaleString(
                                        i18n.language,
                                    ),
                                    pack: `${localizedName(notification.purchaseUnit, i18n.language)} ${notification.packageQuantity.toLocaleString(i18n.language)} ${notification.unit}`,
                                })}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {[notification.userName, when(notification.createdAt)]
                                    .filter(Boolean)
                                    .join(" · ")}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
