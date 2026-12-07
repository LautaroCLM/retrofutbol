import { formatPrice } from "@/lib/format";

import type { Metrics } from "../metrics";

const W = 640;
const H = 220;
const PAD = { top: 12, right: 8, bottom: 26, left: 8 };

const shortDay = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Redondea hacia arriba a 1, 2, 2,5 o 5 × 10ⁿ para que el eje no termine en un número raro. */
function niceMax(value: number) {
  if (value <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= value)!;
  return step * pow;
}

/** Ventas por día: barras finas de un solo color, con la versión en tabla para lectores de pantalla. */
export function SalesChart({ daily }: { daily: Metrics["daily"] }) {
  const max = niceMax(Math.max(...daily.map((d) => d.revenue), 0));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const slot = innerW / daily.length;
  const barW = Math.max(2, Math.min(28, slot * 0.7));
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const hasSales = daily.some((d) => d.revenue > 0);

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Ventas por día del período"
        className="h-auto w-full"
      >
        <line x1={PAD.left} x2={W - PAD.right} y1={y(max)} y2={y(max)} className="stroke-border" />
        <text x={PAD.left} y={y(max) - 3} className="fill-muted text-[10px]">
          {formatPrice(max)}
        </text>
        {daily.map((d, i) => {
          const x = PAD.left + slot * i + (slot - barW) / 2;
          const h = Math.max(d.revenue > 0 ? 2 : 0, (d.revenue / max) * innerH);
          return (
            <g key={d.day}>
              <rect
                x={x}
                y={PAD.top + innerH - h}
                width={barW}
                height={h}
                rx={2}
                className="fill-action"
              />
              <rect
                x={PAD.left + slot * i}
                y={PAD.top}
                width={slot}
                height={innerH}
                fill="transparent"
              >
                <title>{`${shortDay(d.day)}: ${formatPrice(d.revenue)} (${d.orders} ${d.orders === 1 ? "pedido" : "pedidos"})`}</title>
              </rect>
            </g>
          );
        })}
        <line
          x1={PAD.left}
          x2={W - PAD.right}
          y1={PAD.top + innerH}
          y2={PAD.top + innerH}
          className="stroke-ink"
        />
        <text x={PAD.left} y={H - 8} className="fill-muted text-[10px]">
          {shortDay(daily[0]!.day)}
        </text>
        <text x={W - PAD.right} y={H - 8} textAnchor="end" className="fill-muted text-[10px]">
          {shortDay(daily.at(-1)!.day)}
        </text>
      </svg>
      {hasSales ? null : (
        <figcaption className="text-muted">Todavía no hay ventas en este período.</figcaption>
      )}
      <details className="mt-2">
        <summary className="cursor-pointer font-semibold">Ver como tabla</summary>
        <table className="num-tab mt-2 w-full text-left">
          <thead>
            <tr className="text-admin-small text-muted">
              <th className="py-1 font-semibold">Día</th>
              <th className="py-1 font-semibold">Pedidos</th>
              <th className="py-1 text-right font-semibold">Facturación</th>
            </tr>
          </thead>
          <tbody>
            {daily.map((d) => (
              <tr key={d.day} className="border-t border-border">
                <td className="py-1">{shortDay(d.day)}</td>
                <td className="py-1">{d.orders}</td>
                <td className="py-1 text-right">{formatPrice(d.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
