# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

澄观 (Cheng Guan) — a single-page Chinese BaZi (生辰八字 / "Four Pillars") calculator. Given a birth date, time, and place, it computes the year/month/day/hour ganzhi pillars (天干地支) and a Five Elements (五行) breakdown, adjusted for true solar time. Framed as cultural/reflective analysis, not fortune-telling — copy throughout explicitly disclaims deterministic "fate" readings.

## Commands

```bash
npm run dev     # start Next.js dev server (Turbopack/webpack per next.config.ts)
npm run build   # production build
npm run start   # serve production build
```

There is no test suite, linter, or CI config in this repo. `tsc` is not run as a standalone script; type checking happens implicitly via `next build` (`tsconfig.json` has `noEmit: true`).

## Architecture

This is a Next.js **App Router** project, but effectively a single page:

- `app/layout.tsx` — root HTML shell, sets `lang="zh-CN"` and page metadata. No providers, no fonts config beyond what's in CSS.
- `app/page.tsx` — the entire application: BaZi domain logic (constants + pure calculation functions) and the UI (`Home` component + `ResultPanel`) live in one file. There is no `lib/`, `components/`, or `utils/` split — when adding features, decide deliberately whether this file should finally be split up, since currently everything is co-located by design/convenience.
- `app/globals.css` — all styling (no CSS modules, no Tailwind, no CSS-in-JS). Custom properties for the paper/ink color palette are defined at the top and reused throughout.
- `public/assets/` and `assets/` — both contain `four-pillars-relation.png` (the concept diagram embedded in the page). `public/assets/` is what's actually served at `/assets/...`; the top-level `assets/` looks like a source/original copy.

### Root-level standalone HTML files (not part of the Next.js app)

- `index.html` — the **original static prototype**: a self-contained HTML file with inline `<style>` and inline `<script>` implementing the *same* BaZi calculation logic (`jdn`, `getYearPillar`, `monthTerms`, etc.) in vanilla JS/DOM instead of React. `app/page.tsx` was ported from this file. Treat it as a historical/design reference, not a build target — it is not wired into `npm run dev`/`build`, and editing it will not affect the deployed app.
- `sexagenary-mockups.html` — a standalone visual mockup exploring layouts for the 60-term sexagenary cycle (六十甲子). Also not part of the Next.js build.

When the BaZi calculation logic changes, `app/page.tsx` is the source of truth for the live app — `index.html` will drift out of sync unless someone deliberately updates it too.

## Domain logic conventions (app/page.tsx)

The calculation pipeline in `handleSubmit` runs in this order — replicate it if adding new derived fields:

1. Parse clock date/time from form input.
2. Convert to **true solar time** (`toTrueSolarTime`): applies longitude offset from the 120°E (UTC+8) standard meridian plus the equation of time (`equationOfTimeMinutes`), a sinusoidal approximation — not a precise ephemeris.
3. Compute the four pillars from the *solar-corrected* date, not the raw clock time:
   - Year pillar (`getYearPillar`): switches at 立春 (Feb 4, hardcoded), referenced against a `1984` (甲子 year) epoch.
   - Month pillar (`getMonthPillar`): branch from a hardcoded solar-term table (`monthTerms`, approximate dates, not exact minute-level solar terms), stem derived from the year stem via the standard five-tiger (五虎遁) rule.
   - Day pillar (`getDayPillar`): via Julian Day Number (`jdn`) modulo 60.
   - Hour pillar (`getHourPillar`): branch from the clock hour (2-hour blocks, 23:00 wraps to 子), stem via the five-rat (五鼠遁) rule keyed on the day stem.
4. Count Five Elements occurrences across all 8 stem/branch characters (`countElements`).

Notes for correctness-sensitive changes:
- `placeLongitudes` is a hand-maintained lookup of Chinese provinces/cities to longitude, used to auto-fill the longitude field via substring match (`longitudeForPlace`). Adding place support means extending this table.
- The month/solar-term switch dates are approximations by design (per the in-page disclaimer telling users to cross-check with a professional calendar for precision work) — don't "fix" them to be exact without discussing, since the tradeoff is intentional.
- Types (`Stem`, `Branch`, `ElementName`, `Pillar`, `Pillars`, `ResultData`) are defined locally in `page.tsx`; there's no shared `types/` directory.

## UI conventions

- Everything is one client component (`"use client"` at the top of `page.tsx`); state is local `useState`, no external state management or data fetching.
- Styling uses plain class names matching selectors in `globals.css` (BEM-ish, e.g. `.pillar-diagram-frame`, `.flow-card`, `.bar-row`), plus a couple of inline CSS custom properties (`--w`, `--c`) set via the `style` prop for the dynamic element bar chart.
- All user-facing copy is in Simplified Chinese.
