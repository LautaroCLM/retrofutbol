import { dayKey, type Period } from "./period";

export type SaleLine = {
  productId: string;
  productName: string;
  quantity: number;
  lineTotal: number;
};
export type SaleOrder = { createdAtMs: number; total: number; items: SaleLine[] };

export type Metrics = {
  revenue: number;
  orders: number;
  averageTicket: number;
  units: number;
  daily: { day: string; revenue: number; orders: number }[];
  top: { productId: string; name: string; units: number; revenue: number }[];
};

export function computeMetrics(
  sales: SaleOrder[],
  period: Pick<Period, "days">,
  topSize = 5,
): Metrics {
  const byDay = new Map(period.days.map((d) => [d, { day: d, revenue: 0, orders: 0 }]));
  const byProduct = new Map<string, Metrics["top"][number]>();
  let revenue = 0;
  let units = 0;

  for (const order of sales) {
    revenue += order.total;
    const bucket = byDay.get(dayKey(order.createdAtMs));
    if (bucket) {
      bucket.revenue += order.total;
      bucket.orders += 1;
    }
    for (const line of order.items) {
      units += line.quantity;
      const row = byProduct.get(line.productId) ?? {
        productId: line.productId,
        name: line.productName,
        units: 0,
        revenue: 0,
      };
      row.units += line.quantity;
      row.revenue += line.lineTotal;
      byProduct.set(line.productId, row);
    }
  }

  return {
    revenue,
    orders: sales.length,
    averageTicket: sales.length ? Math.round(revenue / sales.length) : 0,
    units,
    daily: [...byDay.values()],
    top: [...byProduct.values()]
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
      .slice(0, topSize),
  };
}

/** Variación porcentual contra el período anterior, o null si no hay base para comparar. */
export function variation(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}
