import { FONT_FRAUNCES, FONT_FRAUNCES_ITALIC, FONT_INTER, FONT_SYMBOLS, FONT_SYMBOLS2 } from "./fonts.generated";

/** Styles for a report body. Used on the order page and inside the PDF document. */
export const REPORT_CSS = `
.ea-report{font-family:Inter,system-ui,sans-serif;color:#17163a;font-size:16.5px;line-height:1.66;counter-reset:sec}
.ea-report h1,.ea-report h2,.ea-report h3{font-family:Fraunces,Georgia,serif;margin:0}
.ea-report h1{font-size:3.3em;font-weight:440;line-height:.98;letter-spacing:-.03em}
.ea-report h2{font-size:2.05em;font-weight:440;line-height:1.08;letter-spacing:-.022em;margin:0 0 .7em;padding-top:.85em;border-top:1px solid #17163a;counter-increment:sec}
.ea-report h2::before{content:counter(sec,decimal-leading-zero);display:block;font-family:Inter,sans-serif;font-size:.34em;font-weight:600;letter-spacing:.2em;color:#b08535;margin-bottom:1.1em}
.ea-report h3{font-size:1.32em;font-weight:500;line-height:1.2;letter-spacing:-.01em;margin:1.4em 0 .35em}
.ea-report p{margin:0 0 .9em}
.ea-report .ea-head{margin:0 0 2.4em}
.ea-report .ea-brand{display:none}
.ea-report .ea-kicker{font-size:.72em;letter-spacing:.2em;text-transform:uppercase;color:#b08535;font-weight:600;margin:0 0 1.2em}
.ea-report .ea-sub{color:#6a6880;margin:.5em 0 0}
.ea-report .ea-sec{margin:0 0 2.6em}
.ea-report .ea-note{background:#f1ead9;border-left:2px solid #b08535;padding:.8em 1em;font-size:.93em}
.ea-report .ea-lead{font-family:Fraunces,Georgia,serif;font-size:1.32em;line-height:1.42;letter-spacing:-.008em;color:#17163a}
.ea-report .ea-sub.ea-lead{color:#17163a;margin-top:.7em}
.ea-report .ea-three{display:grid;grid-template-columns:repeat(3,1fr);margin:1.6em 0 0;border-top:1px solid #17163a;border-bottom:1px solid #17163a}
.ea-report .ea-three div{padding:.9em .9em .9em 0;border-left:1px solid #d9d2c0;padding-left:.9em}
.ea-report .ea-three div:first-child{border-left:0;padding-left:0}
.ea-report .ea-three b{display:block;font-family:Fraunces,Georgia,serif;font-size:1.45em;font-weight:460;letter-spacing:-.015em;line-height:1.15}
.ea-report .ea-three span{display:block;font-size:.68em;letter-spacing:.18em;text-transform:uppercase;color:#6a6880;font-weight:600;margin-bottom:.5em}
.ea-report .ea-three b span{display:inline;font-size:.8em;letter-spacing:0;text-transform:none;color:#b08535;font-weight:400;margin:0}
.ea-report .ea-glyph{font-family:'EA Symbols','EA Symbols 2',sans-serif;font-weight:400}
.ea-report .ea-card{border-top:1px solid #d9d2c0;padding:1.2em 0 .5em;margin:0}
.ea-report .ea-card:first-of-type{border-top:0;padding-top:0}
.ea-report .ea-card h3{margin-top:0;font-size:1.55em;font-weight:460;letter-spacing:-.018em}
.ea-report .ea-meta{font-size:.86em;color:#6a6880;margin:0 0 .6em}
.ea-report .ea-advice{font-family:Fraunces,Georgia,serif;font-style:italic;font-size:1.22em;line-height:1.4;border-left:2px solid #b08535;padding:.1em 0 .1em .85em;margin:.9em 0 1em}
.ea-report .ea-label{display:block;font-family:Inter,sans-serif;font-style:normal;font-size:.56em;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#b08535;margin-bottom:.45em}
.ea-report .ea-remedy{background:#f1ead9;padding:.85em 1em;margin:.9em 0 1em;font-size:.97em;border-radius:2px}
.ea-report .ea-remedy .ea-label{font-size:.7em}
.ea-report .ea-big{font-family:Fraunces,Georgia,serif;font-size:4.6em;font-weight:420;line-height:1;letter-spacing:-.04em;margin:.1em 0 .15em}
.ea-report .ea-tag{display:inline-block;font-size:.66em;font-weight:600;letter-spacing:.16em;text-transform:uppercase;padding:.3em .8em;border:1px solid #17163a;border-radius:99px;margin-right:.6em;vertical-align:middle}
.ea-report .ea-tag.go{background:#17163a;color:#fbf8f1}
.ea-report .ea-tag.wait{border-color:#b08535;color:#8a6722}
.ea-report .ea-month{border-top:1px solid #d9d2c0;padding:1.3em 0 .2em}
.ea-report .ea-month h3{margin:0 0 .5em;font-size:1.7em;font-weight:440;letter-spacing:-.02em}
.ea-report .ea-figure{margin:1.6em auto;max-width:440px}
.ea-report .ea-figure.wide{max-width:none}
.ea-report .ea-figure svg{display:block;width:100%;height:auto}
.ea-report .ea-figure figcaption{font-size:.72em;letter-spacing:.14em;text-transform:uppercase;color:#6a6880;margin-top:.9em;text-align:center}
.ea-report table{width:100%;border-collapse:collapse;font-size:.93em;margin:.4em 0 1em}
.ea-report th{font-size:.72em;letter-spacing:.16em;text-transform:uppercase;color:#6a6880;text-align:left;font-weight:600;padding:.5em .5em;border-bottom:1px solid #17163a}
.ea-report td{padding:.55em .5em;border-bottom:1px solid #e3dccb;vertical-align:top}
.ea-report .ea-bar{height:3px;background:#e3dccb;overflow:hidden;margin:.5em 0 .8em}
.ea-report .ea-bar i{display:block;height:100%;background:#17163a}
.ea-report .ea-score{display:flex;justify-content:space-between;align-items:baseline;gap:1em}
.ea-report .ea-score b{font-family:Fraunces,Georgia,serif;font-size:1.9em;font-weight:440;letter-spacing:-.02em}
.ea-report ul{margin:0 0 .9em;padding-left:1.2em}
.ea-report li{margin:0 0 .4em}
.ea-report .ea-pair{display:grid;grid-template-columns:1fr 1fr;gap:1em}
.ea-report .ea-disclaimer{font-size:.82em;color:#6a6880;border-top:1px solid #d9d2c0;padding-top:1em;margin-top:2.4em}
@media (max-width:520px){.ea-report{font-size:16px}.ea-report .ea-lead{font-size:1.16em}.ea-report h1{font-size:2.5em}.ea-report h2{font-size:1.7em}.ea-report .ea-three{grid-template-columns:1fr}.ea-report .ea-three div{border-left:0;padding-left:0;border-top:1px solid #d9d2c0}.ea-report .ea-three div:first-child{border-top:0}.ea-report .ea-pair{grid-template-columns:1fr}}
`;

