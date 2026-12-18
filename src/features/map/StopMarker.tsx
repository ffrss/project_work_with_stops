import { type LeafletMouseEvent, divIcon } from 'leaflet'
import { memo, useCallback, useMemo } from 'react'
import { Marker, Tooltip } from 'react-leaflet'

import { STOP_COLOR, colorForCost } from '@/domain/costColor'
import type { Stop, TripCost } from '@/domain/types'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { isTripCost, selectMarkerModel } from '@/store/selectors'
import { selectStop } from '@/store/transportSlice'

import { formatMinutes, formatNumber } from './format'
import { escapeHtml } from './helpers'
import { Metric } from './Metric'

interface StopMarkerProps {
  stop: Stop
  offsetX: number
  offsetY: number
}

/** Отображает маркер остановки на карте. */
export const StopMarker = memo(({ stop, offsetX, offsetY }: StopMarkerProps) => {
  const dispatch = useAppDispatch()
  const selectModel = useMemo(() => selectMarkerModel(stop.id), [stop.id])
  const model = useAppSelector(selectModel)
  const trip = isTripCost(model) ? model : null
  const isOrigin = !isTripCost(model) && model.mode === 'origin'
  const unreachable = !isTripCost(model) && model.mode === 'unreachable'

  const fill = isOrigin
    ? STOP_COLOR.selectedFill
    : trip
      ? colorForCost(trip.cost)
      : unreachable
        ? STOP_COLOR.unreachable
        : STOP_COLOR.idle
  const ring = isOrigin ? STOP_COLOR.selectedRing : STOP_COLOR.idleRing
  const size = isOrigin ? 22 : 16

  const label = isOrigin
    ? `${stop.name}, id ${stop.id}, выбранная остановка`
    : `${stop.name}, id ${stop.id}`

  const icon = useMemo(
    () =>
      divIcon({
        className: 'stop-marker',
        iconSize: [size, size],
        iconAnchor: [size / 2 - offsetX, size / 2 - offsetY],
        html: `<span class="stop-marker__dot${isOrigin ? ' stop-marker__dot--origin' : ''}" style="--dot:${fill};--ring:${ring};--size:${size}px"><span class="stop-marker__label">${escapeHtml(label)}</span></span>`,
      }),
    [fill, isOrigin, label, offsetX, offsetY, ring, size],
  )

  const position = useMemo<[number, number]>(
    () => [stop.latitude, stop.longitude],
    [stop.latitude, stop.longitude],
  )

  const onClick = useCallback(
    (event: LeafletMouseEvent) => {
      event.originalEvent.stopPropagation()
      dispatch(selectStop(stop.id))
    },
    [dispatch, stop.id],
  )
  const eventHandlers = useMemo(() => ({ click: onClick }), [onClick])

  return (
    <Marker
      position={position}
      icon={icon}
      keyboard
      zIndexOffset={isOrigin ? 1200 : 0}
      riseOnHover
      eventHandlers={eventHandlers}
    >
      <Tooltip
        className="stop-tooltip"
        direction="auto"
        opacity={1}
        offset={[offsetX, offsetY]}
      >
        <StopTooltip stop={stop} isOrigin={isOrigin} trip={trip} unreachable={unreachable} />
      </Tooltip>
    </Marker>
  )
})

/** Отображает подсказку остановки. */
const StopTooltip = ({
  stop,
  isOrigin,
  trip,
  unreachable,
}: {
  stop: Stop
  isOrigin: boolean
  trip: TripCost | null
  unreachable: boolean
}) => {
  return (
    <div className="stop-tooltip__body">
      <p className="stop-tooltip__name">{stop.name}</p>
      <p className="stop-tooltip__id">id {stop.id}</p>
      {isOrigin && <p className="stop-tooltip__status">Начальная остановка</p>}
      {(trip || unreachable) && (
        <dl className="stop-tooltip__metrics">
          <Metric
            label="Агрегированные затраты"
            value={trip ? formatMinutes(trip.cost) : 'нельзя доехать'}
          />
          <Metric label="Время ожидания" value={trip ? formatMinutes(trip.wait) : '—'} />
          <Metric label="Время в салоне" value={trip ? formatMinutes(trip.inVehicle) : '—'} />
          <Metric label="Число пересадок" value={trip ? formatNumber(trip.transfers) : '—'} />
          <Metric
            label="Штраф за пересадки"
            value={trip ? formatMinutes(trip.transferPenalty) : '—'}
          />
        </dl>
      )}
    </div>
  )
}
