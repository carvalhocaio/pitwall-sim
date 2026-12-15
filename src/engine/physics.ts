import { CIRCUITS, isInDrsZone, trackCurvatureAtProgress } from "./circuits";
import { DEFAULT_TEAM, RIVAL_GRID } from "./roster";
import type {
  CarState,
  CircuitDef,
  CircuitId,
  Compound,
  ErsMode,
  FlagStatus,
  PaceMode,
  PirelliRecommendation,
  PitExitPrediction,
  RaceState,
  RadioMessage,
  StartingCompounds,
  TeamCustomization,
  WeatherCondition,
} from "./types";

export interface CompoundSpec {
  label: string;
  shortLabel: string;
  color: string;
  paceDeltaSec: number;
  wearPerLapPct: number;
  cliffThresholdPct: number;
  isWetTire: boolean;
}

export const COMPOUND_SPECS: Record<Compound, CompoundSpec> = {
  SOFT: {
    label: "Soft",
    shortLabel: "S",
    color: "#FF3B30",
    paceDeltaSec: -0.78,
    wearPerLapPct: 6.6,
    cliffThresholdPct: 28,
    isWetTire: false,
  },
  MEDIUM: {
    label: "Medium",
    shortLabel: "M",
    color: "#FFD60A",
    paceDeltaSec: 0,
    wearPerLapPct: 3.9,
    cliffThresholdPct: 22,
    isWetTire: false,
  },
  HARD: {
    label: "Hard",
    shortLabel: "H",
    color: "#F1F5F9",
    paceDeltaSec: 0.56,
    wearPerLapPct: 2.35,
    cliffThresholdPct: 18,
    isWetTire: false,
  },
  INTER: {
    label: "Inter",
    shortLabel: "I",
    color: "#34C759",
    paceDeltaSec: 1.5,
    wearPerLapPct: 3.3,
    cliffThresholdPct: 20,
    isWetTire: true,
  },
  WET: {
    label: "Wet",
    shortLabel: "W",
    color: "#0A84FF",
    paceDeltaSec: 2.9,
    wearPerLapPct: 2.7,
    cliffThresholdPct: 18,
    isWetTire: true,
  },
};

export const PACE_MODES: Record<
  PaceMode,
  { paceDeltaSec: number; wearMult: number }
> = {
  CONSERVE: { paceDeltaSec: 0.48, wearMult: 0.72 },
  BALANCED: { paceDeltaSec: 0, wearMult: 1.0 },
  PUSH: { paceDeltaSec: -0.42, wearMult: 1.32 },
  ATTACK: { paceDeltaSec: -0.78, wearMult: 1.72 },
};

export const ERS_MODES: Record<
  ErsMode,
  { paceDeltaSec: number; ersDeltaPerLap: number }
> = {
  HARVEST: { paceDeltaSec: 0.25, ersDeltaPerLap: 11 },
  BALANCED: { paceDeltaSec: 0, ersDeltaPerLap: 1.5 },
  OVERTAKE: { paceDeltaSec: -0.55, ersDeltaPerLap: -18 },
};

