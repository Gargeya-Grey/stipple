# Palette

## Sub-features

- Light mode: soft grey-green surfaces (none near white), dark ink, a deep green accent and a visible accent tint.
- Dark mode: a green-black ground with soft light text.

## How to get to it (user POV)

Install the mod, restart the Claude desktop app, open a Code session. The app's appearance setting picks light or dark.

## Driving it with the mod test kit

`claude plugin test .` checks the captured theme: Desktop accepts it, no light surface has a luminance of 0.93 or more, and each ink keeps its contrast floor against every light surface.

## Gotchas

- `makeColors` sets the lightness of a role color itself. A darker accent needs `fillShade` and `stops`, not only a new seed.
- The main pane paints close to `surface-1`, and the prompt box close to `gray-0`, not close to `surface-0` (measured from a screenshot on 2026-12-01).
- A darker light surface lowers the contrast of the stock git status colors. Set them in `light.git` too.
