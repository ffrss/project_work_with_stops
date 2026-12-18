/**
 * Цвет конечной остановки по агрегированным затратам (cost), минуты.
 * Совпадающие границы относятся к более дешёвому интервалу:
 * 5 — зелёный, 15 — жёлтый, 30 — красный.
 * Нет ребра в costs.csv — доехать нельзя.
 */
export const STOP_COLOR = {
  idle: '#2563eb',
  idleRing: '#ffffff',
  selectedFill: '#ffffff',
  selectedRing: '#0369a1',
  green: '#16a34a',
  yellow: '#eab308',
  red: '#dc2626',
  purple: '#4c1d95',
  unreachable: '#111111',
} as const

/** Закрытые интервалы. Граница входит в более дешёвый цвет: 5, 15 и 30. */
const COST_BANDS = [
  { max: 5, color: STOP_COLOR.green, label: '5 минут и менее' },
  { max: 15, color: STOP_COLOR.yellow, label: '5–15 минут' },
  { max: 30, color: STOP_COLOR.red, label: '15–30 минут' },
] as const

const ABOVE_BAND = {
  color: STOP_COLOR.purple,
  label: 'больше 30 минут',
} as const

const UNREACHABLE_SWATCH = {
  color: STOP_COLOR.unreachable,
  label: 'нельзя доехать',
} as const

export const COST_LEGEND = [...COST_BANDS, ABOVE_BAND, UNREACHABLE_SWATCH]

export const colorForCost = (cost: number | null): string => {
  if (cost == null || !Number.isFinite(cost)) return STOP_COLOR.unreachable
  const band = COST_BANDS.find((item) => cost <= item.max)
  return band?.color ?? ABOVE_BAND.color
}
