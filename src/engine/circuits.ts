import { REAL_TRACK_GEOMETRIES } from "./trackData";
import type { CircuitDef, CircuitId, Point2D } from "./types";

export const CIRCUITS: Record<CircuitId, CircuitDef> = {
  interlagos: {
    id: "interlagos",
    name: "Interlagos",
    country: "São Paulo, BR",
    totalLaps: 35,
    baseLapTimeSec: 71.5,
    pitLossGreenSec: 20.5,
    pitLossScSec: 11.2,
    overtakeDifficulty: 0.34,
    tireWearFactor: 1.05,
    rainLikelihood: 0.72,
    scMultiplier: 1.15,
    pitEntryProgress: 0.91,
    pitExitProgress: 0.06,
    drsZones: [
      { startProgress: 0.93, endProgress: 0.05 },
      { startProgress: 0.2, endProgress: 0.31 },
    ],
    sectorSplits: [0.32, 0.69],
    controlPoints: REAL_TRACK_GEOMETRIES.interlagos.points,
    pitLanePoints: REAL_TRACK_GEOMETRIES.interlagos.pitLanePoints,
  },
  bahrain: {
    id: "bahrain",
    name: "Bahrain",
    country: "Sakhir, BH",
    totalLaps: 57,
    baseLapTimeSec: 89.8,
    pitLossGreenSec: 21.5,
    pitLossScSec: 12.0,
    overtakeDifficulty: 0.29,
    tireWearFactor: 1.24,
    rainLikelihood: 0.06,
    scMultiplier: 1.05,
    pitEntryProgress: 0.91,
    pitExitProgress: 0.07,
    drsZones: [
      { startProgress: 0.92, endProgress: 0.08 },
      { startProgress: 0.15, endProgress: 0.24 },
      { startProgress: 0.75, endProgress: 0.86 },
    ],
    sectorSplits: [0.31, 0.67],
    controlPoints: REAL_TRACK_GEOMETRIES.bahrain.points,
    pitLanePoints: REAL_TRACK_GEOMETRIES.bahrain.pitLanePoints,
  },
  silverstone: {
    id: "silverstone",
    name: "Silverstone",
    country: "Northamptonshire, UK",
    totalLaps: 30,
    baseLapTimeSec: 88.2,
    pitLossGreenSec: 20.0,
    pitLossScSec: 11.0,
    overtakeDifficulty: 0.42,
    tireWearFactor: 1.32,
    rainLikelihood: 0.55,
    scMultiplier: 1.0,
    pitEntryProgress: 0.92,
    pitExitProgress: 0.06,
    drsZones: [
      { startProgress: 0.25, endProgress: 0.36 },
      { startProgress: 0.74, endProgress: 0.85 },
    ],
    sectorSplits: [0.34, 0.68],
    controlPoints: REAL_TRACK_GEOMETRIES.silverstone.points,
    pitLanePoints: REAL_TRACK_GEOMETRIES.silverstone.pitLanePoints,
  },
  suzuka: {
    id: "suzuka",
    name: "Suzuka",
    country: "Mie, JP",
    totalLaps: 30,
    baseLapTimeSec: 90.4,
    pitLossGreenSec: 22.5,
    pitLossScSec: 12.5,
    overtakeDifficulty: 0.66,
    tireWearFactor: 1.18,
    rainLikelihood: 0.48,
    scMultiplier: 1.05,
    pitEntryProgress: 0.93,
    pitExitProgress: 0.07,
    drsZones: [{ startProgress: 0.94, endProgress: 0.06 }],
    sectorSplits: [0.35, 0.71],
    controlPoints: REAL_TRACK_GEOMETRIES.suzuka.points,
    pitLanePoints: REAL_TRACK_GEOMETRIES.suzuka.pitLanePoints,
  },
  monza: {
    id: "monza",
    name: "Monza",
    country: "Lombardy, IT",
    totalLaps: 32,
    baseLapTimeSec: 80.5,
    pitLossGreenSec: 24.0,
    pitLossScSec: 13.5,
    overtakeDifficulty: 0.28,
    tireWearFactor: 0.82,
    rainLikelihood: 0.26,
    scMultiplier: 1.1,
    pitEntryProgress: 0.9,
    pitExitProgress: 0.09,
    drsZones: [
      { startProgress: 0.9, endProgress: 0.09 },
      { startProgress: 0.68, endProgress: 0.82 },
    ],
    sectorSplits: [0.32, 0.65],
    controlPoints: REAL_TRACK_GEOMETRIES.monza.points,
    pitLanePoints: REAL_TRACK_GEOMETRIES.monza.pitLanePoints,
  },
  redbullring: {
    id: "redbullring",
    name: "Red Bull Ring",
    country: "Spielberg, AT",
    totalLaps: 38,
    baseLapTimeSec: 66.5,
    pitLossGreenSec: 20.2,
    pitLossScSec: 11.0,
    overtakeDifficulty: 0.26,
    tireWearFactor: 0.98,
    rainLikelihood: 0.46,
    scMultiplier: 1.0,
    pitEntryProgress: 0.92,
    pitExitProgress: 0.07,
    drsZones: [
      { startProgress: 0.93, endProgress: 0.08 },
      { startProgress: 0.1, endProgress: 0.28 },
      { startProgress: 0.32, endProgress: 0.47 },
    ],
    sectorSplits: [0.3, 0.66],
    controlPoints: REAL_TRACK_GEOMETRIES.redbullring.points,
    pitLanePoints: REAL_TRACK_GEOMETRIES.redbullring.pitLanePoints,
  },
  monaco: {
    id: "monaco",
    name: "Monaco",
    country: "Monte Carlo, MC",
    totalLaps: 36,
    baseLapTimeSec: 72.8,
    pitLossGreenSec: 19.5,
    pitLossScSec: 10.8,
    overtakeDifficulty: 0.91,
    tireWearFactor: 0.68,
    rainLikelihood: 0.34,
    scMultiplier: 1.9,
    pitEntryProgress: 0.92,
    pitExitProgress: 0.05,
    drsZones: [{ startProgress: 0.93, endProgress: 0.05 }],
    sectorSplits: [0.35, 0.7],
    controlPoints: REAL_TRACK_GEOMETRIES.monaco.points,
    pitLanePoints: REAL_TRACK_GEOMETRIES.monaco.pitLanePoints,
  },
};

