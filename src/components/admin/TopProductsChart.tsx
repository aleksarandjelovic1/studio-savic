'use client';

import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import type { TopProductPoint } from '@/lib/data/orders';

interface TopProductsChartProps {
    data: TopProductPoint[];
}

function formatRsd(value: number): string {
    return `${new Intl.NumberFormat('sr-RS').format(Math.round(value))} RSD`;
}

export function TopProductsChart({ data }: TopProductsChartProps) {
    const chartData = data.map((item) => ({
        ...item,
        shortName:
            item.name.length > 22 ? `${item.name.slice(0, 20)}…` : item.name,
    }));

    return (
        <div className="rounded-[4px] border border-border/15 bg-surface p-5">
            <div className="mb-4">
                <h2 className="font-display text-lg font-medium text-foreground">
                    Najprodavaniji preparati
                </h2>
                <p className="text-xs text-foreground/65">
                    Ukupan prihod po proizvodu (RSD) u izabranom periodu
                </p>
            </div>

            {chartData.length === 0 ? (
                <div className="flex h-72 items-center justify-center text-sm text-foreground/60">
                    Nema podataka o prodaji za izabrani period.
                </div>
            ) : (
                <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            layout="vertical"
                            margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                        >
                            <CartesianGrid
                                stroke="var(--color-border)"
                                strokeOpacity={0.12}
                                horizontal={false}
                            />
                            <XAxis
                                type="number"
                                stroke="var(--color-foreground)"
                                strokeOpacity={0.55}
                                fontSize={11}
                                tickLine={false}
                                tickFormatter={(v: number) =>
                                    v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
                                }
                            />
                            <YAxis
                                type="category"
                                dataKey="shortName"
                                stroke="var(--color-foreground)"
                                strokeOpacity={0.8}
                                fontSize={11}
                                tickLine={false}
                                width={135}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'var(--color-surface-2)',
                                    borderColor: 'var(--color-border)',
                                    borderRadius: '4px',
                                    color: 'var(--color-foreground)',
                                    fontSize: '12px',
                                }}
                                formatter={(value: unknown, _name, item) => {
                                    const qty = item?.payload?.quantity ?? 0;
                                    return [
                                        `${formatRsd(Number(value ?? 0))} (${qty} kom.)`,
                                        'Prihod',
                                    ];
                                }}
                            />
                            <Bar
                                dataKey="revenue"
                                fill="var(--color-star)"
                                radius={[0, 4, 4, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}