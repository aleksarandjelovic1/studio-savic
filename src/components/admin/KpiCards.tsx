interface KpiCardsProps {
    totalRevenue: number;
    validOrdersCount: number;
    averageOrderValue: number;
    recommendationRevenue: number;
    recommendationSharePercent: number;
    days: number;
}

function formatRsd(value: number): string {
    return `${new Intl.NumberFormat('sr-RS').format(Math.round(value))} RSD`;
}

export function KpiCards({
    totalRevenue,
    validOrdersCount,
    averageOrderValue,
    recommendationRevenue,
    recommendationSharePercent,
    days,
}: KpiCardsProps) {
    const cards = [
        {
            title: 'Ukupan prihod',
            value: formatRsd(totalRevenue),
            subtitle: `Bez otkazanih · poslednjih ${days} dana`,
        },
        {
            title: 'Aktivne porudžbine',
            value: String(validOrdersCount),
            subtitle: `Uspešno evidentirane porudžbine`,
        },
        {
            title: 'Prosečna porudžbina (AOV)',
            value: formatRsd(averageOrderValue),
            subtitle: 'Prosečna vrednost po porudžbini',
        },
        {
            title: 'Prihod od preporuka',
            value: formatRsd(recommendationRevenue),
            subtitle: `${recommendationSharePercent}% prihoda (Upsell + Cross-sell)`,
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
                <div
                    key={card.title}
                    className="rounded-[4px] border border-border/15 bg-surface p-5"
                >
                    <p className="text-xs font-medium uppercase tracking-wider text-foreground/60">
                        {card.title}
                    </p>
                    <p className="mt-2 font-display text-2xl font-medium text-foreground sm:text-3xl">
                        {card.value}
                    </p>
                    <p className="mt-1.5 text-xs text-foreground/65">{card.subtitle}</p>
                </div>
            ))}
        </div>
    );
}