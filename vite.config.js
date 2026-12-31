import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'

// Keep the browser runtime paired with the installed MediaPipe version.
const source = 'node_modules/@mediapipe/tasks-vision/wasm'
mkdirSync('public/wasm', { recursive: true })
for (const file of readdirSync(source)) {
  if (/^vision_wasm_.*\.(js|wasm)$/.test(file)) {
    copyFileSync(join(source, file), join('public/wasm', file))
  }
}

export default defineConfig({ base: './' })
