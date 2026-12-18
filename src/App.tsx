import { TransportMap } from './features/map/TransportMap'
import { useAppSelector } from './store/hooks'

const App = () => {
  const loadFailed = useAppSelector((state) => state.transport.loadFailed)
  if (loadFailed) {
    return (
      <main className="boot-error">
        <h1>Не получилось открыть карту</h1>
      </main>
    )
  }

  return <TransportMap />
}

export default App
