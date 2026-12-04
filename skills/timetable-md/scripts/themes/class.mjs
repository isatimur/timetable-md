// Class: the planner on the classroom wall. Bright pastel subject tints,
// thick ink outlines with a hard offset shadow, a marker-pen headline.

export default {
  id: 'class',
  label: 'Class planner',
  mood: 'School and gym planner: pastel subject tints, thick ink outlines, hard shadows, a marker-pen headline.',
  fonts: ['Lexend:wght@400;500;600;700;800', 'Caveat+Brush'],
  css: `
.theme-class{--ink:#1c1b3a;--paper:#f6f7ff;--accent:#3b4cca;--muted:#5a5c80;--rule:#c9cbe6;--line:#1c1b3a;--band:#fff;--lw:.34em;--marker:#ffe14d;
  --t0:#bff0d8;--t1:#fff08a;--t2:#bddcff;--t3:#ffc9d6;--t4:#dccdff;--t5:#ffd7b0;--t6:#b8eeee;--t7:#e1f3a8;
  background:var(--paper);color:var(--ink);font-family:Lexend,"Trebuchet MS",Arial,"Noto Sans Hebrew","Noto Sans Arabic",sans-serif}
.theme-class .hd{padding-bottom:.4em}
.theme-class .kicker{display:block;width:max-content;max-width:100%;font-weight:700;font-size:.78em;letter-spacing:.1em;text-transform:uppercase;background:#fff;border:.5mm solid var(--ink);border-radius:99em;padding:.25em .9em;box-shadow:.7mm .7mm 0 var(--ink);margin-bottom:.9em}
.theme-class .title{font-family:"Caveat Brush","Lexend",cursive;font-weight:400;font-size:4em;line-height:.95;letter-spacing:.005em;display:inline;background:linear-gradient(transparent 58%,var(--marker) 58%,var(--marker) 92%,transparent 92%);padding:0 .12em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.theme-class .strip{margin-top:1.3em;padding:1em .5em .5em;background:#fff;border:.5mm solid var(--ink);border-radius:3mm;box-shadow:1mm 1mm 0 var(--ink)}
.theme-class .strip .st{font-weight:600;font-size:.76em}
.theme-class .strip.v{padding:.7em 1em}
.theme-class .dot{background:var(--marker);border:.22em solid var(--ink)}
.theme-class .ic .dot{background:var(--t3);border-width:.26em}
.theme-class .tbl{margin-top:1.6em;background:#fff;border:.5mm solid var(--ink);border-radius:3mm;box-shadow:1mm 1mm 0 var(--ink);overflow:hidden}
.theme-class .tbl-hd{margin:0;padding:.55em 1em;background:var(--t2);border-bottom:.5mm solid var(--ink);align-items:baseline}
.theme-class .tbl-name{font-family:"Caveat Brush","Lexend",cursive;font-weight:400;font-size:1.9em;line-height:1}
.theme-class .tbl-days{margin-inline-start:auto;font-weight:600;color:var(--ink)}
.theme-class .tbl-dir,.theme-class .tbl-part{font-weight:500;color:var(--ink)}
.theme-class .tt-wrap{padding:.3em .5em .5em}
.theme-class .tt{font-size:1.02em}
.theme-class .tt th.stop{font-weight:600}
.theme-class .tt tbody tr:nth-child(odd) th,.theme-class .tt tbody tr:nth-child(odd) td{background:#f1f2ff}
.theme-class .tt td.t{font-weight:500;padding-inline:.8em}
.theme-class .tt td.t.pm .v{font-weight:800}
.theme-class .tt td.t.none{color:#a8abcd}
.theme-class .tt thead th{font-weight:700;color:var(--accent)}
.theme-class .tt td.every{background:var(--marker)!important;font-weight:700;border:.4mm solid var(--ink);border-radius:2mm}
.theme-class .fn{color:#d6336c;font-weight:800}
.theme-class .tt .stop .conn{font-weight:600;color:var(--accent)}
.theme-class .notes{margin-top:1.6em;padding:.9em 1.1em;background:#fff;border:.5mm solid var(--ink);border-radius:3mm;box-shadow:1mm 1mm 0 var(--ink)}
.theme-class .notes h3{font-family:"Caveat Brush",cursive;font-weight:400;font-size:1.6em}
.theme-class .notes .key{background:var(--marker);border:.35mm solid var(--ink);border-radius:50%;min-width:1.6em;height:1.6em;display:grid;place-items:center;font-weight:800}
.theme-class .ft{font-weight:500}
.theme-class .contents li{border-top:.4mm solid var(--ink)}
.theme-class .contents h3{font-family:"Caveat Brush",cursive;font-weight:400;font-size:1.5em}
.theme-class .wk-grid{border-spacing:1.1mm}
.theme-class .wk-grid thead th{font-family:"Caveat Brush","Lexend",cursive;font-weight:400;font-size:1.65em;letter-spacing:.02em;background:#fff;border:.5mm solid var(--ink);border-radius:2.4mm;box-shadow:.7mm .7mm 0 var(--ink);padding:.2em .4em}
.theme-class .wk-grid th.slot{background:#fff;border:.5mm solid var(--ink);border-radius:2.4mm;box-shadow:.7mm .7mm 0 var(--ink)}
.theme-class .wk-grid .les{border:.5mm solid var(--ink);border-radius:2.4mm;box-shadow:.7mm .7mm 0 var(--ink);font-weight:600}
.theme-class .wk-grid .les .sub{font-weight:700}
.theme-class .wk-grid .free{background:repeating-linear-gradient(135deg,#fff 0 1.2mm,#eceeff 1.2mm 2.4mm);border:.3mm dashed var(--rule);border-radius:2.4mm}
.theme-class .wk-grid .brk .slot{background:var(--marker)}
.theme-class .wk-grid .brk-cell{background:var(--marker);border:.5mm solid var(--ink);border-radius:2.4mm;box-shadow:.7mm .7mm 0 var(--ink);font-family:"Caveat Brush",cursive;font-size:1.3em;letter-spacing:.2em;font-weight:400}
`,
};