export interface SampledTrack {
  points: Point2D[];
  cumulativeLengths: number[];
  totalLength: number;
}

const trackCache = new Map<CircuitId, SampledTrack>();
const curvatureCache = new Map<CircuitId, Float32Array>();

/**
 * Builds an arc-length parameterized closed loop from real GPS vertices,
 * subdividing longer straight segments so DRS zone highlighting & car motion are crisp.
 */
export function getSampledTrack(circuitId: CircuitId): SampledTrack {
  const cached = trackCache.get(circuitId);
  if (cached) return cached;

  const raw = CIRCUITS[circuitId].controlPoints;
  const n = raw.length;
  const points: Point2D[] = [];
  const maxStep = 0.015;

  for (let i = 0; i < n; i++) {
    const a = raw[i];
    const b = raw[(i + 1) % n];
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    const subdiv = Math.max(1, Math.ceil(segLen / maxStep));
    for (let s = 0; s < subdiv; s++) {
      const t = s / subdiv;
      points.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      });
    }
  }

  const cumulativeLengths: number[] = [0];
  let totalLength = 0;
  for (let i = 1; i <= points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i % points.length];
    const seg = Math.hypot(curr.x - prev.x, curr.y - prev.y);
    totalLength += seg;
    cumulativeLengths.push(totalLength);
  }

  const sampled: SampledTrack = { points, cumulativeLengths, totalLength };
  trackCache.set(circuitId, sampled);
  return sampled;
}

