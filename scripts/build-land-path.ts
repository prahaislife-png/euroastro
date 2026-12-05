// Writes public/map/land.txt: the Europe outline as SVG path data in map coordinates.
// Re-run after scripts/build-map.mjs: npx tsx scripts/build-land-path.ts
import { writeFileSync } from "node:fs";
import { europeLandPath, europeMapSvg } from "../src/lib/reports/svg";
import { buildChart } from "../src/lib/engine/chart";
import { SAMPLE_A } from "../src/lib/sample";

writeFileSync(new URL("../public/map/land.txt", import.meta.url), europeLandPath());
// The sample map on the home page, as a file so it is not part of the page's HTML.
writeFileSync(new URL("../public/map/sample.svg", import.meta.url), europeMapSvg(buildChart(SAMPLE_A), [], "Sample map", "dark", false));
console.log("land path and sample map written");
