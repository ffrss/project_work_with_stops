import { configureStore } from '@reduxjs/toolkit'

import { transportReducer } from './transportSlice'

const hasTransport = (state: unknown): state is { transport: { costsByOrigin: object } } => {
  if (!state || typeof state !== 'object' || !('transport' in state)) return false
  const transport = state.transport
  return Boolean(transport && typeof transport === 'object' && 'costsByOrigin' in transport)
}

/** Конфигурирует Redux store. */
export const store = configureStore({
  reducer: {
    transport: transportReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: { ignoredPaths: ['transport.costsByOrigin'] },
      serializableCheck: { ignoredPaths: ['transport.costsByOrigin'] },
    }),
  devTools: {
    stateSanitizer: (state) => {
      if (!hasTransport(state)) return state
      const originCount = Object.keys(state.transport.costsByOrigin).length
      return {
        ...state,
        transport: {
          ...state.transport,
          costsByOrigin: `[${originCount} origins]`,
        },
      }
    },
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
