// Writes the still picture as still-light.svg and still-dark.svg, so a headless browser can screenshot either mode
// whatever the system setting is.
// Run from the mod folder: node .agents/skills/verify-stipple/preview.mjs <output folder>
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const out = process.argv[2]
if (!out) throw new Error('give an output folder')
const source = readFileSync('hooks/still.ts', 'utf8').match(/export const STILL_SVG = (".*")\r?\n/)
if (!source) throw new Error('hooks/still.ts has no STILL_SVG')
const svg = JSON.parse(source[1]).replace('<svg ', '<svg width="1512" height="945" ')
const dark = /\n@media \(prefers-color-scheme: dark\) \{\n([\s\S]*?)\n\}(?=<\/style>)/
if (!dark.test(svg)) throw new Error('the still has no dark block')
for (const [mode, rules] of [['light', ''], ['dark', '\n$1']]) {
  const file = resolve(join(out, `still-${mode}.svg`))
  writeFileSync(file, svg.replace(dark, rules))
  console.log(file)
}
