---
name: timetable-md
description: Turn a list of stops and times into a print-ready timetable, as one HTML file the user prints or saves as PDF. Makes bus, tram, ferry and rail timetables (stops down, trips across, footnote letters, "every 30 minutes" runs, a line diagram, a pocket fold-out) and weekly class or school timetables. Use when the user has schedule notes, a route, departure times, or a school week and wants a clean timetable to print or pin up.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/timetable-md/
  repository: https://github.com/isatimur/timetable-md
---

# timetable-md

Turn the user's stops and times into a timetable people read at a glance. The input is one YAML file. The output is one HTML file the user prints or saves as PDF. There are two modes: a route timetable (stops down, trips across) and a week timetable (days across, periods down).

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/timetable-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/timetable-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/timetable-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/timetable-md.mjs`.

## Rules

- **Never invent times, stops or services.** Use only what the user gives. Ask for what is missing: a gap in the times is a question, not a blank to fill.
- **Keep the user's words.** Fix spelling. Do not add slogans or claims.
- **Keep the user's files.** Do not overwrite or delete their notes.
- Write times as 24-hour `HH:MM` in the file. The `clock` option decides how the page shows them.
- Write the page in the user's language. Set `lang` so Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- Route: the stops in order, the trip times for each service (weekday, Saturday, Sunday), each direction, and any footnotes ("calls on request", "school days only").
- Week: the days, the periods with their times, and the lesson in each cell.
- Optional: a title, a kicker (season, route number), a footer, the paper (A4 or US Letter), 12-hour or 24-hour clock, and a pocket fold-out.

If the user says "no questions", take the defaults: theme `rail`, paper `a4`, landscape, 24-hour clock, sheet format. Say which defaults you took.

### 2. Write the YAML

Write `timetable.yaml` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```yaml
title: Selkie Island Ferry
kicker: Winter timetable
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

A week timetable uses `mode: week`, `days` and `periods`. See the examples in the repository.

### 3. Validate

```bash
node "ENGINE" validate timetable.yaml
```

Fix every error and run it again. The checks include: times increase along every trip, every trip has one time for each stop, and every footnote letter is defined. Read the warnings too.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview timetable.yaml --themes rail,harbour,village --out previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render timetable.yaml --theme rail --paper a4 --out timetable.html
node "ENGINE" render timetable.yaml --pocket --out pocket.html
```

Open the HTML file. To print: margins "Default" for a sheet, "None" for a pocket fold-out; "Background graphics" on; scale 100%. A pocket fold-out prints on one sideways sheet; fold it into three panels.

`node "ENGINE" pdf timetable.html --out timetable.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

## Report back

Tell the user the output path, the theme, the paper and any warnings. Keep it short.

## Troubleshooting

- **Validation says times must increase.** A time on a trip is earlier than the one before it. After midnight, write 24:15 or 25:30, not 00:15.
- **A trip has the wrong number of times.** Write one entry for each stop. Use `"-"` where the vehicle does not call.
- **Text looks small.** The table is wide, so the type shrank to fit. Use `--orientation landscape`, or split the trips into two timetables.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts.

## Related skills

When the job grows past timetable-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/timetable-md.

- `calendar-md`, when the dates need a calendar: `/plugin install calendar-md@artifacts`
- `itinerary-md`, when the times are part of a trip: `/plugin install itinerary-md@artifacts`
- `sign-md`, when the timetable goes on a stop sign: `/plugin install sign-md@artifacts`
