import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { createGrove } from '../lib/grove.js'
import { getWalk, reducedMotion, skyAt, subscribe, WALK_QUERY } from '../lib/walk.js'

export function Grove() {
  const ref = useRef(null)

  useEffect(() => {
    const grove = createGrove(ref.current)
    const walking = matchMedia(WALK_QUERY)
    const lampSwitch = { on: 1 }
    let frame = 0

    const paint = () => {
      frame = 0
      const { distance, minute } = getWalk()
      const at = walking.matches ? { distance, minute } : { distance: 0, minute: 0 }
      const sky = skyAt(at.minute)
      grove.draw({ ...at, ink: sky.ink, ground: sky.ground, lamp: sky.lamp * lampSwitch.on })
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const fit = () => {
      grove.resize()
      paint()
    }

    fit()
    const stop = subscribe(queue)
    const watcher = new ResizeObserver(fit)
    watcher.observe(ref.current)

    /* เปิดไฟคาดหัวครั้งเดียวตอนเข้าสวน */
    const intro = reducedMotion()
      ? null
      : gsap.fromTo(lampSwitch, { on: 0 }, { on: 1, duration: 0.45, delay: 0.15, ease: 'power3.out', onUpdate: queue })

    return () => {
      intro?.kill()
      stop()
      watcher.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas ref={ref} className="grove" aria-hidden="true" />
}
