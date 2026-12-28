/* ระบบเดิน: แปลงระยะที่เดินเป็นเวลา แล้วบอกทุกส่วนของหน้า
   คอม = เดินไปทางขวา, มือถือและ reduced-motion = เลื่อนลงตามปกติ */
import { useSyncExternalStore } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { stations, NIGHT_MINUTES } from '../data/site.js'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)
/* เครื่องช้าหรือแท็บถูกซ่อน ให้แอนิเมชันเดินตามเวลาจริง ไม่ยืดออก */
gsap.ticker.lagSmoothing(0)

export const WALK_QUERY =
  '(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)'
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const NIGHT = [30, 36, 33]
const BARK = [207, 203, 193]
const LATEX = [248, 245, 236]
const DAWN_START = 625 // 04:25
const DAWN_END = 705 // 05:45

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const rgb = (c, a = 1) => `rgb(${c[0]} ${c[1]} ${c[2]} / ${a})`

/* สีพื้นและสีหมึกตามเวลา: กลางคืน แล้วเทาเปลือกไม้ แล้วขาวน้ำยาง */
export function skyAt(minute) {
  const dawn = clamp((minute - DAWN_START) / (DAWN_END - DAWN_START))
  const day = clamp((minute - 725) / (NIGHT_MINUTES - 725))
  const ground = day > 0 ? mix(BARK, LATEX, day) : mix(NIGHT, BARK, dawn)
  const isDay = dawn > 0.5
  return { ground, ink: isDay ? NIGHT : LATEX, isDay, lamp: 1 - clamp(dawn * 2) }
}

export function clockText(minute) {
  const total = (18 * 60 + Math.round(minute)) % 1440
  const h = String(Math.floor(total / 60)).padStart(2, '0')
  return `${h}:${String(total % 60).padStart(2, '0')}`
}

/* store เล็ก ๆ: ส่วนที่ขยับทุกเฟรมใช้ subscribe, ส่วนที่เป็น React ใช้ useStation */
let state = { minute: 0, distance: 0, station: 0 }
const listeners = new Set()
export const getWalk = () => state
export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const useStation = () => useSyncExternalStore(subscribe, () => state.station)

let anchors = [{ p: 0, minute: 0 }]
let lastSky = ''

function minuteAt(p) {
  for (let i = 1; i < anchors.length; i++) {
    const a = anchors[i - 1]
    const b = anchors[i]
    if (p <= b.p) return a.minute + ((p - a.p) / Math.max(1, b.p - a.p)) * (b.minute - a.minute)
  }
  return NIGHT_MINUTES
}

function publish(distance) {
  const minute = clamp(minuteAt(distance), 0, NIGHT_MINUTES)
  let station = 0
  stations.forEach((s, i) => {
    if (minute >= s.minute - 0.5) station = i
  })
  state = { minute, distance, station }

  const sky = skyAt(minute)
  const key = sky.ground.join() + sky.isDay
  if (key !== lastSky) {
    lastSky = key
    const root = document.documentElement
    root.style.setProperty('--ground', rgb(sky.ground))
    root.style.setProperty('--ink', rgb(sky.ink))
    root.classList.toggle('is-day', sky.isDay)
  }
  listeners.forEach((fn) => fn())
}

