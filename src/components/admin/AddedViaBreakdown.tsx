import type { AddedViaBreakdownItem } from '@/lib/data/orders';

interface AddedViaBreakdownProps {
    items: AddedViaBreakdownItem[];
}

function formatRsd(value: number): string {
    return `${new Intl.NumberFormat('sr-RS').format(Math.round(value))} RSD`;
}

export function AddedViaBreakdown({ items }: AddedViaBreakdownProps) {
    return (
        <div className="rounded-[4px] border border-border/15 bg-surface p-5">
            <div className="mb-4">
                <h2 className="font-display text-lg font-medium text-foreground">
                    Konverzija preporuka (izvor dodavanja u korpu)
                </h2>
                <p className="text-xs text-foreground/65">
                    Udeo prihoda i prodatih stavki prema polju <code className="text-foreground/90">added_via</code>
                </p>
            </div>

            <div className="space-y-4">
                {items.map((item) => (
                    <div
                        key={item.source}
                        className="rounded-[4px] border border-border/15 bg-background p-4"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="text-sm font-medium text-foreground">
                                    {item.label}
                                </p>
                                <p className="text-xs text-foreground/60">
                                    {item.itemsCount} stavki · {item.quantityTotal} kom.
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-semibold text-foreground">
                                    {formatRsd(item.revenue)}
                                </p>
                                <p className="text-xs text-star">{item.sharePercent}% udela</p>
                            </div>
                        </div>

                        <div className="mt-3 h-2 w-full overflow-hidden rounded-[4px] bg-surface-2">
                            <div
                                className="h-full rounded-[4px] bg-brand transition-all"
                                style={{ width: `${Math.min(100, item.sharePercent)}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}