import { useLayoutEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { garden, heroCutAngle, PENDING, photos } from '../data/site.js'
import { makeTrunk } from '../lib/trunk.js'
import { reducedMotion } from '../lib/walk.js'
import { useNarrow } from '../lib/useMedia.js'
import { FileTag, photoUrl } from '../components/Photo.jsx'
import { TrunkArt, TrunkCut } from '../components/TrunkArt.jsx'
import { TimeRuler } from '../components/TimeRuler.jsx'

/* ต้นหน้าในไฟคาดหัว: ใช้แทนภาพถ่ายจนกว่าจะมี hero-night.jpg */
function HeroTree() {
  const narrow = useNarrow()
  const H = narrow ? 1650 : 900
  const cutY = narrow ? 1120 : 545
  const art = useMemo(
    () => makeTrunk({ cx: 230, R: 200, top: -10, bottom: H + 10, cutY, seed: 11, density: 2.1, panel: 330, gutter: 400 }),
    [H, cutY],
  )
  return (
    <div className="hero-tree">
      <svg viewBox={`0 0 460 ${H}`} role="img" aria-label="ลายเส้นต้นยางต้นหน้า ไฟคาดหัวส่องเห็นรอยกรีดเอียง 30 องศา">
        <clipPath id="lamp">
          <ellipse cx="200" cy={cutY} rx="330" ry={narrow ? 330 : 305} />
        </clipPath>
        <clipPath id="knife">
          <rect className="knife" x="0" y="0" width="460" height={H} />
        </clipPath>
        <TrunkArt art={art} tone="night" cut={false} />
        <g clipPath="url(#lamp)">
          <TrunkArt art={art} tone="ink" cut={false} />
        </g>
        <g className="trunk-ink" clipPath="url(#knife)">
          <TrunkCut art={art} />
        </g>
      </svg>
      <div className="hero-tangent" style={{ top: `${(cutY / H) * 100}%` }} aria-hidden="true">
        <i className="slope" />
      </div>
      <FileTag photo={photos.hero} />
    </div>
  )
}

export function Hero() {
  const root = useRef(null)
  const url = photoUrl(photos.hero)

  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      /* มีดลากจากซ้ายบนลงขวาล่าง ชื่อเรื่องเปิดตามไปพร้อมกัน */
      gsap
        .timeline({ delay: 0.35, defaults: { duration: 1.5, ease: 'expo.out' } })
        .from('.hero-title span', { clipPath: 'inset(-30% 100% -30% 0%)' }, 0)
        .from('.knife', { attr: { width: 0 } }, 0.15)
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="top" className="hero" style={{ '--cut-angle': `${heroCutAngle}deg` }}>
      {url ? <img className="hero-photo" src={url} alt={photos.hero.alt} fetchPriority="high" /> : <HeroTree />}
      <p className="hero-place">
        <span>{garden.place}</span>
        <span>พิกัดสวน {garden.coords ?? PENDING}</span>
      </p>
      <h1 className="hero-title">
        <span>ครูกรีด</span>
      </h1>
      <div className="hero-lead">
        <p className="hero-what">ผู้ช่วยคนกรีดยางพารา</p>
        <p>
          <span className="phrase">ถ่ายรอยกรีดหนึ่งภาพ</span> <span className="phrase">รู้ว่าพลาดตรงไหน</span>
        </p>
        <p className="hero-how">
          <span className="only-walk">เลื่อนลงหรือกดลูกศรขวา เพื่อเดินเข้าสวน</span>
          <span className="only-scroll">เลื่อนลงเพื่อเดินเข้าสวน</span>
        </p>
      </div>
      <TimeRuler />
    </section>
  )
}
