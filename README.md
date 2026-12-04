# timetable-md

[![CI](https://github.com/isatimur/timetable-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/timetable-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/timetable-md)](https://github.com/isatimur/timetable-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/timetable-md/)

Turn a list of stops and times into a timetable people can read at a glance.

![A fictional island ferry timetable in the harbour theme](site/shots/harbour.jpg)

timetable-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/timetable-md/

## What it does

- Turns a short YAML file into one print-ready HTML page.
- Route timetables: stops down, trips across, PM times in bold or a 24-hour clock, footnote letters, "then every 30 minutes until" for regular runs, and a line diagram strip.
- A pocket fold-out: three panels on one sideways sheet.
- Week timetables for classes and clubs: days across, periods down, double lessons and breaks.
- Checks the file: times increase along every trip, every trip has a time for every stop, every footnote is defined.
- Five themes, each with its own type and layout. Escapes all user text. Sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/timetable-md
/plugin install timetable-md@timetable-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/timetable-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/timetable-md render ferry.yaml --out ferry.html
```

## Ask your agent

> Make a pocket timetable for our island ferry. Two directions, winter times, and the Skerry Rock stop on request.

The skill will:

1. Ask for the stops, times and notes it does not have yet.
2. Write a short YAML file next to your notes.
3. Validate it and fix every problem it finds.
4. Show your timetable in three themes, so you can pick one.
5. Render the page and open it for you to print.

The skill never invents a time.

## A small file

```yaml
title: Selkie Island Ferry
stops:
  - Port Selkie
  - name: Skerry Rock
    note: a
  - Brae Head
notes:
  a: Calls on request.
timetables:
  - name: To Brae Head
    days: Monday to Saturday
    trips:
      - [07:10, "-", 07:40]
      - times: [10:00, 10:15^a, 10:30]
        every: 60
        until: "16:00"
```

All fields are in [skills/timetable-md/references/schema.md](skills/timetable-md/references/schema.md) and [schema/timetable-md.schema.json](schema/timetable-md.schema.json). The examples in [examples/](examples/) are fictional: a ferry, a village bus loop, a mountain railway, a school week and a Hebrew tram line.

## Themes

| | |
| --- | --- |
| ![Harbour](site/shots/harbour.jpg) **harbour**: sea-chart navy, brass, dashed sailing route | ![Rail](site/shots/rail.jpg) **rail**: Swiss precision, black bars, one red (shown as a pocket fold-out) |
| ![Enamel](site/shots/enamel.jpg) **enamel**: city enamel sign, thick red line (shown in Hebrew, right to left) | ![Village](site/shots/village.jpg) **village**: large friendly type, yellow and bus green |
| ![Class](site/shots/class.jpg) **class**: planner for the classroom wall | |

More in [skills/timetable-md/references/themes.md](skills/timetable-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/timetable-md.mjs <command>`.

```text
timetable-md validate <timetable.yaml>
timetable-md render   <timetable.yaml> [--theme rail|enamel|harbour|village|class] [--paper a4|letter]
                      [--orientation landscape|portrait] [--pocket] [--clock 12h|24h] [--out timetable.html]
timetable-md preview  <timetable.yaml> [--themes a,b,c] [--out previews.html]
timetable-md pdf      <timetable.html> [--out timetable.pdf]    # only when Playwright is installed
timetable-md themes
```

The file can be YAML (`.yaml`, `.yml`) or JSON.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on the right pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
