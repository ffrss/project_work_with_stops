import type { TooltipEvent } from 'leaflet'
import { useEffect } from 'react'
import { useMap } from 'react-leaflet'

const PAD = 12

/** На сколько сдвинуть отрезок [start, end], чтобы он попал в [min, max]. */
const nudge = (start: number, end: number, min: number, max: number) => {
  if (start < min) return min - start
  if (end > max) return max - end
  return 0
}

/** Выравнивает подсказку остановки, чтобы она не залезала на панели и край карты. */
const alignTooltip = (element: HTMLElement, mapRect: DOMRect) => {
  element.style.marginLeft = '0px'
  element.style.marginTop = '0px'

  const rect = element.getBoundingClientRect()
  let left = mapRect.left + PAD
  let right = mapRect.right - PAD

  for (const panel of document.querySelectorAll<HTMLElement>('.panel')) {
    const box = panel.getBoundingClientRect()
    if (box.width === 0 || box.height === 0 || box.left > mapRect.left + 24) continue
    left = Math.max(left, box.right + 8)
  }

  const zoom = document.querySelector('.leaflet-control-zoom')?.getBoundingClientRect()
  const coversZoom =
    zoom != null &&
    rect.left < zoom.right &&
    rect.right > zoom.left &&
    rect.top < zoom.bottom &&
    rect.bottom > zoom.top
  if (zoom && coversZoom) right = Math.min(right, zoom.left - 8)

  element.style.marginLeft = `${nudge(rect.left, rect.right, left, right)}px`
  element.style.marginTop = `${nudge(rect.top, rect.bottom, mapRect.top + PAD, mapRect.bottom - PAD)}px`
}

/** Сдвигает открытую подсказку, чтобы она не залезала на панели и край карты. */
export const KeepTooltipsInside = () => {
  const map = useMap()

  useEffect(() => {
    let current: HTMLElement | undefined
    let observer: ResizeObserver | undefined

    const place = (event: TooltipEvent) => {
      const element = event.tooltip.getElement()
      if (!element) return
      current = element
      const run = () => alignTooltip(element, map.getContainer().getBoundingClientRect())
      run()
      observer?.disconnect()
      observer = new ResizeObserver(run)
      observer.observe(element)
    }

    const close = (event: TooltipEvent) => {
      if (event.tooltip.getElement() !== current) return
      observer?.disconnect()
      current = undefined
    }

    map.on('tooltipopen', place)
    map.on('tooltipclose', close)
    return () => {
      observer?.disconnect()
      map.off('tooltipopen', place)
      map.off('tooltipclose', close)
    }
  }, [map])

  return null
}
