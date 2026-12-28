/* ภาษาไทยเว้นวรรคตามวลี จึงให้ตัดบรรทัดได้เฉพาะที่ช่องว่าง ไม่ตัดกลางคำ */
import { Fragment } from 'react'

export function Phrases({ children }) {
  return children.split(' ').map((phrase, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="phrase">{phrase}</span>
    </Fragment>
  ))
}
