import { CIRCUITS } from "../engine/circuits";
import { DEFAULT_TEAM } from "../engine/roster";
import type {
  CircuitId,
  Compound,
  StartingCompounds,
  TeamCustomization,
} from "../engine/types";
import type { Lang } from "../i18n/translations";

export const PREFS_STORAGE_KEY = "pitwall-sim:prefs:v1";

export interface PitwallPreferences {
  circuitId: CircuitId;
  team: TeamCustomization;
  startingCompounds: StartingCompounds;
  lang: Lang;
  soundEnabled: boolean;
  speed: number;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

const VALID_COMPOUNDS = new Set<Compound>([
  "SOFT",
  "MEDIUM",
  "HARD",
  "INTER",
  "WET",
]);
const VALID_SPEEDS = new Set<number>([1, 2, 4, 8]);

export function defaultPreferences(): PitwallPreferences {
  return {
    circuitId: "interlagos",
    team: { ...DEFAULT_TEAM },
    startingCompounds: { player1: "MEDIUM", player2: "SOFT" },
    lang: "pt",
    soundEnabled: false,
    speed: 2,
  };
}

function resolveStorage(override?: StorageLike | null): StorageLike | null {
  if (override !== undefined) return override;
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function sanitizeTeam(raw: unknown): TeamCustomization {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_TEAM };
  const obj = raw as Record<string, unknown>;

  const str = (key: keyof TeamCustomization, fallback: string, maxLen: number) => {
    const v = obj[key];
    return typeof v === "string" && v.trim() ? v.trim().slice(0, maxLen) : fallback;
  };
  const num = (key: keyof TeamCustomization, fallback: number) => {
    const v = obj[key];
    return typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 99
      ? v
      : fallback;
  };

  return {
    teamName: str("teamName", DEFAULT_TEAM.teamName, 24),
    primaryColor: str("primaryColor", DEFAULT_TEAM.primaryColor, 16),
    driver1Name: str("driver1Name", DEFAULT_TEAM.driver1Name, 20),
    driver1Code: str("driver1Code", DEFAULT_TEAM.driver1Code, 3).toUpperCase(),
    driver1Number: num("driver1Number", DEFAULT_TEAM.driver1Number),
    driver2Name: str("driver2Name", DEFAULT_TEAM.driver2Name, 20),
    driver2Code: str("driver2Code", DEFAULT_TEAM.driver2Code, 3).toUpperCase(),
    driver2Number: num("driver2Number", DEFAULT_TEAM.driver2Number),
  };
}

export function loadPreferences(storageOverride?: StorageLike | null): PitwallPreferences {
  const defaults = defaultPreferences();
  const storage = resolveStorage(storageOverride);
  if (!storage) return defaults;

  try {
    const raw = storage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return defaults;

    const circuitId =
      typeof parsed.circuitId === "string" && parsed.circuitId in CIRCUITS
        ? (parsed.circuitId as CircuitId)
        : defaults.circuitId;

    const lang: Lang = parsed.lang === "en" || parsed.lang === "pt" ? parsed.lang : defaults.lang;
    const soundEnabled =
      typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : defaults.soundEnabled;
    const speed =
      typeof parsed.speed === "number" && VALID_SPEEDS.has(parsed.speed)
        ? parsed.speed
        : defaults.speed;

    const sc = parsed.startingCompounds as Record<string, unknown> | undefined;
    const startingCompounds: StartingCompounds = {
      player1:
        sc && typeof sc.player1 === "string" && VALID_COMPOUNDS.has(sc.player1 as Compound)
          ? (sc.player1 as Compound)
          : defaults.startingCompounds.player1,
      player2:
        sc && typeof sc.player2 === "string" && VALID_COMPOUNDS.has(sc.player2 as Compound)
          ? (sc.player2 as Compound)
          : defaults.startingCompounds.player2,
    };

    return {
      circuitId,
      team: sanitizeTeam(parsed.team),
      startingCompounds,
      lang,
      soundEnabled,
      speed,
    };
  } catch {
    return defaults;
  }
}

export function savePreferences(
  prefs: PitwallPreferences,
  storageOverride?: StorageLike | null,
): void {
  const storage = resolveStorage(storageOverride);
  if (!storage) return;
  try {
    storage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
