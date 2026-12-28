/* สถานีที่ยังไม่สร้าง: ปักป้ายไว้ให้เวลาและระยะเดินครบทั้งคืน */
import { Phrases } from '../components/Phrases.jsx'

export function Stub({ station }) {
  return (
    <section id={station.id} className="stub" aria-labelledby={`${station.id}-h`}>
      <div className="stub-sign">
        <h2 id={`${station.id}-h`} tabIndex={-1}>
          <Phrases>{station.name}</Phrases>
        </h2>
        <p>
          <time>{station.clock}</time> ห้องนี้ยังไม่เปิด
        </p>
      </div>
    </section>
  )
}
