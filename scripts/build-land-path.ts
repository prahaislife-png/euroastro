// Writes public/map/land.txt: the Europe outline as SVG path data in map coordinates.
// Re-run after scripts/build-map.mjs: npx tsx scripts/build-land-path.ts
import { writeFileSync } from "node:fs";
import { europeLandPath } from "../src/lib/reports/svg";

writeFileSync(new URL("../public/map/land.txt", import.meta.url), europeLandPath());
console.log("land path written");
