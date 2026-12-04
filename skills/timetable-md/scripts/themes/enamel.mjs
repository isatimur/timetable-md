// Enamel: an old city-railway enamel sign. Deep blue boards with white
// lettering, a thick red line diagram, rounded corners, glossy white stripes.
// No real network branding: no roundel, no lettering borrowed from any operator.

export default {
  id: 'enamel',
  label: 'City enamel',
  mood: 'Enamel station sign: deep blue boards, white lettering, a thick red line, ringed interchanges.',
  fonts: ['Overpass:wght@400;500;600;700;800;900'],
  css: `
.theme-enamel{--ink:#0b1d44;--paper:#f3f4f1;--accent:#0a2f78;--muted:#4d5b78;--rule:#d6dae2;--line:#d71f2b;--band:#e4e9f2;--lw:.55em;
  --t0:#d8e6fb;--t1:#fbdcdc;--t2:#d9f0e2;--t3:#fdeec4;--t4:#e6dcf7;--t5:#d3eef0;--t6:#f9dbe9;--t7:#e5e5df;
  background:var(--paper);color:var(--ink);font-family:Overpass,"Gill Sans","Trebuchet MS",Arial,"Noto Sans Hebrew","Noto Sans Arabic",sans-serif}
.theme-enamel .hd{background:var(--accent);color:#fff;border-radius:3.2mm;padding:1.2em 1.5em 1.3em;box-shadow:inset 0 0 0 .6mm var(--accent),inset 0 0 0 1.1mm #fff,inset 0 0 0 1.7mm var(--accent)}
.theme-enamel .kicker{display:inline-block;background:#fff;color:var(--accent);font-weight:800;font-size:.78em;letter-spacing:.12em;text-transform:uppercase;padding:.28em .8em;border-radius:99em;margin-bottom:.7em}
.theme-enamel .title{font-size:3em;line-height:1;font-weight:900;letter-spacing:-.01em}
.theme-enamel .strip{margin-top:1.1em;padding:.9em .6em .8em;background:#fff;color:var(--ink);border-radius:2mm;box-shadow:0 0 0 .5mm #fff}
.theme-enamel .strip .st{font-weight:700;font-size:.8em}
.theme-enamel .strip .st::before{margin-top:calc(var(--lw) / -2 + .05em)}
.theme-enamel .strip.v{padding:.6em .9em}
.theme-enamel .dot{border:.24em solid var(--ink);background:#fff}
.theme-enamel .ic .dot{border-width:.28em;background:#fff;box-shadow:0 0 0 .14em #fff,0 0 0 .3em var(--ink)}
.theme-enamel .tbl{margin-top:1.5em}
.theme-enamel .tbl-hd{margin:0;padding:.5em 1em;background:var(--accent);color:#fff;border-radius:2.4mm 2.4mm 0 0;align-items:baseline}
.theme-enamel .tbl-name{font-size:1.18em;font-weight:800}
.theme-enamel .tbl-name .fn{color:#ffd0d3}
.theme-enamel .tbl-days,.theme-enamel .tbl-dir,.theme-enamel .tbl-part{color:#cbd8f4;font-weight:600;font-size:.86em}
.theme-enamel .tbl-days{margin-inline-start:auto}
.theme-enamel .tt-wrap{border:.5mm solid var(--accent);border-top:0;border-radius:0 0 2.4mm 2.4mm;background:#fff}
.theme-enamel .tt{font-size:1.04em}
.theme-enamel .tt th.stop{font-weight:800}
.theme-enamel .tt tbody tr:nth-child(even) th,.theme-enamel .tt tbody tr:nth-child(even) td{background:#eef1f7}
.theme-enamel .tt td.t{font-weight:500;padding-inline:.8em}
.theme-enamel .tt td.t.pm .v{font-weight:900}
.theme-enamel .tt td.t.none{color:#9aa5bd}
.theme-enamel .tt thead th{font-weight:800;color:var(--accent);font-size:.82em;letter-spacing:.05em;border-bottom:.3mm solid var(--rule)}
.theme-enamel .tt td.every{background:var(--line)!important;color:#fff;font-weight:700}
.theme-enamel .fn{color:var(--line);font-weight:900}
.theme-enamel .tbl-name .fn,.theme-enamel .tt thead .fn{color:#ffd0d3}
.theme-enamel .tt .stop .conn{font-weight:700;color:var(--accent)}
.theme-enamel .notes{padding:.9em 1.1em;background:#fff;border-radius:2.4mm;border:.4mm solid var(--rule)}
.theme-enamel .notes h3{font-weight:800;text-transform:uppercase;letter-spacing:.12em;font-size:.82em;color:var(--accent)}
.theme-enamel .notes .key{background:var(--line);color:#fff;border-radius:50%;min-width:1.55em;height:1.55em;display:grid;place-items:center;font-weight:900}
.theme-enamel .ft{font-weight:600}
.theme-enamel .contents li{border-top-color:var(--accent)}
.theme-enamel .panel .hd{padding:1em 1.1em}
.theme-enamel .wk-grid{border-collapse:separate;border-spacing:.7mm}
.theme-enamel .wk-grid thead th{background:var(--accent);color:#fff;font-weight:800;border-radius:1.6mm;letter-spacing:.04em}
.theme-enamel .wk-grid th.slot{background:var(--ink);color:#fff;border-radius:1.6mm}
.theme-enamel .wk-grid th.slot .tm{color:#b9c7e8}
.theme-enamel .wk-grid .les{border-radius:1.6mm;font-weight:700;box-shadow:inset 0 0 0 .4mm rgba(11,29,68,.18)}
.theme-enamel .wk-grid .free{background:#ffffffaa;border-radius:1.6mm}
.theme-enamel .wk-grid .brk .slot{background:#fff;color:var(--ink)}
.theme-enamel .wk-grid .brk .slot .tm{color:var(--muted)}
.theme-enamel .wk-grid .brk-cell{background:var(--line);color:#fff;border-radius:1.6mm;font-weight:800;text-transform:uppercase;letter-spacing:.2em}
`,
};