const face = (family: string, data: string, weight: string) =>
  `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${data}) format('woff2');font-weight:${weight};font-style:normal}`;

/** Extra rules for the printed document: embedded fonts, page size and a cover. */
export const PRINT_CSS = `
${face("Fraunces", FONT_FRAUNCES, "100 900")}
${face("Fraunces", FONT_FRAUNCES_ITALIC, "100 900").replace("font-style:normal", "font-style:italic")}
${face("Inter", FONT_INTER, "100 900")}
${face("EA Symbols", FONT_SYMBOLS, "400")}
${face("EA Symbols 2", FONT_SYMBOLS2, "400")}
@page{size:A4;margin:19mm 19mm 21mm}
html,body{margin:0;padding:0;background:#fff}
body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.ea-report{font-size:10.4pt}
.ea-report .ea-head{min-height:240mm;display:flex;flex-direction:column;break-after:page;margin:0}
.ea-report .ea-head h1{font-size:46pt}
.ea-report .ea-brand{display:block;font-family:Fraunces,Georgia,serif;font-size:13pt;letter-spacing:.06em;margin:0 0 30mm}
.ea-report .ea-head .ea-figure{margin:auto auto 0;max-width:118mm;width:100%}
.ea-report .ea-head .ea-figure.wide{max-width:132mm}
.ea-report .ea-head .ea-three{margin-top:10mm}
.ea-report h2,.ea-report h3{break-after:avoid;break-inside:avoid}
.ea-report h2+p{break-after:avoid}
.ea-report .ea-card h3,.ea-report .ea-card .ea-meta{break-after:avoid}
.ea-report .ea-advice,.ea-report .ea-remedy{break-inside:avoid}
.ea-report p{orphans:3;widows:3}
`;
