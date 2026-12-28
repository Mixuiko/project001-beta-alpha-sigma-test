/* สวนยางตอนกลางคืน วาดด้วยเส้น 1px บน canvas
   ทุกต้นอยู่ตามระยะปลูกจริง: ห่างกัน 3 ม. ในแถว, แถวห่างกัน 7 ม.
   คนเดินถือไฟคาดหัว แสงเป็นลิ่มขอบคม เงาของแต่ละต้นคำนวณจากตำแหน่งไฟ
   พอเดิน เงาจึงกวาดไปบนพื้นเหมือนของจริง */

const TREE_GAP = 3
const ROW_GAP = 7
const FIRST_ROW = 4.2
const ROWS = 8
const EYE = 1.55 // ความสูงตา (ม.)
const CONTENT_Z = 1.5 // ระยะของผนังนิทรรศการ (ม.)
const STROKES = 2600

/* ไฟอยู่เยื้องซ้ายของตา ส่องเฉียงไปทางขวา */
const LAMP_X = -1.15
const LAMP_Z = 0.4
const BEAM_FROM = 0.1
const BEAM_TO = 0.98

function hash(n, k, salt) {
  let h = (Math.imul(n, 374761393) + Math.imul(k, 668265263) + Math.imul(salt, 2147483647)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

const strokes = Array.from({ length: STROKES }, (_, i) => ({
  depth: Math.pow(hash(i, 1, 7), 1.25),
  x: hash(i, 2, 7),
  len: 0.05 + hash(i, 3, 7) * 0.16,
  tilt: (hash(i, 4, 7) - 0.5) * 0.7,
  tone: hash(i, 5, 7),
}))

function treeAt(n, k) {
  return {
    x: n * TREE_GAP + (hash(n, k, 1) - 0.5) * 0.36,
    z: FIRST_ROW + k * ROW_GAP + (hash(n, k, 2) - 0.5) * 0.4,
    r: 0.115 + hash(n, k, 3) * 0.045,
    fork: 2.7 + hash(n, k, 4) * 0.8,
    lean: (hash(n, k, 5) - 0.5) * 0.1,
    n,
    k,
  }
}

export function createGrove(canvas) {
  const ctx = canvas.getContext('2d')
  let W = 0
  let H = 0
  let focal = 1
  let horizon = 0

  function resize() {
    const box = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    W = box.width
    H = box.height
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    focal = Math.min(H, W * 1.55)
    horizon = H * 0.47
  }

  /* กี่พิกเซลของผนังเท่ากับหนึ่งเมตรที่เดิน */
  const pxPerMetre = () => focal / CONTENT_Z

  function draw({ distance = 0, minute = 0, ink, ground, lamp = 1 }) {
    if (!W) return
    const camX = distance / pxPerMetre()
    const bob = Math.sin((camX / 0.7) * Math.PI) * 0.011
    const eye = EYE + bob
    const cx = W / 2
    const sx = (x, z) => cx + (focal * (x - camX)) / z
    const sy = (h, z) => horizon + (focal * (eye - h)) / z
    const lampX = camX + LAMP_X

    const inkStyle = (a) => `rgb(${ink[0]} ${ink[1]} ${ink[2]} / ${a})`
    const groundStyle = `rgb(${ground[0]} ${ground[1]} ${ground[2]})`
    ctx.clearRect(0, 0, W, H)
    ctx.lineWidth = 1

    /* ต้นที่อยู่ในสายตา พร้อมมุมเทียบกับไฟ */
    const trees = []
    for (let k = 0; k < ROWS; k++) {
      const z = FIRST_ROW + k * ROW_GAP
      const half = ((W / 2) * z) / focal + 2
      const from = Math.floor((Math.min(camX - half, lampX - 1)) / TREE_GAP)
      const to = Math.ceil((camX + half) / TREE_GAP)
      for (let n = from; n <= to; n++) {
        const t = treeAt(n, k)
        const dx = t.x - lampX
        const dz = t.z - LAMP_Z
        t.dist = Math.hypot(dx, dz)
        t.phi = Math.atan2(dx, dz)
        t.half = Math.asin(Math.min(0.9, (t.r * 1.15) / t.dist))
        t.inBeam = t.phi > BEAM_FROM && t.phi < BEAM_TO
        trees.push(t)
      }
    }
    const casters = trees.filter((t) => t.phi > BEAM_FROM - 0.1 && t.phi < BEAM_TO + 0.1 && t.k < 5)
    const shaded = (phi, dist) =>
      casters.some((c) => c.dist < dist - 0.25 && Math.abs(c.phi - phi) < c.half)

    /* เส้นวัดระยะปลูกบนพื้น */
    ctx.beginPath()
    for (let k = 0; k < ROWS; k++) {
      const y = sy(0, FIRST_ROW + k * ROW_GAP)
      ctx.moveTo(0, y)
      ctx.lineTo(W, y)
    }
    const nearZ = (focal * eye) / (H - horizon)
    const reach = Math.ceil(((W / 2) * 24) / focal / TREE_GAP)
    const mid = Math.round(camX / TREE_GAP)
    for (let n = mid - reach; n <= mid + reach; n++) {
      ctx.moveTo(sx(n * TREE_GAP, nearZ), H)
      ctx.lineTo(sx(n * TREE_GAP, FIRST_ROW + (ROWS - 1) * ROW_GAP), sy(0, FIRST_ROW + (ROWS - 1) * ROW_GAP))
    }
    ctx.strokeStyle = inkStyle(0.1)
    ctx.stroke()

    /* ใบไม้แห้งบนพื้น เห็นเฉพาะตรงที่ไฟส่องถึงและไม่อยู่ในเงา */
    const tones = [[], [], [], []]
    for (const s of strokes) {
      const y = 3 + s.depth * (H - horizon)
      const z = (focal * eye) / y
      const span = ((W * z) / focal) * 1.15
      const x = camX + ((((s.x * span - camX) % span) + span) % span) - span / 2
      const dx = x - lampX
      const dz = z - LAMP_Z
      const phi = Math.atan2(dx, dz)
      const lit = lamp > 0.02 && phi > BEAM_FROM && phi < BEAM_TO
      const dist = Math.hypot(dx, dz)
      if (lit && shaded(phi, dist)) continue
      if (!lit && s.tone > 0.12) continue
      const bright = lit ? lamp * Math.max(0.16, 1 - dist / 30) : 0.18
      const level = Math.min(3, Math.floor(bright * 4 * (0.6 + s.tone * 0.5)))
      const px = sx(x, z)
      const len = Math.max(1.5, (focal * s.len) / z)
      tones[level].push(px, horizon + y, px + len, horizon + y + len * s.tilt * 0.5)
    }
    tones.forEach((list, level) => {
      if (!list.length) return
      ctx.beginPath()
      for (let i = 0; i < list.length; i += 4) {
        ctx.moveTo(list[i], list[i + 1])
        ctx.lineTo(list[i + 2], list[i + 3])
      }
      ctx.strokeStyle = inkStyle([0.16, 0.34, 0.56, 0.82][level])
      ctx.stroke()
    })

    /* ลำต้น จากไกลมาใกล้ */
    for (let k = ROWS - 1; k >= 0; k--) {
      const dim = 0.34 - k * 0.028
      for (const t of trees) {
        if (t.k !== k) continue
        const r = (focal * t.r) / t.z
        const base = sy(0, t.z)
        const x = sx(t.x, t.z)
        if (x < -r * 8 - 60 || x > W + r * 8 + 60) continue
        const top = sy(t.fork, t.z)
        const xTop = x + (focal * t.lean) / t.z
        const lit = t.inBeam && lamp > 0.02 && !shaded(t.phi, t.dist)

        /* ทาพื้นทับ เพื่อให้ต้นหน้าบังต้นหลัง */
        ctx.fillStyle = groundStyle
        ctx.beginPath()
        ctx.moveTo(x - r * 1.12, base)
        ctx.lineTo(xTop - r * 0.86, top)
        ctx.lineTo(xTop + r * 0.86, top)
        ctx.lineTo(x + r * 1.12, base)
        ctx.fill()

        ctx.beginPath()
        ctx.moveTo(x - r * 1.12, base)
        ctx.lineTo(xTop - r * 0.86, top)
        ctx.moveTo(x + r * 1.12, base)
        ctx.lineTo(xTop + r * 0.86, top)
        /* กิ่งหลัก */
        const limbs = 2 + Math.floor(hash(t.n, k, 6) * 2)
        for (let b = 0; b < limbs; b++) {
          const dir = (b - (limbs - 1) / 2) * 1.1 + (hash(t.n, k, 10 + b) - 0.5) * 0.5
          const rise = 1.5 + hash(t.n, k, 20 + b)
          const x1 = xTop + (focal * dir * 0.8) / t.z
          const y1 = sy(t.fork + rise, t.z)
          const x2 = xTop + (focal * dir * 1.9) / t.z
          const y2 = sy(t.fork + rise + 2.6, t.z)
          for (const side of [-1, 1]) {
            ctx.moveTo(xTop + side * r * 0.42 + dir * r * 0.4, top)
            ctx.lineTo(x1 + side * r * 0.32, y1)
            ctx.lineTo(x2 + side * r * 0.12, y2)
          }
        }
        ctx.strokeStyle = inkStyle(lit ? Math.max(dim, 0.9 * lamp * (1 - t.dist / 44)) : dim)
        ctx.stroke()

        if (r < 2.2) continue

        /* ลายเปลือกฝั่งที่โดนไฟ */
        if (lit) {
          const lines = Math.min(11, Math.round(r / 2.6))
          ctx.beginPath()
          for (let i = 0; i < lines; i++) {
            const u = -0.92 + (i / lines) * 1.25
            let y = base - hash(t.n * 31 + i, k, 30) * 14
            for (let j = 0; j < 9 && y > top; j++) {
              const len = (base - top) * (0.05 + hash(t.n * 31 + i, j, 31) * 0.12)
              ctx.moveTo(x + r * u, y)
              ctx.lineTo(x + r * u + (hash(i, j, 32) - 0.5) * 1.6, Math.max(top, y - len))
              y -= len + 3 + hash(t.n + i, j, 33) * 16
            }
          }
          ctx.strokeStyle = inkStyle(0.62 * lamp * (1 - t.dist / 40))
          ctx.stroke()
        }

        /* รอยกรีดของแถวหน้า: เป็นสีส้มหลัง 01:00 เพราะเพิ่งกรีด */
        if (k === 0) {
          const y = sy(1.15, t.z)
          const drop = r * 0.95 * 0.577
          const fresh = minute >= 420
          ctx.beginPath()
          ctx.moveTo(x - r * 0.95, y - drop)
          ctx.lineTo(x + r * 0.8, y + drop * 0.84)
          ctx.lineTo(x + r * 0.8, sy(0.86, t.z))
          ctx.strokeStyle = fresh ? (ink[0] > 128 ? '#D07A55' : '#A35236') : inkStyle(lit ? 0.7 : 0.3)
          ctx.lineWidth = fresh ? 2 : 1
          ctx.stroke()
          ctx.lineWidth = 1
        }
      }
    }
  }

  return { resize, draw, pxPerMetre }
}
