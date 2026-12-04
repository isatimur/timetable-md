# Themes

Each theme has its own type, colour and layout. List them with `node "ENGINE" themes`.

| Theme | Look | Good for |
| --- | --- | --- |
| `rail` | Swiss rail: white sheet, black bars, one signal red, condensed stop names, hairline rules. | Trains, trams, any precise line. The default. |
| `enamel` | City enamel sign: deep blue boards, white lettering, a thick red line, ringed interchanges. | Urban tram, metro and bus lines. |
| `harbour` | Harbour notice: sea-chart navy, brass, small-cap serif, a dashed sailing route, a ship's wheel. | Ferries, boats, coastal and island services. |
| `village` | Village bus: large friendly type, sunny yellow, bus green, rounded rows. | Small-town and rural buses, large-print needs. |
| `class` | Class planner: pastel subject tints, thick ink outlines, hard shadows, a marker headline. | School, gym and club week timetables. |

All five draw both modes. `class` is made for `mode: week`; the others are made for routes.

## Pick a theme

- The user named one: use it.
- A ferry or a boat: `harbour`. A village bus or a notice for older readers: `village`.
- A city tram or bus line: `enamel`. A train or a precise line: `rail`.
- A school or gym week: `class`.
- Not sure: render a preview of three themes and let the user choose.
