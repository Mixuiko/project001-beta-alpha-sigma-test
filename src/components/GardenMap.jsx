/* แผนผังสวน: จุด = ต้นยาง ต้นละหนึ่งชั่วโมง จุดสีส้ม = ตำแหน่งของเรา
   ระยะห่างจุดเป็นสัดส่วน 3:7 เท่าระยะปลูก
   จอแคบจะเปลี่ยนเป็นแถบเวลาบาง ๆ ด้านบน */
import { useEffect, useRef } from 'react'
import { stations, NIGHT_MINUTES } from '../data/site.js'
import { clockText, getWalk, subscribe, useStation } from '../lib/walk.js'

const HOURS = NIGHT_MINUTES / 60
const STEP = 12
const ROW = 28
const PAD = 5
const rooms = new Set(stations.map((s) => s.minute / 60))

export function GardenMap() {
  const station = useStation()
  const clocks = useRef([])
  const walker = useRef(null)
  const marker = useRef(null)

  useEffect(() => {
    let last = ''
    const update = () => {
      const { minute } = getWalk()
      const text = clockText(minute)
      if (text !== last) {
        last = text
        clocks.current.forEach((el) => el && (el.textContent = text))
      }
      walker.current?.setAttribute('cx', PAD + (minute / 60) * STEP)
      if (marker.current) marker.current.style.left = `${(minute / NIGHT_MINUTES) * 100}%`
    }
    update()
    return subscribe(update)
  }, [])

  const width = PAD * 2 + HOURS * STEP
  const height = PAD * 2 + ROW * 2
  const here = stations[station]

  return (
    <aside className="garden" aria-label={`ตำแหน่งในนิทรรศการ ตอนนี้อยู่ที่ ${here.clock} ${here.name}`}>
      <div className="garden-map">
        <time ref={(el) => (clocks.current[0] = el)}>18:00</time>
        <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
          {[0, 1, 2].map((row) =>
            Array.from({ length: HOURS + 1 }, (_, i) => {
              const room = row === 1 && rooms.has(i)
              return (
                <circle
                  key={`${row}-${i}`}
                  className={room ? 'tree tree-room' : 'tree'}
                  cx={PAD + i * STEP}
                  cy={PAD + row * ROW}
                  r={room ? 3 : 1.5}
                />
              )
            }),
          )}
          <circle ref={walker} className="walker" cx={PAD} cy={PAD + ROW * 1.5} r="4" />
        </svg>
      </div>

      <div className="garden-bar">
        <div className="garden-line" aria-hidden="true">
          {Array.from({ length: HOURS + 1 }, (_, i) => (
            <i key={i} className={rooms.has(i) ? 'room' : ''} style={{ left: `${(i / HOURS) * 100}%` }} />
          ))}
          <b ref={marker} />
        </div>
        <time ref={(el) => (clocks.current[1] = el)}>18:00</time>
      </div>
    </aside>
  )
}
