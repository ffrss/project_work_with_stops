import { useEffect } from 'react'

import { COST_LEGEND, STOP_COLOR } from '@/domain/costColor'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectSelectedStop, selectStops } from '@/store/selectors'
import { clearSelection } from '@/store/transportSlice'

export const MapOverlay = () => {
  const dispatch = useAppDispatch()
  const stops = useAppSelector(selectStops)
  const selected = useAppSelector(selectSelectedStop)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dispatch(clearSelection())
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dispatch])

  return (
    <>
      <section className="panel panel-info" aria-label="Выбор остановки">
        <p className="panel__eyebrow">Москва</p>
        <h1>Затраты на передвижение</h1>
        {selected ? (
          <div className="selection">
            <p className="panel__eyebrow">Начальная остановка</p>
            <p className="selection__name">{selected.name}</p>
            <p className="selection__id">id {selected.id}</p>
          </div>
        ) : (
          <p className="panel__text">
            Ни одна остановка не выбрана. Нажмите на точку — остальные окрасятся по затратам на
            поездку от неё.
          </p>
        )}
        <p className="panel__text">
          {selected
            ? 'Наведите курсор на другую остановку, чтобы увидеть параметры поездки. Клик по свободному месту карты снимает выбор.'
            : 'Наведите курсор, чтобы увидеть id и название. Клик по свободному месту карты снимает выбор.'}{' '}
          Масштаб: колесо мыши или кнопки “+” и “−”.
        </p>
        <p className="panel__meta">Остановок: {stops.length}</p>
        {selected && (
          <button type="button" className="panel__reset" onClick={() => dispatch(clearSelection())}>
            Сбросить выбор
          </button>
        )}
      </section>

      <section className="panel panel-legend" aria-label="Легенда затрат">
        <h2>Агрегированные затраты</h2>
        <ul>
          {COST_LEGEND.map((item) => (
            <li key={item.label}>
              <span className="swatch" aria-hidden="true" style={{ background: item.color }} />
              {item.label}
            </li>
          ))}
          <li>
            <span
              aria-hidden="true"
              className="swatch swatch--origin"
              style={{ background: STOP_COLOR.selectedFill, borderColor: STOP_COLOR.selectedRing }}
            />
            выбранная остановка
          </li>
        </ul>
      </section>
    </>
  )
}
