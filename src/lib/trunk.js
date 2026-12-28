/* วาดลำต้นยางเป็นลายเส้น คิดลำต้นเป็นทรงกระบอก
   รอยกรีดเป็นเกลียวรอบต้น พอมองจากด้านหน้าจึงเอียง 30° ตรงกลางและโค้งที่ขอบ */

const RAD = Math.PI / 180

export function random(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const n1 = (v) => Math.round(v * 10) / 10

/* cx, R = แกนและรัศมี / cutY = ความสูงของรอยตรงกลางต้น
   angle = มุมรอยกรีด / from, to = ขอบหน้ายาง (องศารอบต้น) / panel = ความสูงหน้ายาง */
export function makeTrunk({
  cx, R, top, bottom, cutY, angle = 30, from = -76, to = 60, panel = R * 1.5,
  seed = 4, density = 1, gutter = 0,
}) {
  const rnd = random(seed)
  const p = [rnd() * 6, rnd() * 6, rnd() * 6, rnd() * 6]
  const slope = Math.tan(angle * RAD)
  const a = from * RAD
  const b = to * RAD

  const swell = (y, side) =>
    R * (0.014 * Math.sin(y / (R * 0.8) + p[side]) + 0.007 * Math.sin(y / (R * 0.23) + p[side + 2]))
  const X = (th, y) => cx + (R + swell(y, th < 0 ? 0 : 1) * Math.abs(Math.sin(th))) * Math.sin(th)
  const cutAt = (th) => cutY + R * th * slope
  const openAt = (th) => cutY - panel + R * th * Math.tan(30 * RAD)

  const line = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`).join('')
  const steps = (f, t, count) => Array.from({ length: count + 1 }, (_, i) => f + ((t - f) * i) / count)

  const edge = (side) =>
    steps(top, bottom, 60).map((y) => [cx + side * (R + swell(y, side < 0 ? 0 : 1)), y])
  const left = edge(-1)
  const right = edge(1)
  const outline = line(left) + line(right)
  const body = `${line(left)}${line([...right].reverse()).replace('M', 'L')}Z`

  /* เปลือกเดิม: รอยแตกตั้งสั้น ๆ กับจุดหายใจเป็นขีดนอน เว้นบริเวณหน้ายาง */
  const inPanel = (th, y) => th > a - 0.03 && th < b + 0.03 && y > openAt(th) - 4 && y < cutAt(th) + R * 0.07
  let bark = ''
  let shade = ''
  const count = Math.round(((bottom - top) / R) * 150 * density)
  for (let i = 0; i < count; i++) {
    const th = (rnd() * 2 - 1) * 88 * RAD
    let y = top + rnd() * (bottom - top)
    if (rnd() < 0.13) {
      const w = 0.03 + rnd() * 0.09
      if (!inPanel(th, y) && !inPanel(th + w, y))
        bark += line([[X(th, y), y], [X(Math.min(1.54, th + w), y), y + (rnd() - 0.5) * 3]])
      continue
    }
    const pts = []
    let t = th
    const parts = 2 + Math.floor(rnd() * 4)
    for (let j = 0; j <= parts; j++) {
      if (inPanel(t, y) || y > bottom) break
      pts.push([X(t, y), y])
      y += R * (0.02 + rnd() * 0.075)
      t = Math.max(-1.54, Math.min(1.54, t + (rnd() - 0.5) * 0.05))
    }
    if (pts.length > 1) bark += line(pts)
  }

  /* เงาด้านขวาของลำต้น: ไฟมาจากทางซ้าย */
  for (let i = 0; i < 26 * density; i++) {
    const th = (44 + 45 * Math.sqrt(rnd())) * RAD
    let y = top + rnd() * R * 0.4
    while (y < bottom) {
      const len = R * (0.12 + rnd() * 0.5)
      if (!inPanel(th, y) && !inPanel(th, y + len))
        shade += line([[X(th, y), y], [X(th, y + len), Math.min(bottom, y + len)]])
      y += len + R * (0.03 + rnd() * 0.22)
    }
  }

  /* หน้ายาง: ริ้วเอียงของการกรีดครั้งก่อน ๆ */
  let ribs = ''
  const gap = Math.max(4, R * 0.036)
  for (let k = 1; k * gap < panel; k++) {
    const age = (k * gap) / panel
    let th = a + rnd() * 0.05
    while (th < b) {
      const len = 0.1 + rnd() * 0.7
      const end = Math.min(b, th + len)
      const level = (t) => cutAt(t) - k * gap - (cutAt(t) - openAt(t) - panel * 1) * age
      if (rnd() > age * 0.5) {
        const wob = (rnd() - 0.5) * gap * 0.35
        ribs += line(steps(th, end, 8).map((t) => [X(t, level(t)), level(t) + wob]))
      }
      th = end + 0.02 + rnd() * 0.1 * (1 + age)
    }
  }

  const frame =
    line(steps(a, b, 30).map((t) => [X(t, openAt(t)), openAt(t)])) +
    line(steps(openAt(a), cutAt(a), 12).map((y) => [X(a, y), y])) +
    line(steps(openAt(b), cutAt(b), 12).map((y) => [X(b, y), y]))

  /* รอยกรีด: แถบเนื้อเปลือกสด กับเส้นน้ำยางที่ขอบล่าง */
  const T = R * 0.06
  const band = (f, t, lift, drop) => {
    const s = steps(f, t, 44)
    const up = s.map((q) => [X(q, cutAt(q)), cutAt(q) - lift])
    const dn = s.map((q) => [X(q, cutAt(q)), cutAt(q) + drop]).reverse()
    return `${line(up)}${line(dn).replace('M', 'L')}Z`
  }
  const cut = band(a, b, T, T * 0.35)
  const milkPoints = steps(a + 0.02, b, 44).map((q) => [X(q, cutAt(q)), cutAt(q) + T * 0.42])
  const milk = line(milkPoints)

  /* ร่องตั้งจากปลายรอยลงไปที่ราง */
  const endY = cutAt(b)
  const runPoints = gutter ? steps(endY, endY + gutter, 14).map((y) => [X(b, y), y + T * 0.42]) : []
  const run = line(runPoints)
  const flow = line([...milkPoints, ...runPoints])

  return {
    outline, body, bark, shade, ribs, frame, cut, milk, run, flow,
    start: [X(a, cutAt(a)), cutAt(a)],
    end: [X(b, endY), endY],
    spout: [X(b, endY + gutter), endY + gutter],
    milkWidth: T * 0.62,
    slope,
  }
}
