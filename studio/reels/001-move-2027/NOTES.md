# Reel 001: Is 2027 your year to move to Europe?

28.4 s, 1080x1920, 30 fps, no sound (add audio in Instagram when posting).

Every number comes from the site's own result for the sample chart (`SAMPLE_INDIA` in `src/lib/sample.ts`):
score 70, band Strong, push months Jan, Mar to May, Jul to Sep, Nov, Dec, best-fit cities Turku 71,
Klaipėda 70, Tampere 70, Warsaw 70. `assets/wheel.svg` and `assets/map.svg` are the real chart wheel and
map drawn by `src/lib/reports/svg.ts`. If the engine or the sample changes, regenerate them and update the
numbers in `index.html`.

Render, from this folder:

```bash
. ../../bin/env.sh
hyperframes check --safe-zone reels
hyperframes render -o ../../out/reel-001-move-2027.mp4 -q high
```
