# Moving backdrop

## Sub-features

- Falling leaves, fireflies, wind, a climber on the stairs, and a lantern at the pointer.
- The same light ground as the page.

## How to get to it (user POV)

Open a session in the desktop app. Look at the margins beside the conversation and move the pointer there.

## Driving it with the mod test kit

The kit cannot run the shader. `claude plugin validate .` reads the module, and `check-ground.mjs` checks the ground color. Motion needs a person who looks at the app.

## Gotchas

- `hooks/field.ts` draws the same climb as `tools/art.mjs`. Change both together.
- `field.ts` reads light or dark from the top-left pixel of the still picture. A very dark light ground would read as night.
- The app's frosted glass prints faint vertical lines in dark mode. Only `glass: false` removes them, and that cuts the scene at the prompt box.
