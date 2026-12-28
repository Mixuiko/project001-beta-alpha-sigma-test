import { useEffect, useLayoutEffect, useRef } from 'react'
import { stations } from './data/site.js'
import { startWalk, stepStation } from './lib/walk.js'
import { Grove } from './components/Grove.jsx'
import { GardenMap } from './components/GardenMap.jsx'
import { Hero } from './stations/Hero.jsx'
import { CutRoom } from './stations/CutRoom.jsx'
import { Stub } from './stations/Stub.jsx'

const rooms = { 's-0100': CutRoom }

export default function App() {
  const outer = useRef(null)
  const track = useRef(null)

  useLayoutEffect(() => startWalk({ outer: outer.current, track: track.current }), [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (document.querySelector('dialog[open]') || e.target.closest?.('input, [role="radiogroup"]')) return
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      e.preventDefault()
      stepStation(e.key === 'ArrowRight' ? 1 : -1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <GardenMap />
      <main ref={outer} className="exhibit">
        <div className="exhibit-view">
          <Grove />
          <div ref={track} className="exhibit-track">
            <Hero />
            {stations.map((station) => {
              const Room = rooms[station.id] ?? Stub
              return <Room key={station.id} station={station} />
            })}
          </div>
        </div>
      </main>
    </>
  )
}
