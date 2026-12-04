// Rail: Swiss rail precision. White sheet, black ink, one signal red.
// Condensed stop names, hairline rules, a black bar over every table.

export default {
  id: 'rail',
  label: 'Rail precision',
  mood: 'Swiss rail timetable: white sheet, black bars, one signal red, hairline rules, no decoration.',
  fonts: ['IBM+Plex+Sans:wght@400;500;600;700', 'IBM+Plex+Sans+Condensed:wght@500;600;700'],
  css: `
.theme-rail{--ink:#0e1013;--paper:#ffffff;--accent:#d3101c;--muted:#5b6067;--rule:#cfd2d6;--line:#d3101c;--band:#f1f2f3;--lw:.3em;
  --t0:#e8eef7;--t1:#f7e6e6;--t2:#e9f2ea;--t3:#f4efdd;--t4:#ececf4;--t5:#e4f1f2;--t6:#f2e7ef;--t7:#eceae4;
  background:var(--paper);color:var(--ink);font-family:"IBM Plex Sans","Helvetica Neue",Arial,"Noto Sans Hebrew","Noto Sans Arabic",sans-serif}
.theme-rail.sheet{border-top:2.6mm solid var(--accent)}
.theme-rail .hd{padding-bottom:1.15em;border-bottom:.55mm solid var(--ink)}
.theme-rail .kicker{font-size:.8em;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);margin-bottom:.55em}
.theme-rail .title{font-size:3.2em;line-height:.98;letter-spacing:-.028em;font-weight:700;max-width:22em}
.theme-rail .strip{margin-top:1.5em}
.theme-rail .strip .st{font-family:"IBM Plex Sans Condensed","IBM Plex Sans",Arial,sans-serif;font-weight:600;letter-spacing:.005em}
.theme-rail .dot{border:.2em solid var(--ink);background:#fff}
.theme-rail .ic .dot{background:var(--ink);border-color:var(--ink);box-shadow:0 0 0 .16em #fff,0 0 0 .3em var(--ink)}
.theme-rail .tbl{margin-top:1.6em}
.theme-rail .tbl-hd{margin:0;padding:.55em .9em .5em;background:var(--ink);color:#fff;align-items:baseline}
.theme-rail .tbl-name{font-size:1.15em;font-weight:700;letter-spacing:.01em}
.theme-rail .tbl-name .fn{color:#ff8b92}
.theme-rail .tbl-days,.theme-rail .tbl-dir,.theme-rail .tbl-part{color:rgba(255,255,255,.78);font-size:.88em}
.theme-rail .tbl-days{margin-inline-start:auto}
.theme-rail .tt{font-size:1.04em}
.theme-rail .tt th.stop{font-family:"IBM Plex Sans Condensed","IBM Plex Sans",Arial,sans-serif;font-weight:600;font-size:1.04em}
.theme-rail .tt tbody th,.theme-rail .tt tbody td{border-bottom:.2mm solid var(--rule)}
.theme-rail .tt tbody tr:last-child th,.theme-rail .tt tbody tr:last-child td{border-bottom:.5mm solid var(--ink)}
.theme-rail .tt td.t{font-weight:400;padding-inline:.8em}
.theme-rail .tt td.t.pm .v{font-weight:700}
.theme-rail .tt td.t.none{color:#a6abb1}
.theme-rail .tt thead th{font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--accent);border-bottom:.2mm solid var(--rule)}
.theme-rail .tt td.every{background:var(--band);color:var(--accent);font-weight:600;border-inline:.2mm solid var(--rule)}
.theme-rail .fn{color:var(--accent)}
.theme-rail .tt .stop .conn{font-family:"IBM Plex Sans",Arial,sans-serif;font-weight:400}
.theme-rail .notes{padding-top:.8em;border-top:.3mm solid var(--ink)}
.theme-rail .notes h3{text-transform:uppercase;letter-spacing:.14em;font-size:.82em}
.theme-rail .notes .key{background:var(--accent);color:#fff;border-radius:50%;min-width:1.55em;height:1.55em;display:grid;place-items:center;font-size:.9em}
.theme-rail .ft{border-top:.2mm solid var(--rule)}
.theme-rail .contents li{border-top-color:var(--ink)}
.theme-rail .panel .tbl-hd{padding:.5em .7em}
.theme-rail .wk-grid{font-size:1.02em}
.theme-rail .wk-grid thead th{background:var(--ink);color:#fff;text-transform:uppercase;letter-spacing:.1em;font-size:.82em;padding:.55em}
.theme-rail .wk-grid td,.theme-rail .wk-grid th.slot{border-bottom:.2mm solid #fff;border-inline-start:.2mm solid #fff}
.theme-rail .wk-grid th.slot{background:var(--band);border-bottom:.2mm solid var(--rule)}
.theme-rail .wk-grid .les{border-inline-start:1.1mm solid var(--ink);font-weight:500}
.theme-rail .wk-grid .les .sub{font-weight:600}
.theme-rail .wk-grid .free{background:#fff;border-bottom:.2mm solid var(--rule)}
.theme-rail .wk-grid .brk .slot{background:#fff}
.theme-rail .wk-grid .brk-cell{background:var(--ink);color:#fff;font-weight:600;text-transform:uppercase;letter-spacing:.18em}
`,
};
