export interface Stop {
  id: number
  name: string
  longitude: number
  latitude: number
}

export interface TripCost {
  wait: number
  inVehicle: number
  transferPenalty: number
  transfers: number
  cost: number
}

export type CostsByOrigin = Record<number, Record<number, TripCost>>
