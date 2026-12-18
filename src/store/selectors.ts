import { createSelector } from '@reduxjs/toolkit'

import type { TripCost } from '@/domain/types'

import type { RootState } from './index'

export const selectStops = (state: RootState) => state.transport.stops
export const selectSelectedStopId = (state: RootState) => state.transport.selectedStopId

export const selectSelectedStop = createSelector(
  [selectStops, selectSelectedStopId],
  (stops, selectedStopId) =>
    selectedStopId == null ? null : (stops.find((stop) => stop.id === selectedStopId) ?? null),
)

export const markerModes = {
  idle: { mode: 'idle' },
  origin: { mode: 'origin' },
  unreachable: { mode: 'unreachable' },
} as const

export type MarkerMode = (typeof markerModes)[keyof typeof markerModes]

export type MarkerModel = MarkerMode | TripCost

export const isTripCost = (model: MarkerModel): model is TripCost => !('mode' in model)

export const selectMarkerModel = (stopId: number) => {
  return (state: RootState): MarkerModel => {
    const selectedStopId = state.transport.selectedStopId
    if (selectedStopId == null) return markerModes.idle
    if (selectedStopId === stopId) return markerModes.origin
    return state.transport.costsByOrigin[selectedStopId]?.[stopId] ?? markerModes.unreachable
  }
}