/** Deterministic mulberry32 PRNG */
function nextRand(state: { rngState: number }): number {
  state.rngState = (state.rngState + 0x6d2b79f5) | 0;
  let t = state.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function computePitSpanLaps(circuit: CircuitDef): number {
  return 1 - circuit.pitEntryProgress + circuit.pitExitProgress;
}

export function computePitTraversalDuration(
  circuit: CircuitDef,
  flag: FlagStatus,
  doubleStackPenaltySec = 0,
): number {
  const netLoss =
    flag === "SC" || flag === "VSC"
      ? circuit.pitLossScSec
      : circuit.pitLossGreenSec;
  const pitSpanLaps = computePitSpanLaps(circuit);
  const normalTraverseSec = pitSpanLaps * circuit.baseLapTimeSec;
  return netLoss + normalTraverseSec + doubleStackPenaltySec;
}

export function weatherConditionFromWetness(wetness: number): WeatherCondition {
  if (wetness >= 0.68) return "HEAVY_RAIN";
  if (wetness >= 0.34) return "LIGHT_RAIN";
  if (wetness >= 0.12) return "DAMP";
  return "DRY";
}

/**
 * Computes weather mismatch pace penalty (seconds/lap) and wear multiplier.
 */
export function computeWeatherPenalty(
  compound: Compound,
  trackWetness: number,
): { pacePenaltySec: number; wearMult: number } {
  if (compound === "SOFT" || compound === "MEDIUM" || compound === "HARD") {
    if (trackWetness <= 0.16) return { pacePenaltySec: 0, wearMult: 1 };
    const excess = (trackWetness - 0.16) / 0.84;
    return {
      pacePenaltySec: 1.2 + excess * excess * 13.5,
      wearMult: 1 + excess * 0.45,
    };
  }

  if (compound === "INTER") {
    if (trackWetness < 0.15) {
      const dryness = (0.15 - trackWetness) / 0.15;
      return { pacePenaltySec: 1.6 + dryness * 2.1, wearMult: 1.5 + dryness * 0.9 };
    }
    if (trackWetness > 0.74) {
      const flood = (trackWetness - 0.74) / 0.26;
      return { pacePenaltySec: flood * 4.4, wearMult: 1.1 };
    }
    return { pacePenaltySec: 0, wearMult: 1 };
  }

  // WET
  if (trackWetness < 0.42) {
    const dryness = (0.42 - trackWetness) / 0.42;
    return { pacePenaltySec: 2.2 + dryness * 4.2, wearMult: 1.5 + dryness * 1.1 };
  }
  return { pacePenaltySec: 0, wearMult: 1 };
}

const CIRCUIT_TOP_SPEED_KMH: Record<CircuitId, number> = {
  interlagos: 326,
  bahrain: 328,
  silverstone: 325,
  suzuka: 318,
  monza: 342,
  redbullring: 324,
  monaco: 288,
};

function computeTargetSpeedKmh(
  car: CarState,
  circuit: CircuitDef,
  state: RaceState,
  isHeldBehind: boolean,
  aheadSpeedKmh: number | null,
): number {
  if (car.inPit) {
    return circuit.id === "monaco" ? 60 : 80;
  }
  if (car.finished) {
    return 125;
  }

  const curvature = trackCurvatureAtProgress(circuit.id, car.lapProgress);
  const topStraight = CIRCUIT_TOP_SPEED_KMH[circuit.id];
  const minCorner = circuit.id === "monaco" ? 68 : 84;
  const baseSpeed =
    minCorner + (topStraight - minCorner) * Math.pow(1 - curvature, 1.3);

  const drsBonus = car.drsActive ? 16 * (1 - curvature * 0.65) : 0;
  const ersBonus =
    car.ersMode === "OVERTAKE" && car.ersPct > 2
      ? 9
      : car.ersMode === "HARVEST"
        ? -5
        : 0;
  const paceBonus =
    car.paceMode === "ATTACK"
      ? 6
      : car.paceMode === "PUSH"
        ? 3
        : car.paceMode === "CONSERVE"
          ? -6
          : 0;

  const weatherSpec = computeWeatherPenalty(car.compound, state.weather.trackWetness);
  const weatherPenalty =
    state.weather.trackWetness * 22 + Math.min(18, weatherSpec.pacePenaltySec * 1.4);
  const wearPenalty = Math.max(0, 50 - car.tireWearPct) * 0.16;
  const skillBonus = -car.skill * 6;

  let target = Math.max(
    64,
    baseSpeed + drsBonus + ersBonus + paceBonus + skillBonus - weatherPenalty - wearPenalty,
  );

  if (state.flag === "SC") {
    target = Math.min(target, 165);
  } else if (state.flag === "VSC") {
    target = Math.min(target * 0.72, 225);
  }

  if (isHeldBehind && aheadSpeedKmh !== null && aheadSpeedKmh > 0) {
    target = Math.min(target, Math.max(68, aheadSpeedKmh - 2));
  }

  return target;
}

function updateCarSpeed(car: CarState, targetKmh: number, dtSec: number): void {
  const rate = targetKmh < car.speedKmh ? 3.2 : 2.1;
  const alpha = 1 - Math.exp(-dtSec * rate);
  car.speedKmh = Math.max(0, car.speedKmh + (targetKmh - car.speedKmh) * alpha);
}

/**
 * Computes effective lap time (seconds) for a car given tire wear, fuel, ERS, DRS, and weather.
 */
export function computeEffectiveLapTime(
  car: CarState,
  circuit: CircuitDef,
  trackWetness: number,
  flag: FlagStatus,
): number {
  if (flag === "SC") {
    return circuit.baseLapTimeSec * 1.46;
  }
  if (flag === "VSC") {
    return circuit.baseLapTimeSec * 1.35;
  }

  const spec = COMPOUND_SPECS[car.compound];
  const fuelRemainingFraction = Math.max(
    0,
    1 - (car.lap - 1) / Math.max(1, circuit.totalLaps),
  );
  const fuelPenaltySec = fuelRemainingFraction * 1.05;

  // Smooth linear degradation + steep non-linear cliff below threshold
  const wearLost = 100 - car.tireWearPct;
  const linearDegSec = wearLost * 0.022;
  const cliffDelta = Math.max(0, spec.cliffThresholdPct - car.tireWearPct);
  const cliffPenaltySec = Math.pow(cliffDelta, 1.35) * 0.11;

  const paceAdj = PACE_MODES[car.paceMode].paceDeltaSec;
  const ersAdj =
    car.ersMode === "OVERTAKE" && car.ersPct <= 2
      ? 0
      : ERS_MODES[car.ersMode].paceDeltaSec;

  const drsAdj = car.drsActive ? -0.55 : 0;
  const dirtyAirAdj =
    !car.drsActive && car.intervalToAheadSec > 0 && car.intervalToAheadSec < 0.9
      ? 0.16
      : 0;

  const weather = computeWeatherPenalty(car.compound, trackWetness);

  const raw =
    circuit.baseLapTimeSec +
    car.skill +
    spec.paceDeltaSec +
    fuelPenaltySec +
    linearDegSec +
    cliffPenaltySec +
    paceAdj +
    ersAdj +
    drsAdj +
    dirtyAirAdj +
    weather.pacePenaltySec;

  return Math.max(circuit.baseLapTimeSec * 0.86, raw);
}

function pushRadio(
  state: RaceState,
  msg: Omit<RadioMessage, "id" | "lap" | "timeSec">,
): void {
  const rival = msg.params?.rival;
  const isDuplicate = state.radioLog.some(
    (existing) =>
      existing.key === msg.key &&
      existing.carCode === msg.carCode &&
      existing.params?.rival === rival &&
      state.elapsedSec - existing.timeSec < 18,
  );
  if (isDuplicate) return;

  const entry: RadioMessage = {
    ...msg,
    id: `rad-${state.radioLog.length + 1}-${Math.round(state.elapsedSec * 10)}`,
    lap: state.currentLap,
    timeSec: state.elapsedSec,
  };
  state.radioLog = [entry, ...state.radioLog].slice(0, 40);
}

function createInitialCars(
  circuit: CircuitDef,
  team: TeamCustomization,
  rng: { rngState: number },
  startingCompounds: StartingCompounds = { player1: "MEDIUM", player2: "SOFT" },
): CarState[] {
  // Player starts P7 and P11 for exciting midfield strategy battles
  const cars: CarState[] = [];
  const rivals = RIVAL_GRID.map((r) => ({ ...r }));

  const p1Compound = startingCompounds.player1;
  const p2Compound = startingCompounds.player2;
  const defaultNext = (c: Compound): Compound =>
    c === "HARD" ? "MEDIUM" : "HARD";

  const player1: CarState = {
    id: "player-1",
    code: team.driver1Code.toUpperCase().slice(0, 3) || "CAR",
    name: team.driver1Name || "Driver 1",
    number: team.driver1Number || 11,
    team: team.teamName || "Karasuno GP",
    color: team.primaryColor || "#F59E0B",
    isPlayer: true,
    skill: -0.24,
    position: 7,
    lap: 1,
    lapProgress: 0,
    totalDistance: 0,
    raceTimeSec: 0,
    gapToLeaderSec: 0,
    intervalToAheadSec: 0,
    lastLapSec: null,
    bestLapSec: null,
    compound: p1Compound,
    tireWearPct: 100,
    tireAgeLaps: 0,
    paceMode: "BALANCED",
    ersPct: 80,
    ersMode: "BALANCED",
    boxThisLap: false,
    nextCompound: defaultNext(p1Compound),
    inPit: false,
    pitTimerRemainingSec: 0,
    pitCount: 0,
    drsActive: false,
    stints: [{ compound: p1Compound, startLap: 1, endLap: null }],
    finished: false,
    finishPosition: null,
    finishTimeSec: null,
    compoundPenaltySec: 0,
    gridPosition: 7,
    overtakeCooldownSec: 0,
    aiAggression: 0.5,
    speedKmh: 0,
  };

  const player2: CarState = {
    ...player1,
    id: "player-2",
    code: team.driver2Code.toUpperCase().slice(0, 3) || "HIN",
    name: team.driver2Name || "Driver 2",
    number: team.driver2Number || 27,
    skill: -0.15,
    position: 11,
    compound: p2Compound,
    nextCompound: defaultNext(p2Compound),
    stints: [{ compound: p2Compound, startLap: 1, endLap: null }],
    gridPosition: 11,
  };

  let rivalIdx = 0;
  for (let gridPos = 1; gridPos <= 20; gridPos++) {
    if (gridPos === 7) {
      cars.push(player1);
      continue;
    }
    if (gridPos === 11) {
      cars.push(player2);
      continue;
    }
    const r = rivals[rivalIdx++];
    const startCompound: Compound =
      gridPos <= 6 ? (nextRand(rng) < 0.55 ? "SOFT" : "MEDIUM") : nextRand(rng) < 0.45 ? "MEDIUM" : "HARD";
    const nextDefault: Compound = startCompound === "HARD" ? "MEDIUM" : "HARD";

    cars.push({
      id: r.id,
      code: r.code,
      name: r.name,
      number: r.number,
      team: r.team,
      color: r.color,
      isPlayer: false,
      skill: r.skill,
      position: gridPos,
      lap: 1,
      lapProgress: 0,
      totalDistance: 0,
      raceTimeSec: 0,
      gapToLeaderSec: 0,
      intervalToAheadSec: 0,
      lastLapSec: null,
      bestLapSec: null,
      compound: startCompound,
      tireWearPct: 100,
      tireAgeLaps: 0,
      paceMode: "BALANCED",
      ersPct: 80,
      ersMode: "BALANCED",
      boxThisLap: false,
      nextCompound: nextDefault,
      inPit: false,
      pitTimerRemainingSec: 0,
      pitCount: 0,
      drsActive: false,
      stints: [{ compound: startCompound, startLap: 1, endLap: null }],
      finished: false,
      finishPosition: null,
      finishTimeSec: null,
      compoundPenaltySec: 0,
      gridPosition: gridPos,
      overtakeCooldownSec: 0,
      aiAggression: 0.35 + nextRand(rng) * 0.5,
      speedKmh: 0,
    });
  }

  // Slight staggered grid spacing behind the start line (approx 0.18s per grid slot)
  for (const car of cars) {
    const gridOffsetSec = (car.gridPosition - 1) * 0.18;
    const progressOffset = gridOffsetSec / circuit.baseLapTimeSec;
    if (car.gridPosition === 1) {
      car.lapProgress = 0;
      car.totalDistance = 1;
    } else {
      car.lapProgress = -progressOffset;
      car.totalDistance = 1 - progressOffset;
    }
    car.gapToLeaderSec = gridOffsetSec;
    car.intervalToAheadSec = car.gridPosition === 1 ? 0 : 0.18;
  }

  return cars;
}

export function createRace(
  circuitId: CircuitId,
  team: TeamCustomization = DEFAULT_TEAM,
  seed = 20261213,
  startingCompounds: StartingCompounds = { player1: "MEDIUM", player2: "SOFT" },
): RaceState {
  const circuit = CIRCUITS[circuitId];
  const rng = { rngState: seed | 0 };
  const cars = createInitialCars(circuit, team, rng, startingCompounds);

  const willRain = nextRand(rng) < circuit.rainLikelihood;
  const nextRainTriggerLap = willRain
    ? Math.max(
        5,
        Math.min(
          circuit.totalLaps - 6,
          Math.floor(6 + nextRand(rng) * (circuit.totalLaps * 0.5)),
        ),
      )
    : null;

  const initialGaps: Record<string, number> = {};
  for (const c of cars) {
    initialGaps[c.id] = c.gapToLeaderSec;
  }

  const state: RaceState = {
    seed,
    circuitId,
    elapsedSec: 0,
    currentLap: 1,
    flag: "GREEN",
    flagTimerSec: 0,
    scInThisLap: false,
    drsEnabledFromLap: 2,
    weather: {
      condition: "DRY",
      trackWetness: 0,
      rainForecastPct: willRain ? Math.round(45 + nextRand(rng) * 40) : Math.round(5 + nextRand(rng) * 15),
      forecastWindowLaps: nextRainTriggerLap !== null ? nextRainTriggerLap - 1 : null,
    },
    cars,
    fastestLapCarId: null,
    fastestLapSec: null,
    gapHistory: [{ lap: 1, gapsByCarId: initialGaps, pitsByCarId: {} }],
    radioLog: [],
    lastPlayerPitEntrySec: null,
    lastPlayerPitCarId: null,
    rngState: rng.rngState,
    rainCellActive: false,
    rainCellRemainingSec: 0,
    nextRainTriggerLap,
    rainWarningSent: false,
    scUsedCount: 0,
  };

  pushRadio(state, {
    severity: "info",
    key: "radio.lightsOut",
    params: { circuit: circuit.name, laps: circuit.totalLaps },
  });

  return state;
}

function updateAiStrategy(
  car: CarState,
  circuit: CircuitDef,
  state: RaceState,
  rng: { rngState: number },
): void {
  if (car.isPlayer || car.inPit || car.finished) return;

  const lapsLeft = circuit.totalLaps - car.lap + 1;
  const wet = state.weather.trackWetness;

  // React to rain crossover
  if (wet >= 0.66 && car.compound !== "WET" && lapsLeft > 2) {
    car.boxThisLap = true;
    car.nextCompound = "WET";
    return;
  }
  if (wet >= 0.25 && wet < 0.66 && car.compound !== "INTER" && lapsLeft > 2) {
    car.boxThisLap = true;
    car.nextCompound = "INTER";
    return;
  }
  if (wet < 0.14 && (car.compound === "INTER" || car.compound === "WET") && lapsLeft > 2) {
    car.boxThisLap = true;
    car.nextCompound = lapsLeft <= 12 ? "SOFT" : "MEDIUM";
    return;
  }

  if (car.boxThisLap) return;

  const spec = COMPOUND_SPECS[car.compound];
  // Opportunistic SC/VSC pit stop
  if (
    (state.flag === "SC" || state.flag === "VSC") &&
    !spec.isWetTire &&
    car.tireAgeLaps >= 6 &&
    lapsLeft >= 4 &&
    car.tireWearPct < 78
  ) {
    car.boxThisLap = true;
    car.nextCompound = lapsLeft <= 11 ? "SOFT" : lapsLeft <= 20 ? "MEDIUM" : "HARD";
    return;
  }

  // Normal wear-driven pit decision
  const pitThreshold = spec.cliffThresholdPct + car.aiAggression * 14;
  if (car.tireWearPct <= pitThreshold && lapsLeft >= 4 && wet < 0.25) {
    car.boxThisLap = true;
    car.nextCompound = lapsLeft <= 11 ? "SOFT" : lapsLeft <= 20 ? "MEDIUM" : "HARD";
  }

  // AI pace & ERS tactical shifts
  if (car.tireWearPct < 36) {
    car.paceMode = "CONSERVE";
  } else if (car.intervalToAheadSec > 0 && car.intervalToAheadSec < 1.3 && car.ersPct > 25) {
    car.paceMode = "PUSH";
    car.ersMode = "OVERTAKE";
  } else {
    car.paceMode = "BALANCED";
    car.ersMode = car.ersPct < 35 ? "HARVEST" : "BALANCED";
  }

  // Tiny occasional undercut attempt
  if (
    car.position <= 10 &&
    car.intervalToAheadSec > 0 &&
    car.intervalToAheadSec < 1.8 &&
    car.tireAgeLaps >= 9 &&
    lapsLeft >= 10 &&
    wet < 0.2 &&
    nextRand(rng) < 0.008
  ) {
    car.boxThisLap = true;
    car.nextCompound = lapsLeft <= 14 ? "MEDIUM" : "HARD";
  }
}

function resolveWeatherAndFlags(state: RaceState, circuit: CircuitDef, dtSec: number): void {
  const rng = { rngState: state.rngState };

  // Rain trigger & progression
  if (
    !state.rainCellActive &&
    state.nextRainTriggerLap !== null &&
    state.currentLap >= state.nextRainTriggerLap
  ) {
    state.rainCellActive = true;
    state.rainCellRemainingSec = (4 + Math.floor(nextRand(rng) * 7)) * circuit.baseLapTimeSec;
    state.nextRainTriggerLap = null;
    pushRadio(state, {
      severity: "warning",
      key: "radio.rainArriving",
    });
  }

  if (state.rainCellActive) {
    state.rainCellRemainingSec -= dtSec;
    const targetWet = 0.52 + nextRand(rng) * 0.34;
    state.weather.trackWetness = Math.min(1, state.weather.trackWetness + dtSec * 0.014);
    if (state.weather.trackWetness > targetWet) {
      state.weather.trackWetness = targetWet;
    }
    state.weather.rainForecastPct = 90;
    state.weather.forecastWindowLaps = Math.max(
      1,
      Math.ceil(state.rainCellRemainingSec / circuit.baseLapTimeSec),
    );
    if (state.rainCellRemainingSec <= 0) {
      state.rainCellActive = false;
      pushRadio(state, {
        severity: "info",
        key: "radio.rainClearing",
      });
    }
  } else {
    if (state.weather.trackWetness > 0) {
      state.weather.trackWetness = Math.max(0, state.weather.trackWetness - dtSec * 0.0065);
    }
    if (state.nextRainTriggerLap !== null) {
      const lapsUntil = Math.max(0, state.nextRainTriggerLap - state.currentLap);
      state.weather.forecastWindowLaps = lapsUntil;
      state.weather.rainForecastPct = Math.min(
        95,
        Math.round(55 + Math.max(0, 8 - lapsUntil) * 5),
      );
      if (lapsUntil <= 3 && !state.rainWarningSent) {
        state.rainWarningSent = true;
        pushRadio(state, {
          severity: "warning",
          key: "radio.rainWarning",
          params: { laps: Math.max(1, lapsUntil) },
        });
      }
    } else {
      state.weather.forecastWindowLaps = null;
      state.weather.rainForecastPct = Math.max(5, state.weather.rainForecastPct - dtSec * 0.12);
    }
  }

  state.weather.condition = weatherConditionFromWetness(state.weather.trackWetness);

  // Safety Car / VSC events
  if (state.flag === "SC" || state.flag === "VSC") {
    state.flagTimerSec -= dtSec;
    if (
      state.flag === "SC" &&
      !state.scInThisLap &&
      state.flagTimerSec > 0 &&
      state.flagTimerSec <= circuit.baseLapTimeSec * 0.78
    ) {
      state.scInThisLap = true;
      pushRadio(state, {
        severity: "warning",
        key: "radio.scInThisLap",
      });
    }
    if (state.flagTimerSec <= 0) {
      const wasSc = state.flag === "SC";
      state.flag = "GREEN";
      state.flagTimerSec = 0;
      state.scInThisLap = false;
      if (wasSc) {
        state.drsEnabledFromLap = state.currentLap + 1;
      }
      pushRadio(state, {
        severity: "success",
        key: "radio.greenFlag",
      });
    }
  } else if (
    state.flag === "GREEN" &&
    state.currentLap >= 3 &&
    state.currentLap < circuit.totalLaps - 3 &&
    state.scUsedCount < 2
  ) {
    const wetBoost = state.weather.trackWetness > 0.35 ? 2.2 : 1.0;
    const chancePerSec = 0.0014 * wetBoost * circuit.scMultiplier;
    if (nextRand(rng) < chancePerSec * dtSec) {
      const isSc = nextRand(rng) < 0.62;
      state.flag = isSc ? "SC" : "VSC";
      state.scInThisLap = false;
      state.flagTimerSec = isSc ? circuit.baseLapTimeSec * 2.6 : circuit.baseLapTimeSec * 1.4;
      state.scUsedCount += 1;
      pushRadio(state, {
        severity: "critical",
        key: isSc ? "radio.safetyCar" : "radio.vsc",
      });
    }
  }

  state.rngState = rng.rngState;
}

/**
 * Advances the race simulation by `dtSec` simulated seconds and returns a fresh snapshot.
 */
export function stepRace(prevState: RaceState, dtSec: number): RaceState {
  if (prevState.flag === "FINISHED" || dtSec <= 0) return prevState;

  const circuit = CIRCUITS[prevState.circuitId];
  const state: RaceState = {
    ...prevState,
    weather: { ...prevState.weather },
    cars: prevState.cars.map((c) => ({
      ...c,
      stints: c.stints.map((s) => ({ ...s })),
    })),
    gapHistory: [...prevState.gapHistory],
    radioLog: [...prevState.radioLog],
  };

  state.elapsedSec += dtSec;
  resolveWeatherAndFlags(state, circuit, dtSec);
  const rng = { rngState: state.rngState };

  // Sort current order before movement and track pre-step positions
  state.cars.sort((a, b) => b.totalDistance - a.totalDistance);
  const prevPositions = new Map<string, number>();
  for (let i = 0; i < state.cars.length; i++) {
    prevPositions.set(state.cars[i].id, state.cars[i].position);
  }
  const overtakeEvents: Array<{ carId: string; rival: string }> = [];

  for (let idx = 0; idx < state.cars.length; idx++) {
    const car = state.cars[idx];
    if (car.finished) {
      updateCarSpeed(car, 125, dtSec);
      continue;
    }

    if (car.overtakeCooldownSec > 0) {
      car.overtakeCooldownSec = Math.max(0, car.overtakeCooldownSec - dtSec);
    }

    updateAiStrategy(car, circuit, state, rng);

    // DRS availability check (locked for 1 lap after SC restart per F1 regulations)
    car.drsActive =
      !car.inPit &&
      state.flag === "GREEN" &&
      state.weather.trackWetness < 0.3 &&
      car.lap >= state.drsEnabledFromLap &&
      idx > 0 &&
      car.intervalToAheadSec <= 1.0 &&
      isInDrsZone(circuit, car.lapProgress);

    if (car.inPit) {
      const pitSpan = computePitSpanLaps(circuit);
      const totalPitDur = computePitTraversalDuration(circuit, state.flag);
      const progressStep = (pitSpan / totalPitDur) * dtSec;

      car.pitTimerRemainingSec -= dtSec;
      car.lapProgress += progressStep;
      car.totalDistance += progressStep;

      if (car.lapProgress >= 1) {
        car.lapProgress -= 1;
        if (car.raceTimeSec > 0 && state.elapsedSec - car.raceTimeSec > 0) {
          car.lastLapSec = state.elapsedSec - car.raceTimeSec;
        }
        car.raceTimeSec = state.elapsedSec;
        car.lap += 1;
      }

      if (car.pitTimerRemainingSec <= 0) {
        car.inPit = false;
        car.pitTimerRemainingSec = 0;
        const oldCompound = car.compound;
        car.compound = car.nextCompound;
        car.tireWearPct = 100;
        car.tireAgeLaps = 0;
        car.pitCount += 1;
        const currentStint = car.stints[car.stints.length - 1];
        if (currentStint) currentStint.endLap = car.lap;
        car.stints.push({
          compound: car.compound,
          startLap: car.lap,
          endLap: null,
        });

        // Record pit marker in gapHistory on current lap
        const latestSample = state.gapHistory[state.gapHistory.length - 1];
        if (latestSample) {
          latestSample.pitsByCarId = {
            ...latestSample.pitsByCarId,
            [car.id]: car.compound,
          };
        }

        if (car.isPlayer) {
          pushRadio(state, {
            severity: "success",
            carCode: car.code,
            key: "radio.pitOut",
            params: {
              driver: car.code,
              oldCompound,
              newCompound: car.compound,
            },
          });
        }
      }
      updateCarSpeed(
        car,
        computeTargetSpeedKmh(car, circuit, state, false, null),
        dtSec,
      );
      continue;
    }

    // Check pit entry
    if (
      car.boxThisLap &&
      car.lap < circuit.totalLaps &&
      car.lapProgress >= circuit.pitEntryProgress &&
      car.lapProgress < 0.98
    ) {
      let doubleStackPenalty = 0;
      if (car.isPlayer) {
        const isDoubleStack =
          state.lastPlayerPitEntrySec !== null &&
          state.lastPlayerPitCarId !== car.id &&
          state.elapsedSec - state.lastPlayerPitEntrySec < 4.5;
        if (isDoubleStack) {
          doubleStackPenalty = 3.5;
          pushRadio(state, {
            severity: "warning",
            carCode: car.code,
            key: "radio.doubleStack",
            params: { driver: car.code },
          });
        }
        state.lastPlayerPitEntrySec = state.elapsedSec;
        state.lastPlayerPitCarId = car.id;
      }

      car.inPit = true;
      car.boxThisLap = false;
      car.drsActive = false;
      car.pitTimerRemainingSec = computePitTraversalDuration(
        circuit,
        state.flag,
        doubleStackPenalty,
      );
      updateCarSpeed(
        car,
        computeTargetSpeedKmh(car, circuit, state, false, null),
        dtSec,
      );
      continue;
    }

    // Normal on-track movement
    const effectiveLapTime = computeEffectiveLapTime(
      car,
      circuit,
      state.weather.trackWetness,
      state.flag,
    );
    let lapDelta = dtSec / effectiveLapTime;

    // Real F1 Safety Car pack catch-up & anti-overtake lock
    if (state.flag === "SC" && idx > 0) {
      const ahead = state.cars[idx - 1];
      if (!ahead.inPit && !ahead.finished) {
        const distGap = ahead.totalDistance - car.totalDistance;
        const targetGap = 0.42 / circuit.baseLapTimeSec;
        if (distGap > targetGap * 1.15) {
          // Catch up at delta speed (~1.08x base lap) until reaching SC queue
          const catchUpDelta = dtSec / (circuit.baseLapTimeSec * 1.08);
          lapDelta = Math.min(catchUpDelta, Math.max(0, distGap - targetGap));
        } else {
          const maxAllowed = Math.max(0, ahead.totalDistance - targetGap - car.totalDistance);
          lapDelta = Math.min(lapDelta, maxAllowed);
        }
      }
    } else if (state.flag === "VSC" && idx > 0) {
      const ahead = state.cars[idx - 1];
      if (!ahead.inPit && !ahead.finished) {
        const minGap = 0.35 / circuit.baseLapTimeSec;
        lapDelta = Math.min(lapDelta, Math.max(0, ahead.totalDistance - minGap - car.totalDistance));
      }
    }

    // Overtaking / dirty-air hold logic when closing onto car ahead
    let isHeldBehind = false;
    let aheadSpeedKmh: number | null = null;
    if (state.flag === "GREEN" && idx > 0) {
      const ahead = state.cars[idx - 1];
      if (!ahead.inPit && !ahead.finished) {
        const nextDist = car.totalDistance + lapDelta;
        const minFollowDist = ahead.totalDistance - 0.004;
        if (nextDist >= minFollowDist) {
          const aheadLapTime = computeEffectiveLapTime(
            ahead,
            circuit,
            state.weather.trackWetness,
            state.flag,
          );
          const paceAdvantage = aheadLapTime - effectiveLapTime;
          const drsBonus = car.drsActive ? 0.55 : 0;
          const ersBonus = car.ersMode === "OVERTAKE" && car.ersPct > 5 ? 0.45 : 0;
          const requiredAdvantage = 0.25 + circuit.overtakeDifficulty * 1.15;

          const canPass =
            car.overtakeCooldownSec <= 0 &&
            paceAdvantage + drsBonus + ersBonus > requiredAdvantage;

          if (canPass) {
            car.overtakeCooldownSec = 6.0;
            ahead.overtakeCooldownSec = 6.0;
            // Ensure the passing car cleanly clears the rival instead of lingering behind
            const minPassDelta = ahead.totalDistance + 0.0025 - car.totalDistance;
            if (minPassDelta > lapDelta) {
              lapDelta = minPassDelta;
            }
            if (car.isPlayer) {
              overtakeEvents.push({ carId: car.id, rival: ahead.code });
            }
          } else {
            // Stuck behind rival's gearbox
            isHeldBehind = true;
            aheadSpeedKmh = ahead.speedKmh;
            lapDelta = Math.max(0, minFollowDist - car.totalDistance);
          }
        }
      }
    }

    const prevProgress = car.lapProgress;
    car.lapProgress += lapDelta;
    car.totalDistance += lapDelta;

    updateCarSpeed(
      car,
      computeTargetSpeedKmh(car, circuit, state, isHeldBehind, aheadSpeedKmh),
      dtSec,
    );

    // Tire wear & ERS update proportional to lapDelta
    const weatherSpec = computeWeatherPenalty(car.compound, state.weather.trackWetness);
    const compoundSpec = COMPOUND_SPECS[car.compound];
    const paceWearMult = PACE_MODES[car.paceMode].wearMult;
    const scWearMult = state.flag === "SC" ? 0.35 : state.flag === "VSC" ? 0.55 : 1.0;

    const wearDrop =
      lapDelta *
      compoundSpec.wearPerLapPct *
      circuit.tireWearFactor *
      paceWearMult *
      weatherSpec.wearMult *
      scWearMult;
    car.tireWearPct = Math.max(0, car.tireWearPct - wearDrop);

    const ersDelta = lapDelta * ERS_MODES[car.ersMode].ersDeltaPerLap;
    car.ersPct = Math.max(0, Math.min(100, car.ersPct + ersDelta));

    // Lap completion
    if (car.lapProgress >= 1) {
      car.lapProgress -= 1;
      const completedLapTime =
        state.elapsedSec - car.raceTimeSec > 0
          ? state.elapsedSec - car.raceTimeSec
          : effectiveLapTime;
      car.lastLapSec = completedLapTime;
      car.raceTimeSec = state.elapsedSec;
      car.tireAgeLaps += 1;

      if (
        completedLapTime > circuit.baseLapTimeSec * 0.8 &&
        (car.bestLapSec === null || completedLapTime < car.bestLapSec)
      ) {
        car.bestLapSec = completedLapTime;
      }

      if (
        completedLapTime > circuit.baseLapTimeSec * 0.8 &&
        (state.fastestLapSec === null || completedLapTime < state.fastestLapSec)
      ) {
        state.fastestLapSec = completedLapTime;
        state.fastestLapCarId = car.id;
      }

      // Low tire cliff radio warning for player
      if (
        car.isPlayer &&
        car.tireWearPct <= compoundSpec.cliffThresholdPct + 3 &&
        car.tireWearPct > compoundSpec.cliffThresholdPct - 5
      ) {
        pushRadio(state, {
          severity: "warning",
          carCode: car.code,
          key: "radio.tireCliff",
          params: { driver: car.code, wear: Math.round(car.tireWearPct) },
        });
      }

      if (car.lap >= circuit.totalLaps) {
        car.finished = true;
        car.drsActive = false;
        car.finishTimeSec = Math.max(
          0,
          state.elapsedSec - car.lapProgress * effectiveLapTime,
        );
        car.lapProgress = 0;
        const finishedCount = state.cars.filter((c) => c.finished).length;
        car.finishPosition = finishedCount;
        const stint = car.stints[car.stints.length - 1];
        if (stint) stint.endLap = circuit.totalLaps;
      } else {
        car.lap += 1;
      }
    } else if (prevProgress === 0 && car.raceTimeSec === 0) {
      car.raceTimeSec = state.elapsedSec;
    }
  }

  // Re-rank cars & compute gaps
  state.cars.sort((a, b) => {
    if (a.finished && b.finished) {
      return (a.finishPosition ?? 99) - (b.finishPosition ?? 99);
    }
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    return b.totalDistance - a.totalDistance;
  });

  const leader = state.cars[0];
  for (let i = 0; i < state.cars.length; i++) {
    const car = state.cars[i];
    car.position = i + 1;
    if (i === 0) {
      car.gapToLeaderSec = 0;
      car.intervalToAheadSec = 0;
    } else {
      const ahead = state.cars[i - 1];
      if (car.finishTimeSec !== null && leader.finishTimeSec !== null) {
        car.gapToLeaderSec = Math.max(0, car.finishTimeSec - leader.finishTimeSec);
      } else if (leader.finishTimeSec !== null) {
        car.gapToLeaderSec = Math.max(
          0,
          (state.elapsedSec - leader.finishTimeSec) +
            Math.max(0, (leader.totalDistance - car.totalDistance) * circuit.baseLapTimeSec),
        );
      } else {
        car.gapToLeaderSec = Math.max(
          0,
          (leader.totalDistance - car.totalDistance) * circuit.baseLapTimeSec,
        );
      }

      if (car.finishTimeSec !== null && ahead.finishTimeSec !== null) {
        car.intervalToAheadSec = Math.max(0, car.finishTimeSec - ahead.finishTimeSec);
      } else {
        car.intervalToAheadSec = Math.max(
          0,
          (ahead.totalDistance - car.totalDistance) * circuit.baseLapTimeSec,
        );
      }
    }
  }

  for (const evt of overtakeEvents) {
    const mover = state.cars.find((c) => c.id === evt.carId);
    const oldPos = mover ? (prevPositions.get(mover.id) ?? mover.position) : 99;
    if (mover && mover.position < oldPos) {
      pushRadio(state, {
        severity: "info",
        carCode: mover.code,
        key: "radio.overtake",
        params: { driver: mover.code, rival: evt.rival, pos: mover.position },
      });
    }
  }

  const prevLap = state.currentLap;
  state.currentLap = Math.min(circuit.totalLaps, leader.lap);

  // Record gap history when leader starts a new lap
  if (state.currentLap > prevLap) {
    const gapsByCarId: Record<string, number> = {};
    for (const c of state.cars) {
      gapsByCarId[c.id] = Number(c.gapToLeaderSec.toFixed(2));
    }
    state.gapHistory.push({
      lap: state.currentLap,
      gapsByCarId,
      pitsByCarId: {},
    });
  }

  // Checkered flag when leader finishes (or all finish; end smoothly on leader + remaining active cars or when all top 20 finish? Better: finish race once all cars finish or 12s after leader finishes!)
  if (leader.finished && state.cars.every((c) => c.finished || leader.totalDistance - c.totalDistance > 0.35)) {
    const leaderFinish = leader.finishTimeSec ?? state.elapsedSec;
    for (const c of state.cars) {
      if (!c.finished) {
        c.finished = true;
        c.drsActive = false;
        c.finishPosition = c.position;
        const projGap = Math.max(
          0.1,
          (state.elapsedSec - leaderFinish) +
            Math.max(0, (leader.totalDistance - c.totalDistance) * circuit.baseLapTimeSec),
        );
        c.finishTimeSec = leaderFinish + projGap;
        c.gapToLeaderSec = projGap;
        const stint = c.stints[c.stints.length - 1];
        if (stint) stint.endLap = circuit.totalLaps;
      }
    }

    // Apply FIA 2-dry-compound rule (+30s penalty if a dry race finishes with only 1 dry compound)
    for (const c of state.cars) {
      if (!hasSatisfiedCompoundRule(c)) {
        c.compoundPenaltySec = 30;
        c.finishTimeSec = (c.finishTimeSec ?? leaderFinish) + 30;
      }
    }
    state.cars.sort((a, b) => (a.finishTimeSec ?? 1e9) - (b.finishTimeSec ?? 1e9));
    const finalLeaderTime = state.cars[0]?.finishTimeSec ?? leaderFinish;
    for (let i = 0; i < state.cars.length; i++) {
      state.cars[i].position = i + 1;
      state.cars[i].finishPosition = i + 1;
      state.cars[i].gapToLeaderSec = Math.max(
        0,
        (state.cars[i].finishTimeSec ?? finalLeaderTime) - finalLeaderTime,
      );
    }

    state.flag = "FINISHED";
    const finalGaps: Record<string, number> = {};
    for (const c of state.cars) {
      finalGaps[c.id] = Number(c.gapToLeaderSec.toFixed(2));
    }
    state.gapHistory.push({
      lap: circuit.totalLaps + 1,
      gapsByCarId: finalGaps,
      pitsByCarId: {},
    });
    const p1 = state.cars.find((c) => c.id === "player-1")?.position ?? 20;
    const p2 = state.cars.find((c) => c.id === "player-2")?.position ?? 20;
    pushRadio(state, {
      severity: "success",
      key: "radio.checkered",
      params: { p1, p2 },
    });
  }

  state.rngState = rng.rngState;
  return state;
}

/**
 * Predicts where a player car will rejoin the track if it pits on this lap.
 */
export function predictPitExit(state: RaceState, carId: string): PitExitPrediction | null {
  const car = state.cars.find((c) => c.id === carId);
  if (!car || car.finished) return null;

  const circuit = CIRCUITS[state.circuitId];
  const estimatedPitLossSec =
    state.flag === "SC" || state.flag === "VSC"
      ? circuit.pitLossScSec
      : circuit.pitLossGreenSec;

  const teammate = state.cars.find((c) => c.isPlayer && c.id !== car.id);
  const doubleStackRisk = Boolean(
    teammate && (teammate.boxThisLap || teammate.inPit),
  );
  const totalLossSec = estimatedPitLossSec + (doubleStackRisk ? 3.5 : 0);

  const projectedDistance = car.totalDistance - totalLossSec / circuit.baseLapTimeSec;

  const rivals = state.cars
    .filter((c) => c.id !== car.id && !c.finished)
    .sort((a, b) => b.totalDistance - a.totalDistance);

  let aheadCar: CarState | null = null;
  let behindCar: CarState | null = null;
  let rank = 1;

  for (const r of rivals) {
    if (r.totalDistance > projectedDistance) {
      aheadCar = r;
      rank += 1;
    } else if (!behindCar) {
      behindCar = r;
    }
  }

  return {
    predictedPosition: rank,
    aheadCarCode: aheadCar ? aheadCar.code : null,
    gapToAheadSec: aheadCar
      ? Number(((aheadCar.totalDistance - projectedDistance) * circuit.baseLapTimeSec).toFixed(1))
      : null,
    behindCarCode: behindCar ? behindCar.code : null,
    gapToBehindSec: behindCar
      ? Number(((projectedDistance - behindCar.totalDistance) * circuit.baseLapTimeSec).toFixed(1))
      : null,
    estimatedPitLossSec: Number(totalLossSec.toFixed(1)),
    doubleStackRisk,
  };
}

export function hasSatisfiedCompoundRule(car: CarState): boolean {
  const usedWets = car.stints.some((s) => s.compound === "INTER" || s.compound === "WET");
  if (usedWets) return true;
  const distinctDry = new Set(car.stints.map((s) => s.compound));
  return distinctDry.size >= 2;
}

export function formatLapTime(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds)) return "--:--.---";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toFixed(3).padStart(6, "0")}`;
}

const CIRCUIT_PIRELLI_PROFILES: Record<
  CircuitId,
  {
    oneStop: [Compound, Compound, number]; // [stint1, stint2, pivotFrac]
    twoStop: [Compound, Compound, Compound, number, number]; // [s1, s2, s3, p1Frac, p2Frac]
  }
> = {
  interlagos: {
    oneStop: ["MEDIUM", "HARD", 0.45],
    twoStop: ["SOFT", "MEDIUM", "SOFT", 0.29, 0.66],
  },
  bahrain: {
    oneStop: ["MEDIUM", "HARD", 0.42],
    twoStop: ["SOFT", "HARD", "MEDIUM", 0.28, 0.64],
  },
  silverstone: {
    oneStop: ["MEDIUM", "HARD", 0.43],
    twoStop: ["SOFT", "MEDIUM", "MEDIUM", 0.27, 0.63],
  },
  suzuka: {
    oneStop: ["MEDIUM", "HARD", 0.47],
    twoStop: ["SOFT", "HARD", "SOFT", 0.3, 0.67],
  },
  monza: {
    oneStop: ["MEDIUM", "HARD", 0.47],
    twoStop: ["SOFT", "MEDIUM", "SOFT", 0.31, 0.68],
  },
  redbullring: {
    oneStop: ["MEDIUM", "HARD", 0.45],
    twoStop: ["SOFT", "MEDIUM", "SOFT", 0.29, 0.66],
  },
  monaco: {
    oneStop: ["SOFT", "HARD", 0.39],
    twoStop: ["SOFT", "MEDIUM", "SOFT", 0.31, 0.67],
  },
};

/**
 * Generates circuit-specific Pirelli 1-stop and 2-stop strategy recommendations with live pit windows.
 */
export function getPirelliSuggestions(
  circuit: CircuitDef,
  race: RaceState,
): PirelliRecommendation {
  const N = circuit.totalLaps;
  const wet = race.weather.trackWetness;
  const crossoverCompound = wet >= 0.66 ? "WET" : wet >= 0.25 ? "INTER" : null;
  const profile = CIRCUIT_PIRELLI_PROFILES[circuit.id];

  const [oneC1, oneC2, oneFrac] = profile.oneStop;
  const oneStopPivot = Math.round(N * oneFrac);
  const oneWin = {
    startLap: Math.max(2, oneStopPivot - 2),
    endLap: Math.min(N - 2, oneStopPivot + 2),
  };

  const [twoC1, twoC2, twoC3, twoF1, twoF2] = profile.twoStop;
  const twoStop1 = Math.round(N * twoF1);
  const twoStop2 = Math.round(N * twoF2);
  const twoWin1 = {
    startLap: Math.max(2, twoStop1 - 2),
    endLap: Math.min(N - 4, twoStop1 + 1),
  };
  const twoWin2 = {
    startLap: Math.max(twoWin1.endLap + 2, twoStop2 - 2),
    endLap: Math.min(N - 2, twoStop2 + 2),
  };

  const lap = race.currentLap;
  const inWindow = (w: { startLap: number; endLap: number }) =>
    lap >= w.startLap && lap <= w.endLap;

  return {
    crossoverCompound,
    options: [
      {
        id: "one-stop",
        stops: 1,
        stints: [
          { compound: oneC1, startLap: 1, endLap: oneStopPivot },
          { compound: oneC2, startLap: oneStopPivot + 1, endLap: N },
        ],
        pitWindows: [oneWin],
        isWindowOpen: inWindow(oneWin),
      },
      {
        id: "two-stop",
        stops: 2,
        stints: [
          { compound: twoC1, startLap: 1, endLap: twoStop1 },
          { compound: twoC2, startLap: twoStop1 + 1, endLap: twoStop2 },
          { compound: twoC3, startLap: twoStop2 + 1, endLap: N },
        ],
        pitWindows: [twoWin1, twoWin2],
        isWindowOpen: inWindow(twoWin1) || inWindow(twoWin2),
      },
    ],
  };
}
