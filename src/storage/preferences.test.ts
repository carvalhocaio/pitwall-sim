import { describe, expect, it } from "vitest";

import {
  PREFS_STORAGE_KEY,
  type StorageLike,
  defaultPreferences,
  loadPreferences,
  savePreferences,
} from "./preferences";

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe("preferences persistence", () => {
  it("saves and restores team, circuit, language, sound, speed, and starting tires", () => {
    const storage = createMemoryStorage();
    const prefs = {
      ...defaultPreferences(),
      circuitId: "monaco" as const,
      lang: "en" as const,
      soundEnabled: true,
      speed: 4,
      startingCompounds: { player1: "HARD" as const, player2: "INTER" as const },
      team: {
        teamName: "Scuderia Karasuno",
        primaryColor: "#E10600",
        driver1Name: "Caio Carvalho",
        driver1Code: "CAR",
        driver1Number: 21,
        driver2Name: "Hinata Shoyo",
        driver2Code: "HIN",
        driver2Number: 10,
      },
    };

    savePreferences(prefs, storage);
    const loaded = loadPreferences(storage);
    expect(loaded).toEqual(prefs);
  });

  it("falls back safely on corrupt JSON, invalid circuitId, or failing storage", () => {
    const corrupt = createMemoryStorage({ [PREFS_STORAGE_KEY]: "{not-json" });
    expect(loadPreferences(corrupt)).toEqual(defaultPreferences());

    const badFields = createMemoryStorage({
      [PREFS_STORAGE_KEY]: JSON.stringify({
        circuitId: "nonexistent-track",
        lang: "fr",
        speed: 99,
        team: { driver1Number: 999, driver1Code: "  ab  " },
      }),
    });
    const loaded = loadPreferences(badFields);
    expect(loaded.circuitId).toBe("interlagos");
    expect(loaded.lang).toBe("pt");
    expect(loaded.speed).toBe(2);
    expect(loaded.team.driver1Number).toBe(11);
    expect(loaded.team.driver1Code).toBe("AB");

    const throwingStorage: StorageLike = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(() => savePreferences(defaultPreferences(), throwingStorage)).not.toThrow();
    expect(loadPreferences(throwingStorage)).toEqual(defaultPreferences());
  });
});
