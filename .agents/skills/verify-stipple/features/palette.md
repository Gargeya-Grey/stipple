# Palette

## Sub-features

- Light mode: soft grey-green surfaces (no surface color near white), dark ink, a deep green accent and a visible accent tint.
- Dark mode: a green-black ground with soft light text.

## How to get to it (user POV)

Install the mod, restart the Claude desktop app, open a Code session. The app's appearance setting picks light or dark.

## Driving it with the mod test kit

`claude plugin test .` checks the captured theme: Desktop accepts it, no light surface color has a luminance of 0.93 or more, tinted backgrounds show against the main pane and the cards, and each ink keeps its contrast floor against every light surface.

## Gotchas

- `makeColors` sets the lightness of a role color itself. A darker accent needs `fillShade` and `stops`, not only a new seed.
- The main pane paints close to `surface-1`, and the prompt box close to `gray-0`, not close to `surface-0` (measured from a screenshot on 2026-12-01).
- A darker light surface lowers the contrast of the stock git status colors. Set them in `light.git` too.
- The app lays a fixed 50% white over a text field (`fill-field`), and a theme cannot set it. A field on a card paints about `#FAFBF9`.
- A darker surface also brings every tinted background closer to it. Check `role-accent-50` and each role's 100 stop.
