/* ภาพจริงจาก public/photos เท่านั้น
   ถ้ายังไม่มีไฟล์ จะเป็นกรอบสีเทาเปลือกไม้ พร้อมชื่อไฟล์ที่ต้องใส่ */
import found from 'virtual:photos'

export const photoUrl = (photo) =>
  found[photo.file] ? `${import.meta.env.BASE_URL}photos/${found[photo.file]}` : null

export function FileTag({ photo }) {
  return (
    <p className="file-tag">
      <span>ยังไม่มีภาพ ใส่ไฟล์ที่</span>
      <code>
        public/photos/
        <wbr />
        <span className="phrase">{photo.file}.jpg</span>
      </code>
      {photo.hint && <span>ใช้ {photo.hint} จากชุดแรกได้</span>}
      {photo.note && <span>{photo.note}</span>}
    </p>
  )
}

export function Photo({ photo, className = '' }) {
  const url = photoUrl(photo)
  if (url) return <img className={`photo ${className}`} src={url} alt={photo.alt} decoding="async" />
  return (
    <div className={`photo photo-missing ${className}`} role="img" aria-label={`ยังไม่มีภาพ ${photo.alt}`}>
      <FileTag photo={photo} />
    </div>
  )
}
