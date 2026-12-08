export const statusColors: Record<string, string> = {
    new: "bg-info text-info-foreground",
    read: "bg-secondary text-secondary-foreground",
    handling: "bg-(--area-dry) text-card",
    sent_to_supplier: "bg-blue text-info",
    received: "bg-success-foreground text-success",
    stored: "bg-success text-success-foreground",
    delivered: "bg-success text-success-foreground",
    cancelled: "bg-error text-error-foreground",
};
