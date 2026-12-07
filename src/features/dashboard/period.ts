/** Períodos del dashboard. Argentina no usa horario de verano: la zona es UTC−3 todo el año. */
const DAY = 86_400_000;
const OFFSET = 3 * 3_600_000;

export const PERIOD_KEYS = ["hoy", "7d", "30d", "mes", "rango"] as const;
export type PeriodKey = (typeof PERIOD_KEYS)[number];

export type Period = {
  key: PeriodKey;
  label: string;
  /** Inicio inclusivo y fin exclusivo, en ms UTC. */
  startMs: number;
  endMs: number;
  /** Período anterior de igual duración, para calcular la variación. */
  prevStartMs: number;
  prevEndMs: number;
  /** Cada día del período como «YYYY-MM-DD» (hora argentina). */
  days: string[];
};

const MAX_RANGE_DAYS = 366;

export const startOfDay = (ms: number) => Math.floor((ms - OFFSET) / DAY) * DAY + OFFSET;
export const dayKey = (ms: number) => new Date(ms - OFFSET).toISOString().slice(0, 10);

function parseDay(value: string | undefined): number | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return Number.isNaN(ms) || dayKey(ms + OFFSET) !== value ? null : ms + OFFSET;
}

function build(key: PeriodKey, label: string, startMs: number, endMs: number): Period {
  const length = endMs - startMs;
  const days: string[] = [];
  for (let t = startMs; t < endMs; t += DAY) days.push(dayKey(t));
  return { key, label, startMs, endMs, prevStartMs: startMs - length, prevEndMs: startMs, days };
}

type Params = { periodo?: string; desde?: string; hasta?: string };

export function resolvePeriod(params: Params, now: number): Period {
  const today = startOfDay(now);
  const tomorrow = today + DAY;
  switch (params.periodo) {
    case "hoy":
      return build("hoy", "Hoy", today, tomorrow);
    case "30d":
      return build("30d", "Últimos 30 días", tomorrow - 30 * DAY, tomorrow);
    case "mes": {
      const first = parseDay(`${dayKey(now).slice(0, 7)}-01`)!;
      return build("mes", "Este mes", first, tomorrow);
    }
    case "rango": {
      const from = parseDay(params.desde);
      const to = parseDay(params.hasta);
      if (from !== null && to !== null && to >= from && (to - from) / DAY < MAX_RANGE_DAYS) {
        return build("rango", "Rango elegido", from, to + DAY);
      }
      break;
    }
  }
  return build("7d", "Últimos 7 días", tomorrow - 7 * DAY, tomorrow);
}

/** Igual que `resolvePeriod` pero con la hora actual (lo llaman las páginas del panel). */
export const resolveCurrentPeriod = (params: Params) => resolvePeriod(params, Date.now());
