import type { Stop } from './types'

export interface PixelOffset {
  x: number
  y: number
}

const COINCIDENT_SPREAD_PX = 12

/**
 * Несколько остановок в данных стоят в одной точке (Ул. Юлиуса Фучика и Ул. Гашека).
 * Сдвигаем только отрисовку, координаты на карте не меняются.
 */
export const buildMarkerOffsets = (stops: readonly Stop[]): Map<number, PixelOffset> => {
  const groups = new Map<string, Stop[]>()

  for (const stop of stops) {
    const key = `${stop.latitude.toFixed(6)}:${stop.longitude.toFixed(6)}`
    const group = groups.get(key)
    if (group) group.push(stop)
    else groups.set(key, [stop])
  }

  const offsets = new Map<number, PixelOffset>()

  for (const group of groups.values()) {
    if (group.length === 1) {
      offsets.set(group[0].id, { x: 0, y: 0 })
      continue
    }

    group.forEach((stop, index) => {
      const angle = (2 * Math.PI * index) / group.length
      offsets.set(stop.id, {
        x: Math.cos(angle) * COINCIDENT_SPREAD_PX,
        y: Math.sin(angle) * COINCIDENT_SPREAD_PX,
      })
    })
  }

  return offsets
}
