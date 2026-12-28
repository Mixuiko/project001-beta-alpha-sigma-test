/* สถานี 01:00 ตรวจรอยกรีด ห้องที่ใหญ่ที่สุดของนิทรรศการ */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { checks, PENDING, photos } from '../data/site.js'
import { makeTrunk } from '../lib/trunk.js'
import { th } from '../lib/th.js'
import { reducedMotion } from '../lib/walk.js'
import { useNarrow } from '../lib/useMedia.js'
import { FileTag, Photo, photoUrl } from '../components/Photo.jsx'
import { TrunkArt } from '../components/TrunkArt.jsx'
import { Phrases } from '../components/Phrases.jsx'
import { PartsDiagram } from './PartsDiagram.jsx'
import { CompareCuts } from './CompareCuts.jsx'

/* หน้ายางถ่ายใกล้แบบลายเส้น พร้อมเส้นดิ่งที่ใช้เทียบมุม */
function PanelDrawing({ inDetail }) {
  const narrow = useNarrow()
  const tall = inDetail ? !narrow : narrow
  const g = tall
    ? { W: 720, H: 1200, cx: 420, R: 285, cutY: 600, plumb: 74 }
    : { W: 960, H: 900, cx: 540, R: 372, cutY: 455, plumb: 84 }
  const art = useMemo(
    () => makeTrunk({
      cx: g.cx, R: g.R, top: -10, bottom: g.H + 10, cutY: g.cutY, seed: 23, density: 6, panel: g.R * 1.25, gutter: g.H,
    }),
    [g.cx, g.R, g.H, g.cutY],
  )
  const tan = Math.tan(Math.PI / 6)
  const meetY = g.cutY - (g.cx - g.plumb) * tan
  const arc = tall ? 42 : 58
  return (
    <svg className="panel-drawing" viewBox={`0 0 ${g.W} ${g.H}`} preserveAspectRatio="xMidYMid slice" role="img"
      aria-label="ลายเส้นหน้ายาง รอยกรีดเอียง 30 องศาจากแนวระดับ มีเส้นดิ่งแขวนอยู่ด้านซ้ายไว้เทียบมุม">
      <TrunkArt art={art} />
      <g className="measure">
        <path d={`M${g.plumb} 0V${g.H * 0.8}`} />
        <path className="plumb-bob" d={`M${g.plumb - 9} ${g.H * 0.8}h18v22l-9 16l-9 -16z`} />
        <path d={`M${g.plumb} ${meetY}L${g.cx} ${g.cutY}`} strokeDasharray="7 5" />
        <path d={`M${g.plumb} ${meetY}h${arc + 14}`} />
        <path d={`M${g.plumb + arc} ${meetY}A${arc} ${arc} 0 0 1 ${g.plumb + arc * 0.866} ${meetY + arc / 2}`} />
      </g>
      <text className="measure-text" x={g.plumb - 14} y={meetY + 9} textAnchor="end">30°</text>
      <text className="measure-text" x={g.plumb} y={g.H * 0.8 + 60} textAnchor="middle">เส้นดิ่ง</text>
    </svg>
  )
}

function PanelView({ mode, inDetail = false }) {
  if (mode === 'line') return <PanelDrawing inDetail={inDetail} />
  return <Photo photo={photos.panel} />
}

function ModeSwitch({ mode, onChange }) {
  const options = [
    ['photo', 'ภาพถ่าย'],
    ['line', 'ลายเส้น'],
  ]
  const move = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    onChange(mode === 'photo' ? 'line' : 'photo')
    e.currentTarget.querySelector('[aria-checked="false"]')?.focus()
  }
  return (
    <div className="mode" role="radiogroup" aria-label="ดูหน้ายางต้นเดียวกันเป็น" onKeyDown={move}>
      {options.map(([id, label]) => (
        <button key={id} type="button" role="radio" aria-checked={mode === id} tabIndex={mode === id ? 0 : -1}
          onClick={() => onChange(id)}>
          {label}
        </button>
      ))}
    </div>
  )
}

