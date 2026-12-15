import { describe, expect, it } from "vitest";

import {
  CIRCUITS,
  getSampledTrack,
  isInDrsZone,
  pointAtProgress,
  trackCurvatureAtProgress,
} from "./circuits";
import {
  computeEffectiveLapTime,
  computeWeatherPenalty,
  createRace,
  formatLapTime,
  getPirelliSuggestions,
  hasSatisfiedCompoundRule,
  predictPitExit,
  stepRace,
} from "./physics";
import { DEFAULT_TEAM } from "./roster";

describe("circuits spline & DRS zones", () => {
  it("samples closed loops with positive arc length for all 7 circuits", () => {
    const ids = Object.keys(CIRCUITS) as Array<keyof typeof CIRCUITS>;
    expect(ids).toEqual(
      expect.arrayContaining([
        "interlagos",
        "bahrain",
        "silverstone",
        "suzuka",
        "monza",
        "redbullring",
        "monaco",
      ]),
    );
    for (const id of ids) {
      const sampled = getSampledTrack(id);
      expect(sampled.points.length).toBeGreaterThan(100);
      expect(sampled.totalLength).toBeGreaterThan(1);
      for (const pt of sampled.points) {
        expect(pt.x).toBeGreaterThanOrEqual(-0.05);
        expect(pt.x).toBeLessThanOrEqual(1.05);
        expect(pt.y).toBeGreaterThanOrEqual(-0.05);
        expect(pt.y).toBeLessThanOrEqual(1.05);
      }

      const start = pointAtProgress(id, 0);
      const wrap = pointAtProgress(id, 0.9999);
      expect(Math.hypot(start.x - wrap.x, start.y - wrap.y)).toBeLessThan(0.02);
    }
  });

  it("handles DRS zones that wrap across start/finish", () => {
    const interlagos = CIRCUITS.interlagos;
    expect(isInDrsZone(interlagos, 0.95)).toBe(true);
    expect(isInDrsZone(interlagos, 0.03)).toBe(true);
    expect(isInDrsZone(interlagos, 0.5)).toBe(false);
  });
});

