# Still picture

## Sub-features

- The forest and the three gates drawn as glyphs, in light and dark.
- The same ground color as the page.

## How to get to it (user POV)

The app shows it where the shader does not play.

## Driving it with the mod test kit

`claude plugin test .` mounts the backdrop on `desktop` and `mobile` and compares the SVG's light ground with the page color. `preview.mjs` plus a headless screenshot shows the picture.

## Gotchas

- `hooks/still.ts` is generated. Edit `tools/build.mjs`, then run it.
- The SVG must stay under 131,072 characters. The build stops if it does not.
