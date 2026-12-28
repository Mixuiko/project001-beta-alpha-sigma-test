/* แผนผังลำต้น กดแต่ละส่วนเพื่อดูภาพจริงและคำอธิบาย */
import { useMemo, useState } from 'react'
import { parts } from '../data/site.js'
import { th } from '../lib/th.js'
import { makeTrunk } from '../lib/trunk.js'
import { Photo } from '../components/Photo.jsx'
import { useNarrow } from '../lib/useMedia.js'
import { TrunkArt } from '../components/TrunkArt.jsx'
import { Phrases } from '../components/Phrases.jsx'

const H = 900
const CX = 320
const R = 122
const CUT_Y = 448

export function PartsDiagram() {
  const [picked, setPicked] = useState('cut')
  /* จอแคบเผื่อที่ด้านขวาให้ชื่อที่ยาวที่สุด */
  const W = useNarrow() ? 720 : 640
  const part = parts.find((p) => p.id === picked)
  const art = useMemo(
    () => makeTrunk({ cx: CX, R, top: -10, bottom: H + 10, cutY: CUT_Y, seed: 5, density: 1.6, panel: 210, gutter: 86 }),
    [],
  )
  const [sx, sy] = art.spout
  const cup = { x: sx + 44, y: sy + 92 }
  const pick = (id) => ({ onClick: () => setPicked(id), className: `part part-${id}${picked === id ? ' is-picked' : ''}` })

  return (
    <div className="parts">
      <div className="parts-head">
        <h3>
          <Phrases>บนต้นที่กรีดแล้ว มีอะไรบ้าง</Phrases>
        </h3>
        <p>{th('กดชื่อแต่ละส่วนเพื่อดูภาพจริง')}</p>
      </div>

      <div className="parts-tree">
        {/* รูปกดด้วยเมาส์ได้ ส่วนแป้นพิมพ์และโปรแกรมอ่านจอใช้ปุ่มชื่อด้านล่าง */}
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <TrunkArt art={art} tone="night" cut={false} />
          <path {...pick('bark')} d={`M${CX - R} 560H${CX + R}V${H}H${CX - R}Z`} />
          <path {...pick('panel')} d={panelArea(art)} />
          <g {...pick('cut')}>
            <path className="hit" d={art.cut} />
            <path className="cut-flesh" d={art.cut} />
            <path className="cut-milk" d={art.milk} style={{ strokeWidth: art.milkWidth }} />
            <path className="cut-milk" d={art.run} style={{ strokeWidth: art.milkWidth * 0.7 }} />
          </g>
          <g {...pick('wire')}>
            <path className="hit" d={ring(cup.y - 14)} />
            <path className="solid-line" d={ring(cup.y - 14)} />
            <path className="solid-line" d={ring(cup.y - 9)} />
            <path className="solid-line" d={`M${CX + R - 4} ${cup.y - 24}C${cup.x - 30} ${cup.y - 8} ${cup.x - 58} ${cup.y + 4} ${cup.x - 50} ${cup.y + 8}`} />
          </g>
          <g {...pick('cup')}>
            <path className="shape" d={`M${cup.x - 52} ${cup.y}C${cup.x - 50} ${cup.y + 52} ${cup.x - 28} ${cup.y + 74} ${cup.x} ${cup.y + 74}S${cup.x + 50} ${cup.y + 52} ${cup.x + 52} ${cup.y}Z`} />
            <ellipse className="shape" cx={cup.x} cy={cup.y} rx="52" ry="13" />
            <ellipse className="milk-pool" cx={cup.x} cy={cup.y + 3} rx="42" ry="8" />
            <path className="hatch" d={hatch(cup)} />
          </g>
          <path className="cut-milk" d={`M${sx + 40} ${sy + 24}V${cup.y + 2}`} style={{ strokeWidth: 2.4 }} />
          <g {...pick('spout')}>
            <path className="shape" d={`M${sx - 10} ${sy - 6}L${sx + 44} ${sy + 18}L${sx + 38} ${sy + 30}L${sx - 12} ${sy + 8}Z`} />
            <path className="solid-line" d={`M${sx - 11} ${sy + 1}L${sx + 41} ${sy + 24}`} />
          </g>
          <g className="leaders">
            {parts.map((p) => (
              <g key={p.id}>
                <path className={picked === p.id ? 'is-picked' : ''}
                  d={`M${p.side === 'left' ? 150 : 520} ${p.y}H${p.side === 'left' ? 176 : 500}L${p.at[0]} ${p.at[1]}`} />
                <circle className={picked === p.id ? 'is-picked' : ''} cx={p.at[0]} cy={p.at[1]} r="4" />
              </g>
            ))}
          </g>
        </svg>
        <ul className="parts-names" style={{ '--left': `${100 - (150 / W) * 100}%`, '--right': `${(520 / W) * 100}%` }}>
          {parts.map((p) => (
            <li key={p.id} className={p.side} style={{ '--y': `${(p.y / H) * 100}%` }}>
              <button type="button" aria-pressed={picked === p.id} onClick={() => setPicked(p.id)}>
                <span>{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <figure className="parts-photo" aria-live="polite">
        <Photo key={part.id} photo={part.photo} />
        <figcaption>
          <strong>{part.name}</strong>
          <span>{th(part.text)}</span>
        </figcaption>
      </figure>
    </div>
  )
}

function panelArea(art) {
  const x0 = art.start[0]
  const x1 = art.end[0]
  return `M${x0} ${art.start[1] - 200}L${x1} ${art.end[1] - 214}V${art.end[1] - 8}L${x0} ${art.start[1] - 8}Z`
}

function ring(y) {
  return `M${CX - R - 1} ${y - 20}C${CX - R + 24} ${y + 12} ${CX + R - 24} ${y + 12} ${CX + R + 1} ${y - 20}`
}

function hatch({ x, y }) {
  return Array.from({ length: 9 }, (_, i) => {
    const px = x + 6 + i * 5
    const drop = 66 * Math.sqrt(Math.max(0, 1 - ((px - x) / 54) ** 2))
    return `M${px} ${y + 16}V${y + 6 + drop}`
  }).join('')
}
