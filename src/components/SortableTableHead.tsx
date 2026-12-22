import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { TableHead } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type SortableTableHeadProps = {
    label: string;
    direction: "asc" | "desc" | null;
    onSort: () => void;
    className?: string;
};

export function SortableTableHead({ label, direction, onSort, className }: SortableTableHeadProps) {
    const Icon = direction === "asc" ? ArrowUp : direction === "desc" ? ArrowDown : ChevronsUpDown;
    return (
        <TableHead
            className={className}
            aria-sort={
                direction === "asc" ? "ascending" : direction === "desc" ? "descending" : "none"
            }
        >
            <button
                type="button"
                onClick={onSort}
                className="flex items-center gap-1 rounded-sm font-[inherit] hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
            >
                {label}
                <Icon className={cn("size-3.5", !direction && "opacity-40")} />
            </button>
        </TableHead>
    );
}