/* เรียกครั้งเดียวจาก App คืนค่าเป็นฟังก์ชันเก็บกวาด */
export function startWalk({ outer, track }) {
  const mm = gsap.matchMedia()
  const sections = () => stations.map((s) => document.getElementById(s.id))

  mm.add(WALK_QUERY, () => {
    const length = () => track.scrollWidth - window.innerWidth
    const measure = () => {
      outer.style.height = `${length() + window.innerHeight}px`
      anchors = [{ p: 0, minute: 0 }]
      sections().forEach((el, i) =>
        anchors.push({ p: Math.min(el.offsetLeft, length()), minute: stations[i].minute }),
      )
    }
    measure()
    const tween = gsap.to(track, {
      x: () => -length(),
      ease: 'none',
      onUpdate: () => publish(-gsap.getProperty(track, 'x')),
      scrollTrigger: {
        trigger: outer,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    })
    ScrollTrigger.addEventListener('refreshInit', measure)
    publish(0)

    /* กด Tab ไปถึงของที่อยู่นอกจอ ให้เดินตามไปด้วย */
    const follow = (e) => {
      /* หัวข้อได้ focus จาก goToStation ซึ่งเดินถึงที่แล้ว ไม่ต้องเดินซ้ำ */
      if (!track.contains(e.target) || !e.target.matches(':focus-visible:not(h2)')) return
      const box = e.target.getBoundingClientRect()
      const pad = 48
      if (box.left >= pad && box.right <= window.innerWidth - pad) return
      const x = -gsap.getProperty(track, 'x') + box.left + box.width / 2 - window.innerWidth / 2
      walkTo(clamp(x, 0, length()))
    }
    document.addEventListener('focusin', follow)

    return () => {
      document.removeEventListener('focusin', follow)
      ScrollTrigger.removeEventListener('refreshInit', measure)
      tween.scrollTrigger?.kill()
      tween.kill()
      outer.style.height = ''
      gsap.set(track, { clearProps: 'transform' })
    }
  })

  mm.add(`not all and ${WALK_QUERY}`, () => {
    const lead = () => window.innerHeight * 0.4
    const measure = () => {
      anchors = [{ p: 0, minute: 0 }]
      sections().forEach((el, i) =>
        anchors.push({
          p: Math.min(el.getBoundingClientRect().top + window.scrollY - lead(), ScrollTrigger.maxScroll(window)),
          minute: stations[i].minute,
        }),
      )
    }
    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => publish(self.scroll()),
      onRefresh: (self) => {
        measure()
        publish(self.scroll())
      },
    })
    measure()
    publish(window.scrollY)
    return () => trigger.kill()
  })

  /* ฟอนต์มา ภาพมา หรือห้องกว้างขึ้น ระยะกับเวลาต้องคำนวณใหม่ */
  let timer = 0
  const watcher = new ResizeObserver(() => {
    clearTimeout(timer)
    timer = setTimeout(() => ScrollTrigger.refresh(), 120)
  })
  watcher.observe(track)

  return () => {
    clearTimeout(timer)
    watcher.disconnect()
    mm.revert()
  }
}

/* ปลายทางที่กำลังเดินไป ใช้นับเมื่อกดลูกศรเร็ว ๆ หลายครั้ง */
let goal = null

function walkTo(y, onDone) {
  const far = Math.abs(y - window.scrollY)
  if (reducedMotion()) {
    window.scrollTo(0, y)
    onDone?.()
    return
  }
  goal = y
  gsap.to(window, {
    scrollTo: { y, autoKill: true, onAutoKill: () => (goal = null) },
    duration: clamp(far / 3200, 0.6, 2.6),
    ease: 'power2.inOut',
    overwrite: true,
    onComplete: () => {
      goal = null
      onDone?.()
    },
  })
}

/* เดินไปสถานี แล้วย้าย focus ไปที่หัวข้อเพื่อให้โปรแกรมอ่านจอรู้ว่าถึงแล้ว */
export function goToStation(index) {
  const el = document.getElementById(stations[index].id)
  if (!el) return
  const walking = matchMedia(WALK_QUERY).matches
  const y = walking ? el.offsetLeft : el.getBoundingClientRect().top + window.scrollY - 44
  walkTo(Math.max(0, y), () => el.querySelector('h2')?.focus({ preventScroll: true }))
}

/* ลูกศรซ้ายขวา = เดินไปสถานีก่อนหน้าหรือถัดไป */
export function stepStation(direction) {
  const here = goal ?? window.scrollY
  const points = [0, ...anchors.slice(1).map((a) => a.p)]
  if (direction > 0) {
    const next = points.findIndex((p, i) => i > 0 && p > here + 8)
    if (next > 0) goToStation(next - 1)
    return
  }
  const before = points.filter((p) => p < here - 8).length - 1
  if (before < 0) return
  if (before === 0) walkTo(0)
  else goToStation(before - 1)
}
