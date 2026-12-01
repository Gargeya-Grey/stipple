import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'

// WCAG relative luminance and contrast ratio of two six-digit hex colors.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => {
    const s = parseInt(hex.slice(i, i + 2), 16) / 255

    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)

  return (hi! + 0.05) / (lo! + 0.05)
}

const start = async ($: any, on: any) => {
  const seen: { look?: ThemeSetArgs; toasts: unknown[] } = { toasts: [] }
  on('theme.set', (_: unknown, e: ThemeSetArgs) => {
    seen.look = e

    return { value: { isDrawn: true } }
  })
  on('ui.toast', (_: unknown, e: unknown) => {
    seen.toasts.push(e)

    return { value: undefined }
  })
  on('session.start', (_: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  return seen
}

const inputs = (look: ThemeSetArgs | undefined, mode: 'light' | 'dark') =>
  (look!.colors as any).inputs[mode] as Record<string, string>

// The light surfaces: cards and the prompt box, the main pane and sidebar, the page.
const SURFACES = ['gray-0', 'gray-10', 'gray-20']

test('Desktop accepts the whole theme', async ($, on) => {
  const { look, toasts } = await start($, on)

  expect(look?.backdrop).toEqual({ scene: 'stipple', glass: { blur: 14 } })
  expect(toasts).toEqual([])
})

test('no light surface color is near white', async ($, on) => {
  const light = inputs((await start($, on)).look, 'light')

  for (const name of SURFACES) {
    expect({ name, soft: luminance(light[name]!) < 0.93 }).toEqual({ name, soft: true })
  }
})

test('light text and accent stand out from every light surface', async ($, on) => {
  const light = inputs((await start($, on)).look, 'light')
  // [ink, lowest ratio against any surface]
  const floors: [string, number][] = [
    ['gray-900', 7],
    ['gray-400', 4.5],
    ['role-accent-600', 6.5],
    ['role-accent-fill', 6.5],
    ['role-accent-100', 1.25],
  ]

  for (const [ink, floor] of floors) {
    for (const name of SURFACES) {
      expect({ ink, name, enough: ratio(light[ink]!, light[name]!) >= floor }).toEqual({ ink, name, enough: true })
    }
  }
  expect(ratio(light['role-accent-on']!, light['role-accent-fill']!) >= 4.5).toBe(true)
})

test('tinted backgrounds show against the main pane and the cards', async ($, on) => {
  const light = inputs((await start($, on)).look, 'light')
  // role-accent-50 is the faint highlight of a selected card; each 100 stop is a role's tinted background.
  const floors: [string, number][] = [
    ['role-accent-50', 1.1],
    ['role-accent-100', 1.25],
    ['role-danger-100', 1.25],
    ['role-success-100', 1.25],
    ['role-warning-100', 1.25],
    ['role-pro-100', 1.25],
  ]

  for (const [tint, floor] of floors) {
    for (const name of ['gray-0', 'gray-10']) {
      expect({ tint, name, enough: ratio(light[tint]!, light[name]!) >= floor }).toEqual({ tint, name, enough: true })
    }
  }
})

// The app lays a fixed 50% white over a text field, and a theme cannot set that layer.
test('a text field on a card stays short of white', async ($, on) => {
  const light = inputs((await start($, on)).look, 'light')
  const field = '#' + [1, 3, 5].map(i => Math.round((parseInt(light['gray-0']!.slice(i, i + 2), 16) + 255) / 2).toString(16).padStart(2, '0')).join('')

  expect(luminance(field) < 0.97).toBe(true)
})

test('dark mode keeps its ground and text', async ($, on) => {
  const dark = inputs((await start($, on)).look, 'dark')

  expect([dark['gray-900'], dark['gray-50']]).toEqual(['#101513', '#dce2de'])
})

test('the still picture paints the same light ground as the page', async ($, on) => {
  const light = inputs((await start($, on)).look, 'light')

  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ plugin: 'stipple', surface, component: 'Backdrop', props: { scene: 'stipple', plugin: 'stipple', glass: false } })
    const still = await ui.find({ type: 'Svg' })
    const ground = String((still as any)?.props.source).match(/\.ground \{ fill: (#[0-9A-Fa-f]{6}); \}/)?.[1]

    expect(ground?.toLowerCase()).toBe(light['gray-20'])
    await ui.unmount()
  }
})
