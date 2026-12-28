import { readdirSync, mkdirSync } from 'node:fs'
import { resolve, parse } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* อ่านรายชื่อภาพใน public/photos ให้หน้าเว็บรู้ว่าภาพไหนมีแล้ว
   วางไฟล์เพิ่มตอนเปิด npm run dev อยู่ หน้าเว็บจะโหลดใหม่เอง */
function photoList() {
  const id = 'virtual:photos'
  const dir = resolve(import.meta.dirname, 'public/photos')
  const isPhoto = (file) => /\.(jpe?g|png|webp|avif)$/i.test(file)
  return {
    name: 'krukreed-photo-list',
    resolveId: (source) => (source === id ? '\0' + id : null),
    load(source) {
      if (source !== '\0' + id) return null
      mkdirSync(dir, { recursive: true })
      const found = {}
      for (const file of readdirSync(dir).filter(isPhoto)) found[parse(file).name] = file
      return `export default ${JSON.stringify(found)}`
    },
    configureServer(server) {
      server.watcher.add(dir)
      const reload = (file) => {
        if (!isPhoto(file) || !resolve(file).startsWith(dir)) return
        const mod = server.moduleGraph.getModuleById('\0' + id)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', reload)
      server.watcher.on('unlink', reload)
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), photoList()],
})
