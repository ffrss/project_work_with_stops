import type { CostsByOrigin, Stop, TripCost } from '@/domain/types'
import costsCsv from '@root/public/costs.csv?raw'
import sitesCsv from '@root/public/sites.csv?raw'

import { parseCsv } from './parseCsv'

const SITE_HEADER = ['site_id', 'site_name', 'longitude', 'latitude'] as const
const COST_HEADER = ['site_id_from', 'site_id_to', 'iwait', 'inveht', 'xpen', 'xnum', 'cost'] as const

export interface TransportData {
  stops: Stop[]
  costsByOrigin: CostsByOrigin
}

export const loadTransportData = (): TransportData => {
  const stops = parseStops(parseCsv(sitesCsv))
  const costsByOrigin = parseCosts(parseCsv(costsCsv), new Set(stops.map((stop) => stop.id)))
  return { stops, costsByOrigin }
}

const parseStops = (rows: string[][]): Stop[] => {
  const [header, ...body] = rows
  assertHeader(header, SITE_HEADER, 'sites.csv')

  const stops: Stop[] = []
  const seen = new Set<number>()

  body.forEach((row, index) => {
    const line = index + 2
    assertWidth(row, SITE_HEADER.length, 'sites.csv', line)
    const id = requireInteger(row[0], 'sites.csv', line, 'site_id')
    const name = row[1].trim()
    if (!name) throw new Error(`sites.csv: строка ${line}: пустое название`)
    if (seen.has(id)) throw new Error(`sites.csv: повторяющийся site_id ${id}`)
    seen.add(id)

    stops.push({
      id,
      name,
      longitude: requireRange(row[2], 'sites.csv', line, 'longitude', -180, 180),
      latitude: requireRange(row[3], 'sites.csv', line, 'latitude', -90, 90),
    })
  })

  return stops
}

const parseCosts = (rows: string[][], stopIds: Set<number>): CostsByOrigin => {
  const [header, ...body] = rows
  assertHeader(header, COST_HEADER, 'costs.csv')

  const costsByOrigin: CostsByOrigin = {}

  body.forEach((row, index) => {
    const line = index + 2
    assertWidth(row, COST_HEADER.length, 'costs.csv', line)
    const fromId = requireInteger(row[0], 'costs.csv', line, 'site_id_from')
    const toId = requireInteger(row[1], 'costs.csv', line, 'site_id_to')

    if (!stopIds.has(fromId) || !stopIds.has(toId)) {
      throw new Error(`costs.csv: строка ${line}: неизвестная остановка ${fromId} → ${toId}`)
    }

    const trip: TripCost = {
      wait: requireNumber(row[2], 'costs.csv', line, 'iwait'),
      inVehicle: requireNumber(row[3], 'costs.csv', line, 'inveht'),
      transferPenalty: requireNumber(row[4], 'costs.csv', line, 'xpen'),
      transfers: requireNumber(row[5], 'costs.csv', line, 'xnum'),
      cost: requireNumber(row[6], 'costs.csv', line, 'cost'),
    }

    const fromBucket = costsByOrigin[fromId] ?? (costsByOrigin[fromId] = {})
    if (fromBucket[toId]) {
      throw new Error(`costs.csv: повторяющаяся пара ${fromId} → ${toId}`)
    }
    fromBucket[toId] = trip
  })

  return costsByOrigin
}

const assertHeader: (
  actual: string[] | undefined,
  expected: readonly string[],
  file: string,
) => asserts actual is string[] = (actual, expected, file) => {
  if (!actual || actual.length !== expected.length || actual.some((cell, index) => cell !== expected[index])) {
    throw new Error(`${file}: ожидался заголовок ${expected.join(';')}`)
  }
}

const assertWidth = (row: string[], width: number, file: string, line: number) => {
  if (row.length !== width) {
    throw new Error(`${file}: строка ${line}: ожидалось ${width} колонок, получено ${row.length}`)
  }
}

const requireNumber = (value: string, file: string, line: number, column: string): number => {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    throw new Error(`${file}: строка ${line}, поле ${column}: не число (${value})`)
  }
  return parsed
}

const requireRange = (
  value: string,
  file: string,
  line: number,
  column: string,
  min: number,
  max: number,
): number => {
  const parsed = requireNumber(value, file, line, column)
  if (parsed < min || parsed > max) {
    throw new Error(`${file}: строка ${line}, поле ${column}: ${parsed} вне диапазона ${min}…${max}`)
  }
  return parsed
}

const requireInteger = (value: string, file: string, line: number, column: string): number => {
  const parsed = requireNumber(value, file, line, column)
  if (!Number.isInteger(parsed)) {
    throw new Error(`${file}: строка ${line}, поле ${column}: ожидалось целое (${value})`)
  }
  return parsed
}