/**
 * Interpolates a 2D point on the closed track for progress in [0, 1).
 */
export function pointAtProgress(circuitId: CircuitId, rawProgress: number): Point2D {
  const track = getSampledTrack(circuitId);
  const progress = ((rawProgress % 1) + 1) % 1;
  const targetLen = progress * track.totalLength;
  const cum = track.cumulativeLengths;

  let lo = 0;
  let hi = track.points.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cum[mid] <= targetLen) lo = mid;
    else hi = mid - 1;
  }

  const segStart = cum[lo];
  const segEnd = cum[lo + 1];
  const frac = segEnd > segStart ? (targetLen - segStart) / (segEnd - segStart) : 0;
  const a = track.points[lo];
  const b = track.points[(lo + 1) % track.points.length];

  return {
    x: a.x + (b.x - a.x) * frac,
    y: a.y + (b.y - a.y) * frac,
  };
}

/**
 * Checks whether a lapProgress (0..1) lies inside any DRS zone (handles wrap-around over 1.0 -> 0.0).
 */
export function isInDrsZone(circuit: CircuitDef, progress: number): boolean {
  const p = ((progress % 1) + 1) % 1;
  return circuit.drsZones.some((z) => {
    if (z.startProgress <= z.endProgress) {
      return p >= z.startProgress && p <= z.endProgress;
    }
    return p >= z.startProgress || p <= z.endProgress;
  });
}

const CURVATURE_SAMPLES = 240;

function getCurvatureTable(circuitId: CircuitId): Float32Array {
  const cached = curvatureCache.get(circuitId);
  if (cached) return cached;

  const raw = new Float32Array(CURVATURE_SAMPLES);
  const delta = 0.012;
  for (let i = 0; i < CURVATURE_SAMPLES; i++) {
    const p = i / CURVATURE_SAMPLES;
    const prev = pointAtProgress(circuitId, p - delta);
    const curr = pointAtProgress(circuitId, p);
    const next = pointAtProgress(circuitId, p + delta);
    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    if (len1 < 1e-6 || len2 < 1e-6) {
      raw[i] = 0;
      continue;
    }
    const cosTheta = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (len1 * len2)));
    const angle = Math.acos(cosTheta);
    raw[i] = Math.min(1, angle / (Math.PI * 0.42));
  }

  // Blend slight braking lookahead + smoothing so speed ramps cleanly into corners
  const table = new Float32Array(CURVATURE_SAMPLES);
  for (let i = 0; i < CURVATURE_SAMPLES; i++) {
    const cPrev = raw[(i - 1 + CURVATURE_SAMPLES) % CURVATURE_SAMPLES];
    const cHere = raw[i];
    const cNext1 = raw[(i + 1) % CURVATURE_SAMPLES];
    const cNext2 = raw[(i + 2) % CURVATURE_SAMPLES];
    const cNext4 = raw[(i + 4) % CURVATURE_SAMPLES];
    const smoothed = (cPrev + cHere * 2 + cNext1) / 4;
    table[i] = Math.min(1, Math.max(smoothed, cNext2 * 0.78, cNext4 * 0.48));
  }

  curvatureCache.set(circuitId, table);
  return table;
}

/**
 * Returns normalized corner severity in [0, 1] (0 = straight, 1 = tight hairpin).
 */
export function trackCurvatureAtProgress(circuitId: CircuitId, rawProgress: number): number {
  const table = getCurvatureTable(circuitId);
  const p = ((rawProgress % 1) + 1) % 1;
  const scaled = p * CURVATURE_SAMPLES;
  const i0 = Math.floor(scaled) % CURVATURE_SAMPLES;
  const i1 = (i0 + 1) % CURVATURE_SAMPLES;
  const frac = scaled - Math.floor(scaled);
  return table[i0] + (table[i1] - table[i0]) * frac;
}
