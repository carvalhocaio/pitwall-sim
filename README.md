<div align="center">

<img src="public/favicon.svg" alt="Pitwall Sim" width="64" height="64" />

# Pitwall Sim

**Formula 1 Race Strategy & Live 2D Telemetry Simulator**

[![CI & Deploy](https://github.com/carvalhocaio/pitwall-sim/actions/workflows/deploy.yml/badge.svg)](https://github.com/carvalhocaio/pitwall-sim/actions/workflows/deploy.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B.svg)](LICENSE)

[**Play Live on GitHub Pages**](https://carvalhocaio.github.io/pitwall-sim/) · [Features](#features) · [Circuits & Strategy](#circuits--strategy) · [Architecture](#architecture) · [Local Setup](#local-development)

</div>

<p align="center">
  <img src="docs/demo.gif" alt="Pitwall Sim live gameplay demo showing starting lights, 2D GPS track map, timing tower, Pirelli strategy window, and undercut gap chart" width="100%" />
</p>

## Overview

**Pitwall Sim** puts you on the Formula 1 pitwall in charge of a two-car team (**Karasuno GP** by default, fully customizable) racing against 18 AI strategists across real GPS circuit geometries. Manage starting compounds, pace modes, ERS deployment, Safety Car pit windows, and rain crossovers in real time while watching undercuts and overcuts unfold on the live telemetry desk.

## Features

- **Real GPS Circuit Telemetry (60fps Canvas)**: Aspect-ratio-preserving 2D track renderer built from real GPS coordinates (`bacinger/f1-circuits`) with highlighted DRS zones, inward pit lanes, wet-surface rain streaks, and a live **Pit Exit Ghost** marker showing where your driver will rejoin before you commit to boxing.
- **Pre-Race Grid & Starting Lights Sequence**: Pick starting compounds (`SOFT`, `MEDIUM`, `HARD`, `INTER`, `WET`) for both drivers on the grid, then trigger the authentic **5-red-lights** F1 starting gantry sequence (with optional synthesized WebAudio start tones).
- **Pirelli Strategy & Pit Window Broadcast Card**: Live 1-stop and 2-stop stint recommendations tailored per circuit, highlighting when optimal pit windows open or when track wetness triggers an `INTER` / `WET` crossover.
- **Physics & Race Craft Engine**: Deterministic `mulberry32`-seeded sub-tick simulation modeling fuel burn, non-linear tire wear cliffs, dirty air, DRS slipstreams, ERS harvest/overtake, VSC/Safety Car cheap pit stops, and double-stack penalties (`+3.5s`).
- **Live Timing Tower & Undercut Gap Chart**: 20-car broadcast timing tower displaying grid deltas, chronological **used tire stints**, active compound age, gaps, and purple/green lap times paired with an interactive Gap-to-Leader SVG chart.
- **Broadcast Event Overlays & Bilingual UI (`PT-BR` / `EN`)**: Non-blocking F1 TV event banners (`SC`, `VSC`, `GREEN FLAG`, `FINAL 10 LAPS`, `FINAL LAP`, `FASTEST LAP`, waving `CHECKERED FLAG`) and `localStorage` persistence for team customization, circuit, language, speed, and audio preferences.

## Circuits & Strategy

| Circuit | Country | Laps | DRS Zones | Pit Loss (Green / SC) | Key Strategic Trait |
| --- | --- | :---: | :---: | :---: | --- |
| **Interlagos** | São Paulo, BR | 35 | 2 | `20.5s` / `11.2s` | High rain probability (`72%`) & strong undercut |
| **Silverstone** | Northamptonshire, UK | 30 | 2 | `20.0s` / `11.0s` | Highest lateral tire degradation (`1.32x`) |
| **Suzuka** | Mie, JP | 30 | 1 | `22.5s` / `12.5s` | Track position & overcut focus |
| **Monza** | Lombardy, IT | 32 | 2 | `24.0s` / `13.5s` | Long pit lane & DRS trains |
| **Red Bull Ring** | Spielberg, AT | 38 | 3 | `20.2s` / `11.0s` | Short lap & triple-DRS overtakes |
| **Monaco** | Monte Carlo, MC | 36 | 1 | `19.5s` / `10.8s` | Extreme overtaking difficulty & high SC risk |

## Architecture

```mermaid
flowchart LR
    UI["React Cockpit<br/>(TrackCanvas, TimingTower, PitwallDeck, GapChart)"] --> Engine["Pure TS Engine<br/>(physics.ts, circuits.ts, trackData.ts)"]
    UI --> Storage["localStorage Preferences<br/>(preferences.ts)"]
    UI --> Audio["WebAudio Synth<br/>(pitRadioAudio.ts)"]
    UI --> I18n["Bilingual Copy<br/>(PT-BR / EN)"]
```

- `src/engine/`: Framework-free deterministic race physics, circuit definitions, real GPS track polylines, and Vitest unit tests.
- `src/components/`: Canvas 2D track renderer, SVG gap chart, timing tower, Pirelli strategy card, dual-driver deck, broadcast overlays, and modals.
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
