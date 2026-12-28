/* แถบเลื่อนเทียบรอยที่ดีกับรอยที่ต้องแก้ ใช้ input range จริง จึงกดลูกศรเลื่อนได้ */
import { useMemo, useState } from 'react'
import { photos } from '../data/site.js'
import { th } from '../lib/th.js'
import { makeTrunk } from '../lib/trunk.js'
import { useNarrow } from '../lib/useMedia.js'
import { FileTag, photoUrl } from '../components/Photo.jsx'
import { TrunkArt } from '../components/TrunkArt.jsx'
import { Phrases } from '../components/Phrases.jsx'

function CutDrawing({ angle, label }) {
  const narrow = useNarrow()
  const g = narrow ? { W: 640, H: 800, cx: 320, R: 230, cutY: 400 } : { W: 1440, H: 620, cx: 720, R: 330, cutY: 345 }
  const art = useMemo(
    () => makeTrunk({
      cx: g.cx, R: g.R, top: -10, bottom: g.H + 10, cutY: g.cutY, seed: 42, density: 5, angle, panel: g.R * 1.05, gutter: g.H,
    }),
    [g.cx, g.R, g.H, g.cutY, angle],
  )
  const line = (deg) => {
    const t = Math.tan((deg * Math.PI) / 180)
    const reach = g.R * 0.98
    return `M${g.cx - reach} ${g.cutY - reach * t}L${g.cx + reach} ${g.cutY + reach * t}`
  }
  return (
    <svg viewBox={`0 0 ${g.W} ${g.H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <TrunkArt art={art} />
      {angle !== 30 && <path className="target-line" d={line(30)} />}
    </svg>
  )
}

function Side({ photo, angle, label }) {
  const url = photoUrl(photo)
  if (url) return <img src={url} alt={photo.alt} decoding="async" />
  return (
    <>
      <CutDrawing angle={angle} label={label} />
      <FileTag photo={photo} />
    </>
  )
}

export function CompareCuts() {
  const [split, setSplit] = useState(50)
  return (
    <div className="compare">
      <div className="compare-frame" style={{ '--split': `${split}%` }}>
        <div className="compare-side compare-fix">
          <Side photo={photos.fix} angle={38} label="ลายเส้นรอยที่ต้องแก้ เอียง 38 องศา ชันกว่าเป้า" />
        </div>
        <div className="compare-side compare-good">
          <Side photo={photos.good} angle={30} label="ลายเส้นรอยที่ดี เอียง 30 องศา" />
        </div>
        <input
          type="range" min="0" max="100" value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="เลื่อนเทียบรอยที่ดีกับรอยที่ต้องแก้"
          aria-valuetext={`เห็นรอยที่ดี ${split} ใน 100 ส่วน`}
        />
        <div className="compare-handle" aria-hidden="true">
          <svg viewBox="0 0 44 44" width="44" height="44">
            <path d="M17 14l-8 8l8 8M27 14l8 8l-8 8" />
          </svg>
        </div>
      </div>
      <h3>
        <Phrases>เลื่อนเทียบ สองรอยนี้</Phrases>
      </h3>
      <dl>
        <div>
          <dt>ซ้าย: รอยที่ดี</dt>
          <dd>{th('เอียง 30° ยาวต่อเนื่องถึงเส้นหน้าและเส้นหลัง')}</dd>
        </div>
        <div>
          <dt>ขวา: รอยที่ต้องแก้</dt>
          <dd>
            <q>{th('ชันไป 8 องศา ลองลดปลายมีดลง')}</q>
            <span className="quiet">{th('ตัวอย่างคำแนะนำ ไม่ใช่ผลวัดจากต้นจริง เส้นประคือมุมเป้า 30°')}</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
