export type CircuitId =
  | "interlagos"
  | "bahrain"
  | "silverstone"
  | "suzuka"
  | "monza"
  | "redbullring"
  | "monaco";

export type Compound = "SOFT" | "MEDIUM" | "HARD" | "INTER" | "WET";

export type PaceMode = "CONSERVE" | "BALANCED" | "PUSH" | "ATTACK";

export type ErsMode = "HARVEST" | "BALANCED" | "OVERTAKE";

export type FlagStatus = "GREEN" | "VSC" | "SC" | "FINISHED";

export type WeatherCondition = "DRY" | "DAMP" | "LIGHT_RAIN" | "HEAVY_RAIN";

export interface Point2D {
  x: number;
  y: number;
}

export interface DrsZone {
  startProgress: number; // 0..1
  endProgress: number; // 0..1
}

export interface CircuitDef {
  id: CircuitId;
  name: string;
  country: string;
  totalLaps: number;
  baseLapTimeSec: number;
  pitLossGreenSec: number;
  pitLossScSec: number;
  overtakeDifficulty: number; // 0..1 (higher = harder to pass)
  tireWearFactor: number; // multiplier on tire deg
  rainLikelihood: number; // 0..1 probability of rain cell during race
  scMultiplier: number; // relative Safety Car probability multiplier
  controlPoints: Point2D[];
  pitLanePoints: Point2D[];
  pitEntryProgress: number; // e.g. 0.92
  pitExitProgress: number; // e.g. 0.08
  drsZones: DrsZone[];
  sectorSplits: [number, number]; // e.g. [0.33, 0.67]
}

export interface TeamCustomization {
  teamName: string;
  primaryColor: string;
  driver1Name: string;
  driver1Code: string;
  driver1Number: number;
  driver2Name: string;
  driver2Code: string;
  driver2Number: number;
}

export interface StintRecord {
  compound: Compound;
  startLap: number;
  endLap: number | null;
}

export interface CarState {
  id: string;
  code: string;
  name: string;
  number: number;
  team: string;
  color: string;
  isPlayer: boolean;
  skill: number; // base driver/car speed rating (-0.45 .. +0.45s/lap)
  position: number; // 1..20
  lap: number; // current lap 1..totalLaps+1
  lapProgress: number; // 0..1 around circuit
  totalDistance: number; // lap + lapProgress (monotonic race distance)
  raceTimeSec: number;
  gapToLeaderSec: number;
  intervalToAheadSec: number;
  lastLapSec: number | null;
  bestLapSec: number | null;
  compound: Compound;
  tireWearPct: number; // 100 = brand new, 0 = destroyed
  tireAgeLaps: number;
  paceMode: PaceMode;
  ersPct: number; // 0..100
  ersMode: ErsMode;
  boxThisLap: boolean;
  nextCompound: Compound;
  inPit: boolean;
  pitTimerRemainingSec: number;
  pitCount: number;
  drsActive: boolean;
  stints: StintRecord[];
  finished: boolean;
  finishPosition: number | null;
  finishTimeSec: number | null;
  compoundPenaltySec?: number;
  gridPosition: number;
  /** Internal cooldown so cars don't swap positions back and forth every tick */
  overtakeCooldownSec: number;
  /** Random strategy variance for AI cars */
  aiAggression: number;
  /** Instantaneous simulated telemetry speed (km/h) */
  speedKmh: number;
}

export interface LapGapSample {
  lap: number;
  /** Gap to race leader in seconds (0 for leader, negative = ahead? always >=0 relative to leader) */
  gapsByCarId: Record<string, number>;
  pitsByCarId: Record<string, Compound>;
}

export interface RadioMessage {
  id: string;
  lap: number;
  timeSec: number;
  severity: "info" | "warning" | "critical" | "success";
  carCode?: string;
  key: string;
  params?: Record<string, string | number>;
}

export interface WeatherState {
  condition: WeatherCondition;
  /** 0 = bone dry, 0.3+ = damp/inter crossover, 0.7+ = heavy wet */
  trackWetness: number;
  /** 0..100 forecast rain probability in next ~5 laps */
  rainForecastPct: number;
  /** Laps until rain peak or clearing (null if steady dry) */
  forecastWindowLaps: number | null;
}

export interface StartingCompounds {
  player1: Compound;
  player2: Compound;
}

export interface PirelliStintPlan {
  compound: Compound;
  startLap: number;
  endLap: number;
}

export interface PirelliStrategyOption {
  id: "one-stop" | "two-stop";
  stops: number;
  stints: PirelliStintPlan[];
  pitWindows: Array<{ startLap: number; endLap: number }>;
  isWindowOpen: boolean;
}

export interface PirelliRecommendation {
  crossoverCompound: "INTER" | "WET" | null;
  options: PirelliStrategyOption[];
}

export interface PitExitPrediction {
  predictedPosition: number;
  aheadCarCode: string | null;
  gapToAheadSec: number | null;
  behindCarCode: string | null;
  gapToBehindSec: number | null;
  estimatedPitLossSec: number;
  doubleStackRisk: boolean;
}

export interface RaceState {
  seed: number;
  circuitId: CircuitId;
  elapsedSec: number;
  currentLap: number;
  flag: FlagStatus;
  flagTimerSec: number;
  scInThisLap: boolean;
  drsEnabledFromLap: number;
  weather: WeatherState;
  cars: CarState[];
  fastestLapCarId: string | null;
  fastestLapSec: number | null;
  gapHistory: LapGapSample[];
  radioLog: RadioMessage[];
  /** Timestamp (elapsedSec) of last player pit entry to detect double-stack */
  lastPlayerPitEntrySec: number | null;
  lastPlayerPitCarId: string | null;
  /** Internal PRNG state */
  rngState: number;
  /** Internal flag for rain state machine */
  rainCellActive: boolean;
  rainCellRemainingSec: number;
  nextRainTriggerLap: number | null;
  rainWarningSent: boolean;
  scUsedCount: number;
}
