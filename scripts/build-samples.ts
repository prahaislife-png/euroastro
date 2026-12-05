// Writes the sample report PDFs to public/samples/. Re-run after changing report texts:
//   CHROMIUM_PATH=/path/to/chromium npx tsx scripts/build-samples.ts
import { writeFileSync } from "node:fs";
import { htmlToPdf } from "../src/lib/pdf";
import { wrapReportDocument } from "../src/lib/reports";
import { SAMPLE_REPORTS, sampleReport } from "../src/lib/sample";

(async () => {
  for (const report of SAMPLE_REPORTS) {
    const pdf = await htmlToPdf(wrapReportDocument(sampleReport(report, "en"), "en"));
    writeFileSync(new URL(`../public/samples/euroastro-sample-${report}.pdf`, import.meta.url), pdf);
    console.log(report, pdf.length, "bytes");
  }
})().catch((err) => { console.error(err); process.exit(1); });
