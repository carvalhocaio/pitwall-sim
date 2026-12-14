<div align="center">

<img src="public/favicon.svg" alt="Pitwall Sim" width="64" height="64" />

# Pitwall Sim

**3D Formula 1 Race Strategy & Telemetry Pitwall (Three.js + Sumi/Washi Design)**

[![CI & Deploy](https://github.com/carvalhocaio/pitwall-sim/actions/workflows/deploy.yml/badge.svg)](https://github.com/carvalhocaio/pitwall-sim/actions/workflows/deploy.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.177-08080A?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F97316.svg)](LICENSE)

[**Play Live on GitHub Pages**](https://carvalhocaio.github.io/pitwall-sim/) · [Features](#features) · [Circuits & Strategy](#circuits--strategy) · [Architecture](#architecture) · [Local Setup](#local-development)

</div>

<p align="center">
  <img src="docs/pitwall.png" alt="Pitwall Sim 3D Three.js track telemetry desk in Sumi Dark theme showing Interlagos GPS circuit, DRS zones, 20-car timing tower, and spotlight telemetry cards" width="100%" />
</p>

## Overview

**Pitwall Sim** puts you on the Formula 1 pitwall in charge of a two-car team (**Karasuno GP** by default, fully customizable) racing against 18 AI strategists across real GPS circuit geometries. Manage starting compounds, pace modes, ERS deployment, Safety Car pit windows, and rain crossovers in real time while watching undercuts and overcuts unfold on the live telemetry desk.

## Features

- **Real GPS 3D Circuit Telemetry (`Three.js` + `OrbitControls` + `Raycaster`)**: 3D track ribbon built from real GPS coordinates (`bacinger/f1-circuits`) with highlighted DRS zones, inward pit lanes, 3D rain particles, camera presets (`Iso`, `Top`, `Low`), clickable 20-car grid, and a live **Pit Exit Ghost** beacon.
- **Sumi Dark & Washi Light Design System (`shadcn/ui` + `React Bits` + `Motion`)**: Japanese architectural minimalism with zero-radius hairline framing, `DecryptedText`, `SpotlightCard`, `NumberTicker`, tabbed Pitwall/Strategy/Radio rail, and instant theme switching.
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
    UI["Sumi/Washi Pitwall UI<br/>(TrackStage3D, TimingTower, PitwallDeck, Pirelli & Gap, PitTelemetryStrip)"] --> Engine["Pure TS Engine<br/>(physics.ts, circuits.ts, trackData.ts)"]
    UI --> Storage["localStorage Preferences<br/>(preferences.ts)"]
    UI --> Audio["WebAudio Synth<br/>(pitRadioAudio.ts)"]
    UI --> I18n["Bilingual Copy<br/>(PT-BR / EN)"]
```

- `src/engine/`: Framework-free deterministic race physics, circuit definitions, real GPS track polylines, and Vitest unit tests.
- `src/components/`: `Three.js` 3D track renderer (`TrackStage3D`), `shadcn/ui` tabbed Pitwall/Strategy/Radio rail, `React Bits` telemetry strip, timing tower, broadcast overlays, and Radix modals.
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
