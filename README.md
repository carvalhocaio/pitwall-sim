<div align="center">

<img src="public/favicon.svg" alt="Pitwall Sim" width="64" height="64" />

# Pitwall Sim

**2D Official F1 Broadcast Telemetry & Race Strategy Pitwall (Sumi/Washi Design)**

[![CI & Deploy](https://github.com/carvalhocaio/pitwall-sim/actions/workflows/deploy.yml/badge.svg)](https://github.com/carvalhocaio/pitwall-sim/actions/workflows/deploy.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F97316.svg)](LICENSE)

[**Play Live on GitHub Pages**](https://carvalhocaio.github.io/pitwall-sim/) · [Features](#features) · [Circuits & Strategy](#circuits--strategy) · [Architecture](#architecture) · [Local Setup](#local-development)

</div>

<p align="center">
  <img src="docs/pitwall.png" alt="Pitwall Sim 2D official F1 broadcast pitwall in Sumi Dark theme showing full-width Interlagos GPS circuit, driver strategy + Pirelli + radio stack, timing tower + gap chart, and race-control footer" width="100%" />
</p>

## Overview

**Pitwall Sim** puts you on the Formula 1 pitwall in charge of a two-car team (**Karasuno GP** by default, fully customizable) racing against 18 AI strategists across real GPS circuit geometries. Manage starting compounds, pace modes, ERS deployment, Safety Car pit windows, and rain crossovers in real time while watching undercuts and overcuts unfold on the live telemetry desk.

## Features

- **Official F1 2D Broadcast Map (`TrackCanvas`)**: Top-down vector track rendered from real GPS coordinates (`bacinger/f1-circuits`) with team-colored circular car markers, clickable 20-car grid tags, live **Safety Car (`SC` / `SC IN`)** lead marker on track, DRS active/locked zones, inward pit lanes, dynamic rain streaks, and a live **Pit Exit Ghost** beacon.
- **Full-Width Sumi Dark & Washi Light Layout (`shadcn/ui` + `React Bits` + `Motion`)**: All pitwall panels visible simultaneously across the full viewport — Drivers + Pirelli Strategy + Engineer Radio on the left, 2D Broadcast Map centered, Timing Tower + Gap Chart on the right, and a non-duplicated 4-card Race Control footer (`Lap`, `Flag / SC In This Lap`, `Weather`, `Fastest Lap`).
- **Pre-Race Grid & Starting Lights Sequence**: Pick starting compounds (`SOFT`, `MEDIUM`, `HARD`, `INTER`, `WET`) for both drivers on the grid, then trigger the authentic **5-red-lights** F1 starting gantry sequence (with optional synthesized WebAudio start tones).
- **Authentic F1 Rules & Race Craft Engine**: Deterministic `mulberry32`-seeded sub-tick simulation modeling **Safety Car pack compression** (catch-up delta toward `0.42s` gaps with anti-overtake lock), **`SAFETY CAR IN THIS LAP`** pre-restart warning, **DRS 1-lap lockout** after SC restarts, **mandatory 2-dry-compound rule** (`2-COMP` indicator & `+30s` post-race penalty on dry races), fuel burn, non-linear tire wear cliffs, dirty air, ERS harvest/overtake, VSC/SC cheap pit stops, and double-stack penalties (`+3.5s`).
- **Pirelli Strategy, Timing Tower & Undercut Gap Chart**: Live 1-stop and 2-stop stint recommendations, `INTER` / `WET` crossover detection, 20-car timing tower with grid deltas and chronological used stints, paired with a live Gap-to-Leader SVG chart.
- **Broadcast Event Overlays & Bilingual UI (`PT-BR` / `EN`)**: Non-blocking F1 TV event banners (`SC`, `SC IN THIS LAP`, `VSC`, `GREEN FLAG`, `FINAL 10 LAPS`, `FINAL LAP`, `FASTEST LAP`, waving `CHECKERED FLAG`) and `localStorage` persistence for team customization, circuit, language, speed, and audio preferences.

## Circuits & Strategy

| Circuit | Country | Laps | DRS Zones | Pit Loss (Green / SC) | Key Strategic Trait |
| --- | --- | :---: | :---: | :---: | --- |
| **Interlagos** | São Paulo, BR | 35 | 2 | `20.5s` / `11.2s` | High rain probability (`72%`) & strong undercut |
| **Bahrain** | Sakhir, BH | 57 | 3 | `22.2s` / `12.0s` | High thermal rear-tire wear (`1.24x`) & triple-DRS |
| **Silverstone** | Northamptonshire, UK | 30 | 2 | `20.0s` / `11.0s` | Highest lateral tire degradation (`1.32x`) |
| **Suzuka** | Mie, JP | 30 | 1 | `22.5s` / `12.5s` | Track position & overcut focus |
| **Monza** | Lombardy, IT | 32 | 2 | `24.0s` / `13.5s` | Long pit lane & DRS trains |
| **Red Bull Ring** | Spielberg, AT | 38 | 3 | `20.2s` / `11.0s` | Short lap & triple-DRS overtakes |
| **Monaco** | Monte Carlo, MC | 36 | 1 | `19.5s` / `10.8s` | Extreme overtaking difficulty & high SC risk |

## Architecture

```mermaid
flowchart LR
    UI["Sumi/Washi Pitwall UI<br/>(TrackCanvas 2D, TimingTower, PitwallDeck, Pirelli & Radio, GapChart, PitTelemetryStrip)"] --> Engine["Pure TS Engine<br/>(physics.ts, circuits.ts, trackData.ts)"]
    UI --> Storage["localStorage Preferences<br/>(preferences.ts)"]
    UI --> Audio["WebAudio Synth<br/>(pitRadioAudio.ts)"]
    UI --> I18n["Bilingual Copy<br/>(PT-BR / EN)"]
```

- `src/engine/`: Framework-free deterministic race physics, F1 rules (`SC` pack compression, `SC In This Lap`, DRS restart lock, `2-COMP`), circuit definitions, real GPS track polylines (7 circuits), and Vitest unit tests.
- `src/components/`: Canvas 2D broadcast track map (`TrackCanvas`), driver strategy deck (`PitwallDeck`), `PirelliStrategyCard`, `RadioFeed`, `TimingTower`, `GapChart`, `React Bits` 4-card telemetry footer, broadcast overlays, and Radix modals.
- `src/storage/`: Schema-validated `localStorage` persistence.
- `src/audio/`: Zero-asset synthesized WebAudio pit-radio and start-gantry cues.

## Local Development

```bash
git clone https://github.com/carvalhocaio/pitwall-sim.git
cd pitwall-sim
npm install
npm run dev      # Start Vite dev server
npm test         # Run Vitest unit tests
npm run lint     # Run ESLint
npm run build    # Typecheck (tsc -b) and build production bundle into dist/
```

## Attribution & License

- Real circuit GPS coordinates derived from [`bacinger/f1-circuits`](https://github.com/bacinger/f1-circuits) (MIT License).
- Licensed under the [MIT License](LICENSE).
