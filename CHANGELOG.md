# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-14

First release.

### Added

- Agent skill `nutrition-md` for Claude Code, Cursor, Codex and other agents. The skill asks for the user's nutrient values, writes a JSON file, validates it, shows theme previews and renders the label.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `compute`, `pdf` and `themes`.
- US panel in standard, tabular and linear styles. EU table per 100 g and per portion. Ingredient list heaviest first and a bold allergen line.
- Computation from the supplied values only: sums, per serving, %DV from the FDA Daily Values table, and tested US and EU rounding rules.
- Five sheet themes: `fresh`, `farmstand`, `lab`, `bistro` and `pantry`. Print-ready A4 and US Letter, one page.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/nutrition-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/nutrition-md/releases/tag/v0.1.0
