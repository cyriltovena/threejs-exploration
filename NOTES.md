# Dev Notes

Scratch pad for ideas, observations, and todos while hacking on this project.

## Architecture

- The scene is driven by a Zustand store (`useGameStore`) that holds all tunables.
- Physics is handled by Rapier via `@dimforge/rapier3d-compat`.
- The HUD (`src/app/Hud.tsx`) reads directly from the store — no prop drilling needed.

## Ideas / TODOs

- [ ] Add a minimap showing boat position relative to wave origin.
- [ ] Experiment with screen-space reflections for the water surface.
- [ ] Profile shader performance on lower-end GPUs.
- [ ] Consider splitting the HUD into smaller sub-components for readability.

## Quick Commands

```bash
pnpm dev      # start local dev server
pnpm build    # production build
pnpm test     # run vitest suite
```

## Notes

Added 2026-06-24 by assistant — placeholder file for dev observations.
