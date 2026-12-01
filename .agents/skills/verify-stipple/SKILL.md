---
name: verify-stipple
description: Prove a change to the Stipple theme mod (palette, still picture, shader backdrop) with the mod test kit, build, validate and a rendered preview. Use after any change in hooks/ or tools/.
---

# Verify Stipple

Stipple is a theme mod for the Claude desktop app. A user sees three things: the palette in light and dark mode, the still picture, and the moving backdrop. Run every command from the mod folder.

## Launch

There is no server. The build rewrites `hooks/still.ts` and the generated block of `hooks/field.ts`, so look first:

```
git status --short hooks/
```

If either file has a change you did not make, stop and ask whose it is. Otherwise build once, so the generated files match their source:

```
node tools/build.mjs
```

Ready when it prints `glyphs 32, torii rows ..., still ... characters`.

## Doctor

Read-only. Run it first when anything looks wrong:

```
claude plugin validate .
git status --short
```

Healthy: `Validation passed` (warnings about the marketplace manifest and the hooks module are normal), and no change you did not make.

## Drive

```
claude plugin test .
node .agents/skills/verify-stipple/check-ground.mjs
```

- `claude plugin test` runs `tests/theme.test.ts` against the engine: it starts a session, captures the theme the mod sets, and mounts the backdrop.
- `check-ground.mjs` compares the light ground in `register.tsx`, `build.mjs`, `still.ts` and `field.ts`. The tests cannot read `field.ts`, so this is the only check of the shader's ground.

A new user-visible promise gets a test in `tests/theme.test.ts`.

## Evidence

Save the output of both Drive commands. For anything a user sees, also save a screenshot of the still picture in light mode, in a scratch folder outside the repository:

In PowerShell, with `$scratch` set to that folder (Edge is not on `PATH`, and its own profile keeps it apart from an open Edge window):

```
node .agents/skills/verify-stipple/preview.mjs $scratch
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
Start-Process -Wait $edge -ArgumentList '--headless=new', '--force-device-scale-factor=1', '--window-size=1512,945', "--user-data-dir=`"$scratch\edge-profile`"", "--screenshot=`"$scratch\still-light.png`"", "`"$scratch\still-light.svg`""
```

The tests and the preview do not paint the app. The frosted-glass layer, the prompt box and the moving shader are proven only by a person who looks at the desktop app after the release. Say so in every report until that is done.

## Cleanup

Nothing keeps running. `node tools/build.mjs` rewrites `hooks/field.ts` and `hooks/still.ts` in place; keep those changes only if their source changed. Delete scratch files you made, and keep the screenshot until the user has seen it.

## Features

[features/README.md](features/README.md) maps each feature to its proof.