/* ใช้ View Transitions ถ้ามี ไม่มีก็เปลี่ยนทันที */
function transition(update) {
  if (!document.startViewTransition || reducedMotion()) return update()
  document.startViewTransition(() => flushSync(update))
}

export function CutRoom({ station }) {
  const [mode, setMode] = useState(photoUrl(photos.panel) ? 'photo' : 'line')
  const [open, setOpen] = useState(false)
  const dialog = useRef(null)

  const change = (next) => next !== mode && transition(() => setMode(next))
  const show = () =>
    transition(() => {
      setOpen(true)
      dialog.current.showModal()
    })
  const hide = useCallback(() => {
    transition(() => {
      dialog.current.close()
      setOpen(false)
    })
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', open)
  }, [open])

  return (
    <section id={station.id} className="cut" aria-labelledby={`${station.id}-h`}>
      <div className="cut-intro">
        <h2 id={`${station.id}-h`} tabIndex={-1}>
          <Phrases>รอยนี้ ดีหรือยัง</Phrases>
        </h2>
        <div className="cut-text">
          <p>{th('ถ่ายรอยกรีดหนึ่งรูป ครูกรีดหาเส้นน้ำยาง วัดความเอียง แล้วบอกว่าต้องแก้ตรงไหน')}</p>
          <p className="quiet">
            {th('ตอนนี้ใช้กับต้นฝึกตอนกลางวัน')}
            <br />
            {th(`ความแม่นของการวัด: ${PENDING}`)}
          </p>
        </div>
        <p className="cut-sign">
          <time>{station.clock}</time>
          <span>{station.name}</span>
        </p>
      </div>

      <figure className="cut-plate" style={{ viewTransitionName: open ? 'none' : 'cut-plate' }}>
        <PanelView mode={mode} />
        <button type="button" className="cut-open" onClick={show} aria-haspopup="dialog">
          <span>ขยายดูเต็มจอ</span>
        </button>
        <ModeSwitch mode={mode} onChange={change} />
      </figure>

      <PartsDiagram />
      <CompareCuts />

      <dialog
        ref={dialog}
        className="detail"
        aria-labelledby="detail-h"
        onCancel={(e) => {
          e.preventDefault()
          hide()
        }}
      >
        <figure className="detail-plate" style={{ viewTransitionName: open ? 'cut-plate' : 'none' }}>
          {open && <PanelView mode={mode} inDetail />}
        </figure>
        <div className="detail-body">
          <button type="button" className="detail-close" onClick={hide}>
            กลับไปที่สวน <kbd>Esc</kbd>
          </button>
          <h2 id="detail-h">
            <Phrases>ครูกรีด ดูอะไรในรอย</Phrases>
          </h2>
          <table>
            <thead>
              <tr>
                <th scope="col">สิ่งที่ดู</th>
                <th scope="col">ดูจากอะไร</th>
                <th scope="col">เป้า</th>
              </tr>
            </thead>
            <tbody>
              {checks.map((c) => (
                <tr key={c.what}>
                  <th scope="row">{th(c.what)}</th>
                  <td>{th(c.how)}</td>
                  <td>{th(c.target)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="quiet">{th('เกณฑ์ 30° และ 1.25 มม. มาจากสถาบันวิจัยยางศรีลังกา')}</p>
          <h3>ผลตอนนี้</h3>
          <p>{th(`ความแม่นของการวัด: ${PENDING}`)}</p>
          <p>{th('รูปชุดแรกมี 15 รูป เห็นเส้นน้ำยางชัดทุกรูป แต่ถ่ายกลางวันทั้งหมด และยังไม่มีรูปที่แขวนเส้นดิ่ง')}</p>
          <PhotoReminder />
        </div>
      </dialog>
    </section>
  )
}

function PhotoReminder() {
  return photoUrl(photos.panel) ? null : <FileTag photo={photos.panel} />
}
