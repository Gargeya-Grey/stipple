import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { STILL_SVG } from './still'

const SCENE = 'stipple'

// Both modes are softened on purpose. Light: a grey-green ground with no near-white surface, and a deep green
// accent. Dark: a deep green-black ground and soft light text, about 13:1.
const { theme, problems } = makeColors({
  label: 'Stipple',
  roles: { accent: '#1E5B49', danger: '#B4472F', success: '#0B7A55', warning: '#9A6B12', pro: '#56679C' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#E9ECE6',
        'surface-1': '#EEF1EB',
        'surface-2': '#F5F7F2',
        'text-primary': '#121D19',
        'text-secondary': '#2D3A35',
        'text-muted': '#46544E',
      },
    },
    // makeColors sets a role's lightness itself, so the darker accent and warning name their stops. The other
    // roles and the git colors are darkened to hold their contrast on the darker surfaces.
    roles: {
      accent: { seed: '#0B6B4A', fillShade: 600, stops: { '100': '#B6DAC8', '250': '#6BA587', '600': '#08523A', '700': '#03422E' } },
      danger: '#A63F29',
      success: '#086B4A',
      warning: { seed: '#835A0C', stops: { '200': '#E0AD36' } },
      pro: '#4C5D93',
    },
    git: {
      added: '#086B4A',
      removed: '#A63F29',
      modified: '#89731C',
      merged: '#8060C3',
      closed: '#E6342B',
      conflicting: '#B15818',
      draft: '#686868',
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#101513',
        'surface-1': '#141A18',
        'surface-2': '#19211E',
        'surface-3': '#1E2723',
        'text-primary': '#DCE2DE',
        'text-secondary': '#BAC3BE',
        'text-muted': '#9EA9A3',
      },
    },
    roles: { accent: '#30996F', danger: '#DB8A72', success: '#30996F', warning: '#C9A25A', pro: '#93A2CF' },
    git: { added: '#30996F', removed: '#DB8A72' },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE, glass: { blur: 14 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    if (e.props.scene !== SCENE) {
      return next(e)
    }

    const { Shader, Svg } = $.ui.resolve(e)
    const still = <Svg source={STILL_SVG} alt="A forest built of characters, with a vermilion torii gate" isInteractive />

    if (Shader === undefined) {
      return still
    }

    return <Shader module="./field.ts">{still}</Shader>
  })
}
