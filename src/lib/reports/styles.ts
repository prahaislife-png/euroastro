import { FONT_FRAUNCES, FONT_INTER, FONT_SYMBOLS, FONT_SYMBOLS2 } from "./fonts.generated";

/** Styles for a report body. Used on the order page and inside the PDF document. */
export const REPORT_CSS = `
.ea-report{font-family:Inter,system-ui,sans-serif;color:#17163a;font-size:16px;line-height:1.62}
.ea-report h1,.ea-report h2,.ea-report h3{font-family:Fraunces,Georgia,serif;font-weight:560;line-height:1.2;margin:0}
.ea-report h1{font-size:2.3em;letter-spacing:-.01em}
.ea-report h2{font-size:1.55em;margin:0 0 .6em;padding-top:.3em;border-top:2px solid #17163a}
.ea-report h3{font-size:1.15em;margin:1.3em 0 .35em}
.ea-report p{margin:0 0 .85em}
.ea-report .ea-head{margin:0 0 1.6em}
.ea-report .ea-brand{display:none}
.ea-report .ea-kicker{font-size:.78em;letter-spacing:.14em;text-transform:uppercase;color:#b08535;font-weight:600;margin:0 0 .5em}
.ea-report .ea-sub{color:#6a6880;margin:.4em 0 0}
.ea-report .ea-sec{margin:0 0 2.2em}
.ea-report .ea-note{background:#f1ead9;border-left:3px solid #b08535;padding:.7em .9em;font-size:.93em;border-radius:0 6px 6px 0}
.ea-report .ea-lead{font-size:1.08em}
.ea-report .ea-three{display:grid;grid-template-columns:repeat(3,1fr);gap:.7em;margin:1em 0 0}
.ea-report .ea-three div{background:#fffdf8;border:1px solid #ddd6c4;border-radius:10px;padding:.8em .9em}
.ea-report .ea-three b{display:block;font-family:Fraunces,Georgia,serif;font-size:1.15em;font-weight:560}
.ea-report .ea-three span{font-size:.78em;letter-spacing:.1em;text-transform:uppercase;color:#6a6880}
.ea-report .ea-glyph{font-family:'EA Symbols','EA Symbols 2',sans-serif;font-weight:400}
.ea-report .ea-card{background:#fffdf8;border:1px solid #ddd6c4;border-radius:10px;padding:1em 1.1em;margin:0 0 .9em;break-inside:avoid}
.ea-report .ea-card h3{margin-top:0}
.ea-report .ea-meta{font-size:.88em;color:#6a6880;margin:0 0 .5em}
.ea-report .ea-advice{font-weight:600}
.ea-report .ea-month{break-inside:avoid;border-top:1px solid #ddd6c4;padding:.9em 0 .1em}
.ea-report .ea-month h3{margin:0 0 .4em;font-size:1.25em}
.ea-report .ea-figure{margin:1.2em auto;max-width:440px}
.ea-report .ea-figure.wide{max-width:none}
.ea-report .ea-figure svg{display:block;width:100%;height:auto}
.ea-report .ea-figure figcaption{font-size:.82em;color:#6a6880;margin-top:.5em;text-align:center}
.ea-report table{width:100%;border-collapse:collapse;font-size:.93em;margin:.4em 0 1em}
.ea-report th{font-size:.78em;letter-spacing:.08em;text-transform:uppercase;color:#6a6880;text-align:left;font-weight:600;padding:.4em .5em;border-bottom:1px solid #17163a}
.ea-report td{padding:.45em .5em;border-bottom:1px solid #e6dfcd;vertical-align:top}
.ea-report .ea-bar{height:8px;background:#e6dfcd;border-radius:4px;overflow:hidden;margin:.3em 0 .6em}
.ea-report .ea-bar i{display:block;height:100%;border-radius:4px;background:#17163a}
.ea-report .ea-score{display:flex;justify-content:space-between;align-items:baseline;gap:1em}
.ea-report .ea-score b{font-family:Fraunces,Georgia,serif;font-size:1.3em}
.ea-report .ea-tag{display:inline-block;font-size:.76em;font-weight:600;letter-spacing:.06em;text-transform:uppercase;border-radius:99px;padding:.15em .7em;color:#fff;margin-right:.4em}
.ea-report ul{margin:0 0 .9em;padding-left:1.2em}
.ea-report li{margin:0 0 .35em}
.ea-report .ea-disclaimer{font-size:.84em;color:#6a6880;border-top:1px solid #ddd6c4;padding-top:.9em;margin-top:2em}
@media (max-width:520px){.ea-report .ea-three{grid-template-columns:1fr}.ea-report h1{font-size:1.9em}}
`;

const face = (family: string, data: string, weight: string) =>
  `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${data}) format('woff2');font-weight:${weight};font-style:normal}`;

/** Extra rules for the printed document: embedded fonts, page size and a cover. */
export const PRINT_CSS = `
${face("Fraunces", FONT_FRAUNCES, "100 900")}
${face("Inter", FONT_INTER, "100 900")}
${face("EA Symbols", FONT_SYMBOLS, "400")}
${face("EA Symbols 2", FONT_SYMBOLS2, "400")}
@page{size:A4;margin:18mm 17mm 20mm}
html,body{margin:0;padding:0;background:#fff}
body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.ea-report{font-size:10.6pt}
.ea-report .ea-head{min-height:238mm;display:flex;flex-direction:column;justify-content:center;break-after:page;margin:0}
.ea-report .ea-head h1{font-size:34pt}
.ea-report .ea-brand{display:block;font-family:Fraunces,Georgia,serif;font-size:13pt;letter-spacing:.08em;margin:0 0 28mm}
.ea-report h2{break-after:avoid}
.ea-report h3{break-after:avoid}
.ea-report h2+p{break-after:avoid}
.ea-report .ea-card{break-inside:auto;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.ea-report .ea-card h3,.ea-report .ea-card .ea-meta{break-after:avoid}
.ea-report .ea-month{break-inside:auto}
.ea-report p{orphans:3;widows:3}
`;
