import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Include both Vite's content-hashed bundles and the icons / manifest copied from public.
function offlineGame() {
  return {
    name: 'offline-game',
    apply: 'build',
    writeBundle({ dir }) {
      const worker = readFileSync(new URL('./sw.js', import.meta.url), 'utf8')
      const hash = createHash('sha256').update(worker)
      const files = readdirSync(dir, { recursive: true })
        .filter(file => /\.(html|js|css|woff2?|png|webp|svg|jpe?g|webmanifest|md|txt)$/.test(file) && file !== 'sw.js')
        .sort()
      for (const file of files) {
        hash.update(file).update(readFileSync(join(dir, file)))
      }
      const urls = files.map(file => file.replaceAll('\\', '/'))
      const version = hash.digest('hex').slice(0, 16)
      writeFileSync(join(dir, 'sw.js'), worker
        .replace('__VERSION__', version)
        .replace("'__FILES__'", () => JSON.stringify(urls)))
    },
  }
}

export default defineConfig({
  base: './',
  build: { license: { fileName: 'licenses.md' } },
  plugins: [react(), offlineGame()],
})
