// Checks that the three places that paint the light ground agree with the theme's page color.
// Run from the mod folder: node .agents/skills/verify-stipple/check-ground.mjs
import { readFileSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')
const find = (path, pattern) => {
  const match = read(path).match(pattern)
  if (!match) throw new Error(`${path}: no match for ${pattern}`)
  return match
}

const page = find('hooks/register.tsx', /light:[\s\S]*?'surface-0': '(#[0-9A-Fa-f]{6})'/)[1].toUpperCase()
const build = find('tools/build.mjs', /'\.ground \{ fill: (#[0-9A-Fa-f]{6}); \}'/)[1].toUpperCase()
const still = find('hooks/still.ts', /\.ground \{ fill: (#[0-9A-Fa-f]{6}); \}/)[1].toUpperCase()
// The shader writes the ground as shares of 1: mix(dark, light, day).
const parts = find('hooks/field.ts', /const paper = vec3\(mix\(vec3\([^)]*\), vec3\(([^)]*)\), day\)\)/)[1]
const shader = '#' + parts.split(',').map(n => Math.round(Number(n) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()

const all = { 'register.tsx surface-0': page, 'build.mjs .ground': build, 'still.ts .ground': still, 'field.ts paper': shader }
for (const [name, value] of Object.entries(all)) console.log(`${value === page ? 'PASS' : 'FAIL'} ${name} ${value}`)
process.exit(Object.values(all).every(value => value === page) ? 0 : 1)
