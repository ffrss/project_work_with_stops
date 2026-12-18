import { type PayloadAction, createSlice } from '@reduxjs/toolkit'

import { loadTransportData } from '@/data/loadTransportData'
import type { CostsByOrigin, Stop } from '@/domain/types'

export interface TransportState {
  stops: Stop[]
  costsByOrigin: CostsByOrigin
  selectedStopId: number | null
  loadFailed: boolean
}

const createInitialState = (): TransportState => {
  try {
    const data = loadTransportData()
    return {
      stops: data.stops,
      costsByOrigin: data.costsByOrigin,
      selectedStopId: null,
      loadFailed: false,
    }
  } catch {
    return {
      stops: [],
      costsByOrigin: {},
      selectedStopId: null,
      loadFailed: true,
    }
  }
}

const initialState = createInitialState()
const knownStopIds = new Set(initialState.stops.map((stop) => stop.id))

const transportSlice = createSlice({
  name: 'transport',
  initialState,
  reducers: {
    selectStop(state, action: PayloadAction<number>) {
      if (state.selectedStopId === action.payload || !knownStopIds.has(action.payload)) return
      state.selectedStopId = action.payload
    },
    clearSelection(state) {
      state.selectedStopId = null
    },
  },
})

export const { selectStop, clearSelection } = transportSlice.actions
export const transportReducer = transportSlice.reducer
