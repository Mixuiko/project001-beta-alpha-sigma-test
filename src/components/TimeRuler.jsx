/* ไม้บรรทัดเวลา 18:00 ถึง 07:00 ขีดเล็ก = 15 นาที กดสถานีเพื่อเดินไปที่นั่น */
import { useEffect, useRef } from 'react'
import { stations, NIGHT_MINUTES } from '../data/site.js'
import { getWalk, goToStation, subscribe } from '../lib/walk.js'

const pct = (minute) => `${(minute / NIGHT_MINUTES) * 100}%`

export function TimeRuler() {
  const here = useRef(null)
  useEffect(() => {
    const update = () => (here.current.style.left = pct(getWalk().minute))
    update()
    return subscribe(update)
  }, [])

  return (
    <nav className="ruler" aria-label="ไม้บรรทัดเวลา กดเพื่อเดินไปเวลานั้น">
      <div className="ruler-scale">
        <div className="ruler-ticks" aria-hidden="true">
          {Array.from({ length: NIGHT_MINUTES / 15 + 1 }, (_, i) => (
            <i key={i} className={i % 4 ? '' : 'hour'} style={{ left: pct(i * 15) }} />
          ))}
        </div>
        <span ref={here} className="ruler-here" aria-hidden="true" />
        <ol>
          {stations.map((s, i) => (
            <li key={s.id} style={{ left: pct(s.minute) }}>
              <button type="button" onClick={() => goToStation(i)}>
                <time>{s.clock}</time>
                <span>{s.name}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
