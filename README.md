# Boat Drift Three.js Exploration

A learning-focused game prototype built with React Three Fiber, Three.js, and Rapier physics.

## Features

- Free-roam arcade boat controls
- Custom gerstner-style ocean shader with animated waves and fresnel highlights
- Rapier rigid-body movement with buoyancy-like wave following
- Stylized sky and post-processing stack (bloom, vignette, film grain)
- Modular codebase (`config`, `state`, `systems`, `features`, `shaders`)
- Strict TypeScript, ESLint, Prettier, and Vitest coverage for core systems

## Controls

- `W / S`: throttle forward / reverse
- `A / D`: steer
- `Space`: brake
- `Shift`: short boost
- `Right mouse drag`: orbit camera
- `Mouse wheel`: zoom camera
- `R`: reset boat
- `1 / 2 / 3`: switch sea state (calm / normal / storm)
- `[` / `]`: decrease / increase drive tuning
- `-` / `=`: decrease / increase water motion tuning
- `Q / E`: decrease / increase wave amplitude tuning
- `Z / C`: decrease / increase wave speed tuning
- `V / B`: decrease / increase wave choppiness tuning
- `N / M`: decrease / increase wave spread tuning
- `, / .`: decrease / increase wave chaos tuning
- `0` or `X`: reset all tuning to defaults
- `P`: pause boat controller updates
- `H`: toggle HUD
- `F`: toggle water wireframe
- `` ` ``: toggle physics debug rendering

## Tech Stack

- React 19
- Three.js 0.183
- @react-three/fiber + @react-three/drei
- @react-three/rapier
- @react-three/postprocessing
- Zustand
- Vite + TypeScript + Vitest

## Scripts

```bash
pnpm dev
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm preview
```

## Project Structure

```text
src/
  app/          # App shell, HUD, input wiring
  game/
    config/     # Game constants and tuning
    features/   # R3F scene components
    shaders/    # GLSL shader sources
    state/      # Zustand store
    systems/    # Input, camera, waves, boat control logic
    utils/      # Shared math helpers
  test/         # Vitest setup
```
