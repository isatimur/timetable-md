# Document fields

The file is YAML (`.yaml`, `.yml`) or JSON (`.json`). The machine-readable schema is `schema.json` in this folder. Unknown fields are errors.

## Top level (both modes)

| Field | Type | Notes |
| --- | --- | --- |
| `title` | text, required | Up to 120 characters. |
| `kicker` | text | Label above the title, up to 60. |
| `footer` | text | One line at the foot, up to 160. |
| `mode` | `route` or `week` | Default `route`. |
| `theme` | `rail`, `enamel`, `harbour`, `village`, `class` | Default `rail`. |
| `paper` | `a4` or `letter` | Default `a4`. |
| `orientation` | `landscape` or `portrait` | Default `landscape`. |
| `format` | `sheet` or `pocket` | `pocket` is a three-panel fold-out on one sideways sheet. Route mode. |
| `clock` | `24h` or `12h` | `12h` shows `7:10` and sets PM times in bold. |
| `lang` | language tag | `ar`, `he`, `fa`, `ur` set the page right to left. |
| `labels` | map | Override `every`, `notes`, `contents`, `part`, `minutes`. `{n}`, `{i}` are slots. |

## Route mode

```yaml
loop: false            # true for a circular line: repeat the first stop at the end
compress: true         # false writes every run out in full
stops:                 # in order; shared by every timetable
  - Port Selkie
  - name: Skerry Rock
    note: a            # footnote letter(s) on the stop
    connects: Bus 4    # an interchange, shown under the stop
notes:                 # letter -> text. Every letter you use must be here.
  a: Calls on request.
timetables:
  - name: To North Landing   # required
    days: Monday to Saturday
    direction: Towards the north
    note: c                  # footnote on the table title
    reverse: true            # use the shared stops backwards
    stops: [A, B, C]         # or give this table its own stops
    trips: [...]
```

### Trips

A trip is one column. It is a list with one time for each stop:

```yaml
trips:
  - [07:10, "-", 07:40, 08:00]      # "-" = does not call
  - [08:30, 08:45^a, 09:00, 09:20]  # ^a = footnote a on that time
```

Or a map:

```yaml
  - times: [10:00, 10:15, 10:30, 10:50]
    label: Express       # shown over the column, up to 12 characters
    note: b              # footnote on the column
    every: 60            # repeat this trip every 60 minutes ...
    until: "16:00"       # ... until the last trip leaves the first stop at 16:00
```

A regular run with at least three steps shows as the first trip, a cell that reads "then every 60 minutes until 4:00 pm", and the last trip. Shorter runs and `compress: false` write every trip out. `until` must be a whole number of steps after the first time.

Times are 24-hour `HH:MM`. After midnight on the same service day, write `24:15`, `25:30` (up to `29:59`). Quote times that start with a zero only if your YAML tool insists; the engine reads them as text either way.

### Checks

- Times increase along a trip (equal times warn).
- Every trip has one entry for each stop.
- Every footnote letter in use is defined under `notes`; a defined letter that is never used warns.
- Trip order: a trip that leaves before the trip before it warns.

## Week mode

```yaml
mode: week
days: [Monday, Tuesday, Wednesday, Thursday, Friday]   # or { name, short }
periods:
  - label: "1"
    time: 08:55-09:50
    lessons:                       # one entry for each day
      - { subject: Maths, room: M3, teacher: Ms Varga }
      - English
      - { subject: Science, room: Lab 2, span: 2 }   # a double lesson
      - "-"                                            # a free period
      - History
  - label: Break
    time: 10:45-11:05
    break: true
```

- A lesson with `span: 2` takes this period and the next. Write `"-"` in the next period for that day.
- Each subject gets its own colour tint, in order of first appearance.
- Periods must run in order and must not overlap. A break cannot fall inside a double lesson.
