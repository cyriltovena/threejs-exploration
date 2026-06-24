# Dev Notes

Quick scratchpad for development observations and ideas.

## Performance
- Ocean shader runs well at 60 fps on mid-range hardware; consider LOD for very large world bounds.
- `WorldDecor` spawning could be deferred after first frame to reduce initial load time.

## Gameplay Ideas
- Add a simple lap / checkpoint system to give the boat a goal.
- Wind direction indicator in the HUD would be a nice touch.
- Expose `boatTuning.maxSpeed` in a debug panel so designers can iterate without recompiling.

## Known Quirks
- Camera jitter is noticeable at extreme pitch angles near `maxPitch`; may need clamping tweak.
- Resetting the boat (`reset` input) can occasionally leave residual angular velocity.

## Useful Commands
```bash
pnpm dev       # start Vite dev server
pnpm build     # production build
pnpm test      # run Vitest unit tests
```
