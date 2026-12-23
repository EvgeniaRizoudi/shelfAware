import type { ReactNode } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ClearButton } from "@/components/ClearButton";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

export type SelectOption = { value: string; label: string; icon?: ReactNode };
export type SelectOptionGroup = { label: string; options: SelectOption[] };

type SelectFieldProps = {
    label: string;
    id: string;
    value?: string;
    onValueChange: (value: string) => void;
    options?: SelectOption[];
    groups?: SelectOptionGroup[];
    placeholder?: string;
    // filters only: adds an option that means no filter
    allLabel?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    hideLabel?: boolean;
    clearable?: boolean;
    className?: string;
};

function renderOption(option: SelectOption) {
    return (
        <SelectItem key={option.value} value={option.value}>
            {option.label}
        </SelectItem>
    );
}

// the list cannot hold an empty value, so "all" stands for it
const ALL = "all";

export function SelectField({
    label,
    id,
    value,
    onValueChange,
    options,
    groups,
    placeholder,
    allLabel,
    hint,
    error,
    disabled,
    hideLabel,
    clearable = true,
    className,
}: SelectFieldProps) {
    const allOptions = [...(options ?? []), ...(groups?.flatMap((group) => group.options) ?? [])];
    const onlyValue = !allLabel && allOptions.length === 1 ? allOptions[0].value : undefined;

    useEffect(() => {
        if (onlyValue && !disabled && value !== onlyValue) onValueChange(onlyValue);
    }, [onlyValue, disabled, value, onValueChange]);

    return (
        <Field data-invalid={!!error}>
            <FieldLabel htmlFor={id} className={cn(hideLabel && "sr-only")}>
                {label}
            </FieldLabel>
            <div className="relative">
                <Select
                    value={allLabel ? value || ALL : value}
                    onValueChange={(next) => onValueChange(allLabel && next === ALL ? "" : next)}
                    disabled={disabled}
                >
                    <SelectTrigger
                        id={id}
                        className={cn("w-full", className)}
                        aria-invalid={!!error}
                    >
                        <SelectValue placeholder={placeholder} />
                    </SelectTrigger>
                    <SelectContent
                        position="popper"
                        className="w-(--radix-select-trigger-width) rounded-lg border border-white/50 data-[side=bottom]:translate-y-0 data-[side=top]:translate-y-0 bg-transparent bg-linear-to-br from-white/60 to-white/30 shadow-[0_8px_32px_rgba(31,38,135,0.15)] ring-1 ring-white/30 backdrop-blur-2xl backdrop-saturate-150 ring-inset dark:border-white/10 dark:from-white/10 dark:to-white/0"
                    >
                        {allLabel && renderOption({ value: ALL, label: allLabel })}
                        {options?.map(renderOption)}
                        {groups?.map((group) => (
                            <SelectGroup key={group.label}>
                                <SelectLabel>{group.label}</SelectLabel>
                                {group.options.map(renderOption)}
                            </SelectGroup>
                        ))}
                    </SelectContent>
                </Select>
                {clearable && value && !disabled && !onlyValue && (
                    <ClearButton onClear={() => onValueChange("")} />
                )}
            </div>
            {(!hideLabel || error || hint) && (
                <FieldDescription
                    className={cn("min-h-4 text-xs leading-4", error && "text-destructive")}
                >
                    {error || hint}
                </FieldDescription>
            )}
        </Field>
    );
}
