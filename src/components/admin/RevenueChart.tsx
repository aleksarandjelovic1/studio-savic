'use client';

import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import type { RevenuePoint } from '@/lib/data/orders';

interface RevenueChartProps {
    data: RevenuePoint[];
    days: number;
}

function formatRsd(value: number): string {
    return `${new Intl.NumberFormat('sr-RS').format(Math.round(value))} RSD`;
}

export function RevenueChart({ data, days }: RevenueChartProps) {
    return (
        <div className="rounded-[4px] border border-border/15 bg-surface p-5">
            <div className="mb-4">
                <h2 className="font-display text-lg font-medium text-foreground">
                    Kretanje prihoda ({days} dana)
                </h2>
                <p className="text-xs text-foreground/65">
                    Dnevni promet u RSD za sve neotkazane porudžbine
                </p>
            </div>

            <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={data}
                        margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                    >
                        <defs>
                            <linearGradient id="savicRevenueFill" x1="0" y1="0" x2="0" y2="1">
                                <stop
                                    offset="5%"
                                    stopColor="var(--color-brand)"
                                    stopOpacity={0.55}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--color-brand)"
                                    stopOpacity={0.05}
                                />
                            </linearGradient>
                        </defs>
                        <CartesianGrid
                            stroke="var(--color-border)"
                            strokeOpacity={0.12}
                            vertical={false}
                        />
                        <XAxis
                            dataKey="label"
                            stroke="var(--color-foreground)"
                            strokeOpacity={0.55}
                            fontSize={11}
                            tickLine={false}
                            minTickGap={24}
                        />
                        <YAxis
                            stroke="var(--color-foreground)"
                            strokeOpacity={0.55}
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            width={64}
                            tickFormatter={(v: number) =>
                                v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
                            }
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'var(--color-surface-2)',
                                borderColor: 'var(--color-border)',
                                borderRadius: '4px',
                                color: 'var(--color-foreground)',
                                fontSize: '12px',
                            }}
                            formatter={(value: unknown) => [
                                formatRsd(Number(value ?? 0)),
                                'Prihod',
                            ]}
                            labelFormatter={(label) => `Datum: ${String(label)}`}
                        />
                        <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke="var(--color-brand-light)"
                            strokeWidth={2}
                            fill="url(#savicRevenueFill)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}