describe("physics engine", () => {
  it("initializes 20 cars deterministically for the same seed", () => {
    const a = createRace("interlagos", DEFAULT_TEAM, 4242);
    const b = createRace("interlagos", DEFAULT_TEAM, 4242);

    expect(a.cars).toHaveLength(20);
    expect(a.cars.filter((c) => c.isPlayer)).toHaveLength(2);
    expect(a.cars.map((c) => c.code)).toEqual(b.cars.map((c) => c.code));
    expect(a.nextRainTriggerLap).toEqual(b.nextRainTriggerLap);
  });

  it("applies non-linear tire cliff below compound threshold", () => {
    const race = createRace("silverstone", DEFAULT_TEAM, 100);
    const circuit = CIRCUITS.silverstone;
    const car = { ...race.cars[0], compound: "SOFT" as const, tireWearPct: 80 };
    const freshLap = computeEffectiveLapTime(car, circuit, 0, "GREEN");

    const cliffCar = { ...car, tireWearPct: 12 };
    const cliffLap = computeEffectiveLapTime(cliffCar, circuit, 0, "GREEN");

    expect(cliffLap - freshLap).toBeGreaterThan(4.0);
  });

  it("heavily penalizes slicks on a soaked track vs wet tires", () => {
    const slickWet = computeWeatherPenalty("SOFT", 0.85);
    const wetOnWet = computeWeatherPenalty("WET", 0.85);

    expect(slickWet.pacePenaltySec).toBeGreaterThan(8.0);
    expect(wetOnWet.pacePenaltySec).toBe(0);
  });

  it("completes a queued pit stop, resets wear, and updates stints", () => {
    let state = createRace("monza", DEFAULT_TEAM, 777);
    const p1 = state.cars.find((c) => c.id === "player-1")!;
    p1.boxThisLap = true;
    p1.nextCompound = "HARD";
    p1.tireWearPct = 42;
    p1.lapProgress = 0.89;
    p1.totalDistance = 5.89;
    p1.lap = 5;

    // Step across pit entry and full pit traversal
    for (let i = 0; i < 220; i++) {
      state = stepRace(state, 0.25);
    }

    const updated = state.cars.find((c) => c.id === "player-1")!;
    expect(updated.pitCount).toBe(1);
    expect(updated.compound).toBe("HARD");
    expect(updated.tireWearPct).toBeGreaterThan(90);
    expect(updated.stints.length).toBe(2);
  });

  it("predicts lower pit time loss and double-stack warning accurately", () => {
    const greenRace = createRace("interlagos", DEFAULT_TEAM, 11);
    const scRace = { ...greenRace, flag: "SC" as const };

    const greenPred = predictPitExit(greenRace, "player-1")!;
    const scPred = predictPitExit(scRace, "player-1")!;
    expect(scPred.estimatedPitLossSec).toBeLessThan(greenPred.estimatedPitLossSec);

    const p2 = greenRace.cars.find((c) => c.id === "player-2")!;
    p2.boxThisLap = true;
    const doubleStackPred = predictPitExit(greenRace, "player-1")!;
    expect(doubleStackPred.doubleStackRisk).toBe(true);
    expect(doubleStackPred.estimatedPitLossSec).toBeCloseTo(
      greenPred.estimatedPitLossSec + 3.5,
      1,
    );
  });

  it("advances multiple laps cleanly without NaN values and formats lap times", () => {
    let state = createRace("suzuka", DEFAULT_TEAM, 999);
    for (let i = 0; i < 600; i++) {
      state = stepRace(state, 0.5);
    }
    expect(state.currentLap).toBeGreaterThan(2);
    for (const car of state.cars) {
      expect(Number.isFinite(car.totalDistance)).toBe(true);
      expect(Number.isFinite(car.tireWearPct)).toBe(true);
      expect(Number.isFinite(car.ersPct)).toBe(true);
    }
    expect(formatLapTime(72.345)).toBe("1:12.345");
    expect(formatLapTime(null)).toBe("--:--.---");
  });

  it("supports custom starting compounds and computes Pirelli strategy pit windows", () => {
    const race = createRace("monaco", DEFAULT_TEAM, 555, {
      player1: "HARD",
      player2: "SOFT",
    });
    const p1 = race.cars.find((c) => c.id === "player-1")!;
    const p2 = race.cars.find((c) => c.id === "player-2")!;
    expect(p1.compound).toBe("HARD");
    expect(p1.stints[0].compound).toBe("HARD");
    expect(p2.compound).toBe("SOFT");

    const rec = getPirelliSuggestions(CIRCUITS.monaco, race);
    expect(rec.options).toHaveLength(2);
    expect(rec.crossoverCompound).toBeNull();
    expect(rec.options[0].pitWindows[0].startLap).toBeGreaterThan(1);

    const openLapRace = {
      ...race,
      currentLap: rec.options[0].pitWindows[0].startLap,
    };
    expect(getPirelliSuggestions(CIRCUITS.monaco, openLapRace).options[0].isWindowOpen).toBe(true);

    const wetRace = {
      ...race,
      weather: { ...race.weather, trackWetness: 0.45 },
    };
    expect(getPirelliSuggestions(CIRCUITS.monaco, wetRace).crossoverCompound).toBe("INTER");
  });

  it("emits rain warning once and preserves non-zero finish gaps after checkered flag", () => {
    let race = createRace("interlagos", DEFAULT_TEAM, 20261213);
    // Force rain trigger 3 laps ahead
    race = {
      ...race,
      currentLap: 10,
      nextRainTriggerLap: 13,
      rainWarningSent: false,
      cars: race.cars.map((c) => ({ ...c, lap: 10 })),
    };

    for (let i = 0; i < 40; i++) {
      race = stepRace(race, 0.25);
    }
    const rainWarnings = race.radioLog.filter((m) => m.key === "radio.rainWarning");
    expect(rainWarnings).toHaveLength(1);

    // Simulate finish-line crossing on final lap
    let finishRace = createRace("monaco", DEFAULT_TEAM, 77);
    const totalLaps = CIRCUITS.monaco.totalLaps;
    finishRace = {
      ...finishRace,
      currentLap: totalLaps,
      cars: finishRace.cars.map((c, idx) => ({
        ...c,
        lap: totalLaps,
        lapProgress: Math.max(0.1, 0.99 - idx * 0.015),
        totalDistance: totalLaps + Math.max(0.1, 0.99 - idx * 0.015),
      })),
    };

    for (let i = 0; i < 250 && finishRace.flag !== "FINISHED"; i++) {
      finishRace = stepRace(finishRace, 0.25);
    }

    expect(finishRace.flag).toBe("FINISHED");
    expect(finishRace.cars[0].gapToLeaderSec).toBe(0);
    expect(finishRace.cars[5].gapToLeaderSec).toBeGreaterThan(0.5);
  });

  it("does not emit fake Lap 1 times on grid start or duplicate overtake radio messages", () => {
    let race = createRace("redbullring", DEFAULT_TEAM, 4242, {
      player1: "MEDIUM",
      player2: "SOFT",
    });
    const p2 = race.cars.find((c) => c.id === "player-2")!;
    p2.paceMode = "ATTACK";
    p2.ersMode = "OVERTAKE";

    for (let i = 0; i < 80; i++) {
      race = stepRace(race, 0.25); // 20s into Lap 1
    }

    for (const car of race.cars) {
      expect(car.lastLapSec).toBeNull();
      expect(car.tireAgeLaps).toBe(0);
    }

    const overtakes = race.radioLog.filter((m) => m.key === "radio.overtake");
    const keys = overtakes.map((m) => `${m.carCode}->${m.params?.rival}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("updates raceTimeSec across pit-lane S/F crossing so out-lap is not double-counted", () => {
    let race = createRace("monza", DEFAULT_TEAM, 777);
    const p1 = race.cars.find((c) => c.id === "player-1")!;
    p1.boxThisLap = true;
    p1.nextCompound = "HARD";
    p1.lap = 4;
    p1.lapProgress = 0.89;
    p1.totalDistance = 4.89;
    p1.raceTimeSec = 260;
    race.elapsedSec = 325; // ~65s into lap 4 before entering pits

    // Run ~140s so p1 completes pit in-lap AND full pit out-lap
    for (let i = 0; i < 560; i++) {
      race = stepRace(race, 0.25);
    }

    const updated = race.cars.find((c) => c.id === "player-1")!;
    expect(updated.pitCount).toBe(1);
    expect(updated.lastLapSec).not.toBeNull();
    // Out-lap should be roughly 1 lap (~80-115s), never double-counted (~180s+)
    expect(updated.lastLapSec!).toBeLessThan(130);
  });

  it("compresses the field under Safety Car, emits SC In This Lap, and locks DRS for 1 lap on restart", () => {
    let race = createRace("interlagos", DEFAULT_TEAM, 999);
    const circuit = CIRCUITS.interlagos;
    // Spread cars out (~2s apart each -> ~20s to P10), then trigger SC
    race = {
      ...race,
      currentLap: 8,
      flag: "SC",
      flagTimerSec: circuit.baseLapTimeSec * 2.4,
      scInThisLap: false,
      cars: race.cars.map((c, idx) => ({
        ...c,
        lap: 8,
        lapProgress: Math.max(0.05, 0.7 - idx * 0.028),
        totalDistance: 8 + Math.max(0.05, 0.7 - idx * 0.028),
      })),
    };

    let sawScInThisLap = false;
    // Run until SC ends (up to 3.0 laps)
    for (let i = 0; i < 900 && race.flag === "SC"; i++) {
      race = stepRace(race, 0.25);
      if (race.scInThisLap) sawScInThisLap = true;
    }

    expect(sawScInThisLap).toBe(true);
    expect(race.flag).toBe("GREEN");
    // DRS should be locked until next lap
    expect(race.drsEnabledFromLap).toBe(race.currentLap + 1);
    // Field should be tightly packed behind leader
    expect(race.cars[9].gapToLeaderSec).toBeLessThan(6.0);
  });

  it("checks FIA 2-dry-compound rule and accepts wet tire usage", () => {
    const race = createRace("bahrain", DEFAULT_TEAM, 101);
    const carSingleDry = {
      ...race.cars[0],
      stints: [{ compound: "MEDIUM" as const, startLap: 1, endLap: 57 }],
    };
    const carTwoDry = {
      ...race.cars[0],
      stints: [
        { compound: "MEDIUM" as const, startLap: 1, endLap: 24 },
        { compound: "HARD" as const, startLap: 25, endLap: 57 },
      ],
    };
    const carWithInter = {
      ...race.cars[0],
      stints: [
        { compound: "MEDIUM" as const, startLap: 1, endLap: 20 },
        { compound: "INTER" as const, startLap: 21, endLap: 57 },
      ],
    };

    expect(hasSatisfiedCompoundRule(carSingleDry)).toBe(false);
    expect(hasSatisfiedCompoundRule(carTwoDry)).toBe(true);
    expect(hasSatisfiedCompoundRule(carWithInter)).toBe(true);
  });

  it("computes realistic driver speed in km/h on track, pit lane, and behind Safety Car", () => {
    let race = createRace("monza", DEFAULT_TEAM, 321);
    for (const car of race.cars) {
      expect(car.speedKmh).toBe(0);
    }

    // Accelerate on green track
    for (let i = 0; i < 40; i++) {
      race = stepRace(race, 0.25);
    }

    const p1 = race.cars.find((c) => c.id === "player-1")!;
    expect(p1.speedKmh).toBeGreaterThan(75);
    expect(p1.speedKmh).toBeLessThan(370);
    expect(trackCurvatureAtProgress("monza", p1.lapProgress)).toBeGreaterThanOrEqual(0);
    expect(trackCurvatureAtProgress("monza", p1.lapProgress)).toBeLessThanOrEqual(1);

    // Pit lane speed limiter (~80 km/h at Monza)
    p1.inPit = true;
    p1.pitTimerRemainingSec = 20;
    for (let i = 0; i < 30; i++) {
      race = stepRace(race, 0.25);
    }
    const p1Pit = race.cars.find((c) => c.id === "player-1")!;
    expect(p1Pit.speedKmh).toBeGreaterThan(70);
    expect(p1Pit.speedKmh).toBeLessThanOrEqual(85);

    // Safety Car caps on-track speed
    let scRace = createRace("interlagos", DEFAULT_TEAM, 123);
    scRace = { ...scRace, flag: "SC", flagTimerSec: 60 };
    for (let i = 0; i < 40; i++) {
      scRace = stepRace(scRace, 0.25);
    }
    const scCar = scRace.cars.find((c) => c.id === "player-1")!;
    expect(scCar.speedKmh).toBeLessThanOrEqual(168);
  });
});
