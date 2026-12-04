// Village: the notice in the post-office window. Big friendly type, a sunny
// yellow route badge, bus-green boards, rounded rows that are easy to read at arm's length.

export default {
  id: 'village',
  label: 'Village bus',
  mood: 'Small-town bus notice: large friendly type, sunny yellow, bus green, rounded rows, easy at arm\'s length.',
  fonts: ['Bricolage+Grotesque:opsz,wght@12..96,400..800', 'Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400'],
  css: `
.theme-village{--ink:#14281f;--paper:#fffef8;--accent:#1c6b49;--muted:#4f6a5c;--rule:#d5e3d6;--line:#1c6b49;--band:#e8f3e3;--lw:.5em;--sun:#ffc928;
  --t0:#d6efd9;--t1:#ffe7a8;--t2:#d3e8fb;--t3:#ffd6d0;--t4:#e6dcf6;--t5:#ccefef;--t6:#ffd9ea;--t7:#e8ecd0;
  background:var(--paper);color:var(--ink);font-family:"Atkinson Hyperlegible","Trebuchet MS","Segoe UI",Arial,"Noto Sans Hebrew","Noto Sans Arabic",sans-serif}
.theme-village .hd{padding-bottom:1em}
.theme-village .kicker{display:inline-block;background:var(--sun);color:var(--ink);font-family:"Bricolage Grotesque","Trebuchet MS",sans-serif;font-weight:800;font-size:1.05em;padding:.3em .9em;border-radius:99em;margin-bottom:.7em;transform:rotate(-1.5deg);box-shadow:0 .25em 0 var(--accent)}
.theme-village .title{font-family:"Bricolage Grotesque","Trebuchet MS",sans-serif;font-weight:800;font-size:3.5em;line-height:.96;letter-spacing:-.025em;color:var(--accent);font-variation-settings:"opsz" 96}
.theme-village .strip{margin-top:1.6em;padding:1.1em .6em .8em;background:var(--band);border-radius:5mm}
.theme-village .strip .st{font-weight:700;font-size:.9em;font-family:"Bricolage Grotesque","Trebuchet MS",sans-serif}
.theme-village .strip.v{padding:.7em 1em}
.theme-village .strip .st::before{border-radius:99em}
.theme-village .strip.loop{padding-top:1.7em}
.theme-village .strip.loop::before{top:.5em}
.theme-village .dot{background:var(--sun);border:.24em solid var(--accent)}
.theme-village .ic .dot{background:#fff;border-width:.3em;box-shadow:0 0 0 .2em var(--sun)}
.theme-village .strip .conn{color:var(--accent);font-weight:700;font-family:"Atkinson Hyperlegible",sans-serif}
.theme-village .tbl{margin-top:1.7em}
.theme-village .tbl-hd{margin:0;padding:.55em 1em;background:var(--accent);color:#fff;border-radius:5mm 5mm 0 0;align-items:center}
.theme-village .tbl-name{font-family:"Bricolage Grotesque","Trebuchet MS",sans-serif;font-weight:800;font-size:1.4em}
.theme-village .tbl-name .fn{color:var(--sun)}
.theme-village .tbl-days,.theme-village .tbl-dir,.theme-village .tbl-part{color:#fff;font-size:1em;background:#ffffff26;padding:.1em .7em;border-radius:99em;font-weight:700}
.theme-village .tbl-days{margin-inline-start:auto;background:var(--sun);color:var(--ink)}
.theme-village .tt-wrap{border:.6mm solid var(--accent);border-top:0;border-radius:0 0 5mm 5mm;background:#fff;padding:.4em .5em .5em}
.theme-village .tt{font-size:1.18em;border-spacing:0 .15em}
.theme-village .tt th.stop{font-family:"Bricolage Grotesque","Trebuchet MS",sans-serif;font-weight:700;font-size:1.02em;border-radius:99em 0 0 99em}
.theme-village .tt tbody tr:nth-child(odd) th,.theme-village .tt tbody tr:nth-child(odd) td{background:var(--band)}
.theme-village .tt tbody tr:nth-child(odd) td:last-child{border-radius:0 99em 99em 0}
.theme-village .tt tbody tr:nth-child(odd) th.stop{border-radius:99em 0 0 99em}
.theme-village .tt td.t{padding-inline:.95em;font-weight:400}
.theme-village .tt td.t.pm .v{font-weight:700}
.theme-village .tt td.t.none{color:#9db3a5}
.theme-village .tt thead th{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;color:var(--accent);font-size:.85em}
.theme-village .tt td.every{background:var(--sun)!important;color:var(--ink);font-weight:700;border-radius:99em}
.theme-village .fn{color:#c0392b;font-weight:800}
.theme-village .tbl-name .fn{color:var(--sun)}
.theme-village .tt .stop .conn{font-weight:700;color:var(--accent)}
.theme-village .notes{margin-top:1.7em;padding:1em 1.2em;background:var(--band);border-radius:5mm;font-size:.95em}
.theme-village .notes h3{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:1.1em}
.theme-village .notes .key{background:var(--sun);color:var(--ink);border-radius:50%;min-width:1.6em;height:1.6em;display:grid;place-items:center;font-weight:800}
.theme-village .ft{font-weight:700;color:var(--accent);font-size:.95em}
.theme-village .panel .tt{font-size:1em}
.theme-village .panel .tt td.t{padding-inline:.6em}
.theme-village .contents li{border-top:.4mm dashed var(--accent)}
.theme-village .contents li strong{font-family:"Bricolage Grotesque",sans-serif}
.theme-village .wk-grid{border-spacing:.8mm}
.theme-village .wk-grid thead th{background:var(--accent);color:#fff;font-family:"Bricolage Grotesque",sans-serif;font-weight:800;border-radius:3mm}
.theme-village .wk-grid th.slot{background:var(--sun);border-radius:3mm}
.theme-village .wk-grid th.slot .tm{color:var(--ink)}
.theme-village .wk-grid .les{border-radius:3mm;font-weight:700}
.theme-village .wk-grid .free{background:var(--band);border-radius:3mm}
.theme-village .wk-grid .brk .slot{background:var(--band)}
.theme-village .wk-grid .brk-cell{background:var(--accent);color:#fff;border-radius:99em;font-weight:800;letter-spacing:.2em;text-transform:uppercase}
`,
};
