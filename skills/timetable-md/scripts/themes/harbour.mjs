// Harbour: a ferry notice on a harbour wall. Sea-chart navy, brass, signal red,
// small-capital serif headings, a dashed sailing route and a brass ship's wheel.

const WHEEL =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cg fill='none' stroke='%23b8863b' stroke-width='5'%3E%3Ccircle cx='50' cy='50' r='27'/%3E%3Ccircle cx='50' cy='50' r='9'/%3E%3C/g%3E%3Cg stroke='%23b8863b' stroke-width='6' stroke-linecap='round'%3E%3Cpath d='M50 5v90M5 50h90M18 18l64 64M82 18L18 82'/%3E%3C/g%3E%3Cg fill='%23b8863b'%3E%3Ccircle cx='50' cy='5' r='6'/%3E%3Ccircle cx='50' cy='95' r='6'/%3E%3Ccircle cx='5' cy='50' r='6'/%3E%3Ccircle cx='95' cy='50' r='6'/%3E%3Ccircle cx='18' cy='18' r='6'/%3E%3Ccircle cx='82' cy='82' r='6'/%3E%3Ccircle cx='82' cy='18' r='6'/%3E%3Ccircle cx='18' cy='82' r='6'/%3E%3C/g%3E%3C/svg%3E\")";

