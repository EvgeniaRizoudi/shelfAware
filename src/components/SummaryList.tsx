export type SummaryGroup = {
    key: string;
    title: string;
    rows: { key: string; name: string; amount: string }[];
};

export function SummaryList({ groups }: { groups: SummaryGroup[] }) {
    return (
        <div className="flex flex-col gap-3 overflow-y-auto">
            {groups.map((group) => (
                <section key={group.key}>
                    <h3 className="text-sm font-bold text-muted-foreground">{group.title}</h3>
                    <ul>
                        {group.rows.map((row) => (
                            <li
                                key={row.key}
                                className="flex justify-between gap-3 border-b border-dashed py-2"
                            >
                                <span>{row.name}</span>
                                <span className="font-semibold whitespace-nowrap tabular-nums">
                                    {row.amount}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}
