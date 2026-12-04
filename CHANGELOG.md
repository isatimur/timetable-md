# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-04

First release.

### Added

- Agent skill `timetable-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a YAML file, validates it, shows theme previews and renders the page.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`. It reads YAML and JSON.
- Route timetables: stops down, trips across, 12-hour (PM in bold) or 24-hour clock, footnote letters on stops, times and trips, "then every N minutes until" for regular runs, and a line diagram strip with interchanges and loops.
- Pocket fold-out: three panels on one sideways sheet.
- Week timetables: days across, periods down, double lessons, breaks and a tint for every subject.
- Validation: times increase along every trip, every trip has one time for each stop, every footnote is defined.
- Five themes: `rail`, `enamel`, `harbour`, `village` and `class`.
- Print-ready HTML for A4 and US Letter, landscape or portrait. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/timetable-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/timetable-md/releases/tag/v0.1.0