export default {
  id: 'harbour',
  label: 'Harbour notice',
  mood: 'Ferry notice on a harbour wall: sea-chart navy, brass, signal red, small-cap serif, a dashed sailing route.',
  fonts: ['Alegreya+SC:wght@500;700;800', 'Alegreya+Sans:ital,wght@0,400;0,500;0,700;0,800;1,400'],
  css: `
.theme-harbour{--ink:#0c2b46;--paper:#eef3f1;--accent:#0c2b46;--muted:#4a6477;--rule:#b9cbd0;--line:#0c2b46;--band:#dde8e8;--lw:.16em;--brass:#b8863b;--signal:#bf3a2e;
  --t0:#d4e4ee;--t1:#f1d9d3;--t2:#d7e9dc;--t3:#f0e5c4;--t4:#dcdcee;--t5:#cfe8e6;--t6:#efd9e2;--t7:#e3e2d8;
  background:var(--paper);color:var(--ink);font-family:"Alegreya Sans","Gill Sans","Trebuchet MS",Georgia,"Noto Sans Hebrew","Noto Naskh Arabic",sans-serif;font-variant-numeric:lining-nums tabular-nums}
.theme-harbour .hd{position:relative;padding:.2em 0 1em;padding-inline-end:7em;border-bottom:.5mm double var(--ink)}
.theme-harbour .hd::after{content:"";position:absolute;top:-.1em;inset-inline-end:0;width:5.6em;height:5.6em;background:${WHEEL} center/contain no-repeat}
.theme-harbour .kicker{font-family:"Alegreya SC",Georgia,serif;font-weight:700;font-size:1em;letter-spacing:.14em;color:var(--signal);margin-bottom:.35em}
.theme-harbour .title{font-family:"Alegreya SC",Georgia,serif;font-weight:800;font-size:3.1em;line-height:.98;letter-spacing:.005em;color:var(--ink)}
.theme-harbour .strip{margin-top:1.6em;margin-inline-end:-7em}
.theme-harbour .strip .st{font-weight:700;font-size:.88em}
.theme-harbour .strip .st::before{background:repeating-linear-gradient(90deg,var(--ink) 0 .55em,transparent .55em .95em);height:.2em}
.theme-harbour .strip.v .st::before{background:repeating-linear-gradient(180deg,var(--ink) 0 .55em,transparent .55em .95em);width:.2em}
.theme-harbour .strip.v{margin-inline-end:0}
.theme-harbour .dot{background:var(--brass);border:.2em solid var(--ink);box-shadow:0 0 0 .14em var(--paper)}
.theme-harbour .ic .dot{background:var(--paper);border:.26em solid var(--signal);box-shadow:0 0 0 .16em var(--paper),0 0 0 .3em var(--ink)}
.theme-harbour .strip .conn{font-style:italic;font-weight:500;color:var(--signal)}
.theme-harbour .tbl{margin-top:1.7em;padding:.9em 1.1em 1em;border:.35mm solid var(--ink);outline:.15mm solid var(--ink);outline-offset:1mm;background:#f8fbfa}
.theme-harbour .tbl:first-of-type{margin-top:1.4em}
.theme-harbour .tbl-hd{margin-bottom:.7em;padding-bottom:.45em;border-bottom:.2mm solid var(--rule);align-items:baseline}
.theme-harbour .tbl-name{font-family:"Alegreya SC",Georgia,serif;font-size:1.5em;font-weight:700;letter-spacing:.03em}
.theme-harbour .tbl-days{font-style:italic;font-size:1.02em;color:var(--signal);font-weight:500}
.theme-harbour .tbl-dir,.theme-harbour .tbl-part{font-size:1em}
.theme-harbour .tbl-days{margin-inline-start:auto}
.theme-harbour .tt{font-size:1.1em}
.theme-harbour .tt th.stop{font-weight:700;font-size:1.04em}
.theme-harbour .tt tbody th,.theme-harbour .tt tbody td{border-bottom:.15mm dotted #7f9aa7}
.theme-harbour .tt tbody tr:last-child th,.theme-harbour .tt tbody tr:last-child td{border-bottom:0}
.theme-harbour .tt td.t{padding-inline:.85em;font-weight:500}
.theme-harbour .tt td.t.pm .v{font-weight:800}
.theme-harbour .tt td.t.none{color:#8aa0ab}
.theme-harbour .tt thead th{font-family:"Alegreya SC",Georgia,serif;font-weight:700;font-size:.95em;letter-spacing:.06em;color:var(--signal)}
.theme-harbour .tt td.every{background:var(--band);font-style:italic;color:var(--ink);border-inline:.15mm solid var(--rule)}
.theme-harbour .tt td.every span{font-size:.86em;letter-spacing:.02em}
.theme-harbour .fn{color:var(--signal);font-style:italic;font-weight:800}
.theme-harbour .tt .stop .conn{font-style:italic;color:var(--signal)}
.theme-harbour .notes{padding-top:.9em;border-top:.5mm double var(--ink);font-size:.9em}
.theme-harbour .notes h3{font-family:"Alegreya SC",Georgia,serif;font-size:1.05em;letter-spacing:.1em}
.theme-harbour .notes .key{font-style:italic;font-weight:800;color:var(--signal);font-size:1.1em}
.theme-harbour .ft{font-style:italic;font-size:.95em}
.theme-harbour .contents h3{font-family:"Alegreya SC",Georgia,serif;letter-spacing:.1em}
.theme-harbour .contents li{border-top:.2mm dotted var(--ink)}
.theme-harbour .panel .hd{padding-inline-end:0}
.theme-harbour .panel .hd::after{display:none}
.theme-harbour .panel .tbl{padding:.5em .55em .6em;outline:none}
.theme-harbour .wk-grid{border:.35mm solid var(--ink);outline:.15mm solid var(--ink);outline-offset:1mm;background:#f8fbfa}
.theme-harbour .wk-grid thead th{font-family:"Alegreya SC",Georgia,serif;font-size:1.05em;letter-spacing:.08em;font-weight:700;border-bottom:.5mm double var(--ink);color:var(--ink)}
.theme-harbour .wk-grid th.slot{border-inline-end:.2mm solid var(--rule)}
.theme-harbour .wk-grid th.slot .lab{font-family:"Alegreya SC",Georgia,serif;letter-spacing:.06em}
.theme-harbour .wk-grid td{border-bottom:.15mm dotted #7f9aa7;border-inline-start:.15mm dotted #7f9aa7}
.theme-harbour .wk-grid .les{font-weight:700}
.theme-harbour .wk-grid .brk-cell{background:var(--band);font-family:"Alegreya SC",Georgia,serif;font-style:italic;letter-spacing:.2em;color:var(--signal);font-weight:700}
`,
};
