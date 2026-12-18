import { type LeafletMouseEvent, latLngBounds } from 'leaflet'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, ZoomControl, useMap, useMapEvents } from 'react-leaflet'

import { buildMarkerOffsets } from '@/domain/markerOffset'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectSelectedStopId, selectStops } from '@/store/selectors'
import { clearSelection } from '@/store/transportSlice'

import { KeepTooltipsInside } from './KeepTooltipsInside'
import { MapOverlay } from './MapOverlay'
import { StopMarker } from './StopMarker'

export const TransportMap = () => {
  const stops = useAppSelector(selectStops)
  const selectedStopId = useAppSelector(selectSelectedStopId)
  const [fitted, setFitted] = useState(false)
  const markFitted = useCallback(() => setFitted(true), [])
  const offsets = useMemo(() => buildMarkerOffsets(stops), [stops])

  const orderedStops = useMemo(() => {
    if (selectedStopId == null) return stops
    const origin = stops.find((stop) => stop.id === selectedStopId)
    if (!origin) return stops
    return [...stops.filter((stop) => stop.id !== selectedStopId), origin]
  }, [selectedStopId, stops])

  return (
    <div className={fitted ? 'map-shell' : 'map-shell map-shell--fitting'}>
      <MapContainer
        className="map-canvas"
        center={[55.77, 37.61]}
        zoom={13}
        minZoom={11}
        maxZoom={18}
        zoomSnap={0.25}
        zoomDelta={0.5}
        scrollWheelZoom
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          subdomains="abc"
          maxZoom={19}
        />
        <ZoomControl position="topright" />
        <FitToStops onFitted={markFitted} />
        <KeepTooltipsInside />
        <ClearSelectionOnMapClick />
        {orderedStops.map((stop) => {
          const offset = offsets.get(stop.id) ?? { x: 0, y: 0 }
          return (
            <StopMarker
              key={stop.id}
              stop={stop}
              offsetX={offset.x}
              offsetY={offset.y}
            />
          )
        })}
      </MapContainer>
      <MapOverlay />
    </div>
  )
}

const FitToStops = ({ onFitted }: { onFitted: () => void }) => {
  const map = useMap()
  const stops = useAppSelector(selectStops)
  const didFit = useRef(false)

  useEffect(() => {
    if (stops.length === 0 || didFit.current) return

    let cancelled = false
    let frameId = 0
    let frames = 0
    const fit = () => {
      if (cancelled || didFit.current) return
      const width = map.getSize().x
      const height = map.getSize().y
      if ((width === 0 || height === 0) && frames < 30) {
        frames += 1
        map.invalidateSize()
        frameId = requestAnimationFrame(fit)
        return
      }

      if (width > 0 && height > 0) {
        const sidePanels = width >= 680
        map.fitBounds(
          latLngBounds(stops.map((stop) => [stop.latitude, stop.longitude])),
          {
            paddingTopLeft: sidePanels ? [420, 24] : [16, Math.min(230, height * 0.4)],
            paddingBottomRight: sidePanels ? [28, 168] : [16, 120],
            animate: false,
          },
        )
      }
      didFit.current = true
      onFitted()
    }

    map.whenReady(fit)
    return () => {
      cancelled = true
      cancelAnimationFrame(frameId)
    }
  }, [map, onFitted, stops])

  return null
}

const ClearSelectionOnMapClick = () => {
  const dispatch = useAppDispatch()

  useMapEvents({
    click(event: LeafletMouseEvent) {
      const target = event.originalEvent.target
      if (
        target instanceof Element &&
        target.closest('.leaflet-control, .stop-marker, .leaflet-tooltip')
      ) {
        return
      }
      dispatch(clearSelection())
    },
  })

  return null
}
