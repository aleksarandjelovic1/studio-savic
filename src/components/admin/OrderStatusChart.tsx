'use client';

import {
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
} from 'recharts';
import type { OrderStatus, OrderStatusPoint } from '@/lib/data/orders';

interface OrderStatusChartProps {
    data: OrderStatusPoint[];
}

const STATUS_COLORS: Record<OrderStatus, string> = {
    completed: 'var(--color-success)',
    paid: 'var(--color-star)',
    processing: 'var(--color-brand-light)',
    pending: 'var(--color-border)',
    cancelled: 'var(--color-danger)',
};

export function OrderStatusChart({ data }: OrderStatusChartProps) {
    return (
        <div className="rounded-[4px] border border-border/15 bg-surface p-5">
            <div className="mb-4">
                <h2 className="font-display text-lg font-medium text-foreground">
                    Statusi porudžbina
                </h2>
                <p className="text-xs text-foreground/65">
                    Raspodela svih kreiranih porudžbina po statusu
                </p>
            </div>

            {data.length === 0 ? (
                <div className="flex h-72 items-center justify-center text-sm text-foreground/60">
                    Nema porudžbina u izabranom periodu.
                </div>
            ) : (
                <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="count"
                                nameKey="label"
                                cx="50%"
                                cy="46%"
                                innerRadius={52}
                                outerRadius={82}
                                paddingAngle={3}
                            >
                                {data.map((entry) => (
                                    <Cell
                                        key={entry.status}
                                        fill={STATUS_COLORS[entry.status]}
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'var(--color-surface-2)',
                                    borderColor: 'var(--color-border)',
                                    borderRadius: '4px',
                                    color: 'var(--color-foreground)',
                                    fontSize: '12px',
                                }}
                                formatter={(value: unknown) => [
                                    `${Number(value ?? 0)} porudžbina`,
                                    'Broj',
                                ]}
                            />
                            <Legend
                                wrapperStyle={{
                                    fontSize: '12px',
                                    color: 'var(--color-foreground)',
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}