import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { playRadioChime } from "@/audio/pitRadioAudio";
import { BroadcastHeader } from "@/components/BroadcastHeader";
import { GapChart } from "@/components/GapChart";
import { PirelliStrategyCard } from "@/components/PirelliStrategyCard";
import { PitTelemetryStrip } from "@/components/PitTelemetryStrip";
import { PitwallDeck } from "@/components/PitwallDeck";
import { PostRaceModal } from "@/components/PostRaceModal";
import type { BroadcastBanner, LightsPhase } from "@/components/RaceBroadcastOverlay";
import { RadioFeed } from "@/components/RadioFeed";
import { TeamModal } from "@/components/TeamModal";
import { TimingTower } from "@/components/TimingTower";
import {
  type CameraPreset,
  type ThemeMode,
  TrackStage3D,
} from "@/components/TrackStage3D";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CIRCUITS } from "@/engine/circuits";
import { createRace, formatLapTime, stepRace } from "@/engine/physics";
import type {
  CircuitId,
  Compound,
  ErsMode,
  PaceMode,
  RaceState,
  StartingCompounds,
  TeamCustomization,
} from "@/engine/types";
import { COPY, type Lang } from "@/i18n/translations";
import { loadPreferences, savePreferences } from "@/storage/preferences";

function generateRaceSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0 || 1;
}

export function App() {
  const [initialPrefs] = useState(() => loadPreferences());
  const [initialSeed] = useState(() => generateRaceSeed());
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("iso");
  const [circuitId, setCircuitId] = useState<CircuitId>(initialPrefs.circuitId);
  const [team, setTeam] = useState<TeamCustomization>(initialPrefs.team);
  const [startingCompounds, setStartingCompounds] = useState<StartingCompounds>(
    initialPrefs.startingCompounds,
  );
  const [race, setRace] = useState<RaceState>(() =>
    createRace(
      initialPrefs.circuitId,
      initialPrefs.team,
      initialSeed,
      initialPrefs.startingCompounds,
    ),
  );
  const [raceStarted, setRaceStarted] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(initialPrefs.speed);
  const [lang, setLang] = useState<Lang>(initialPrefs.lang);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(
    initialPrefs.soundEnabled,
  );
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>("player-1");
  const [focusedCarId, setFocusedCarId] = useState<string | null>("ver");
  const [teamModalOpen, setTeamModalOpen] = useState<boolean>(false);
  const [postRaceDismissed, setPostRaceDismissed] = useState<boolean>(false);
  const [showPostRaceModal, setShowPostRaceModal] = useState<boolean>(false);
  const [lightsPhase, setLightsPhase] = useState<LightsPhase>(null);
  const [banner, setBanner] = useState<BroadcastBanner | null>(null);

  const prevFlagRef = useRef(race.flag);
  const prevRadioLenRef = useRef(race.radioLog.length);
  const prevFastestIdRef = useRef<string | null>(null);
  const last10ShownRef = useRef<boolean>(false);
  const finalLapShownRef = useRef<boolean>(false);
  const lightsTimersRef = useRef<number[]>([]);
  const bannerTimerRef = useRef<number | null>(null);
  const postRaceTimerRef = useRef<number | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const copy = COPY[lang];
  const circuit = CIRCUITS[race.circuitId];

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const clearScheduledTimers = useCallback(() => {
    for (const id of lightsTimersRef.current) {
      window.clearTimeout(id);
    }
    lightsTimersRef.current = [];
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    if (postRaceTimerRef.current !== null) {
      window.clearTimeout(postRaceTimerRef.current);
      postRaceTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearScheduledTimers(), [clearScheduledTimers]);

  const triggerBanner = useCallback(
    (kind: BroadcastBanner["kind"], detail?: string) => {
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      setBanner({
        id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind,
        detail,
      });
      bannerTimerRef.current = window.setTimeout(() => {
        setBanner(null);
        bannerTimerRef.current = null;
      }, 2800);
    },
    [],
  );

  useEffect(() => {
    savePreferences({
      circuitId,
      team,
      startingCompounds,
      lang,
      soundEnabled,
      speed: speed > 0 ? speed : 2,
    });
  }, [circuitId, team, startingCompounds, lang, soundEnabled, speed]);

  const resetToGrid = useCallback(
    (
      nextCircuit: CircuitId,
      nextTeam: TeamCustomization,
      nextStarting: StartingCompounds,
      nextSeed?: number,
    ) => {
      clearScheduledTimers();
      const resolvedSeed = nextSeed ?? generateRaceSeed();
      const fresh = createRace(
        nextCircuit,
        nextTeam,
        resolvedSeed,
        nextStarting,
      );
      prevFlagRef.current = fresh.flag;
      prevRadioLenRef.current = fresh.radioLog.length;
      prevFastestIdRef.current = null;
      last10ShownRef.current = false;
      finalLapShownRef.current = false;
      setLightsPhase(null);
      setBanner(null);
      setShowPostRaceModal(false);
      setRace(fresh);
      setRaceStarted(false);
      setPostRaceDismissed(false);
    },
    [clearScheduledTimers],
  );

  useEffect(() => {
    if (!raceStarted || speed === 0 || race.flag === "FINISHED" || teamModalOpen) {
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const realDt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      let remainingSim = realDt * 2.5 * speed;

      setRace((prev) => {
        let next = prev;
        while (remainingSim > 0.0001 && next.flag !== "FINISHED") {
          const step = Math.min(0.25, remainingSim);
          next = stepRace(next, step);
          remainingSim -= step;
        }
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [raceStarted, speed, race.flag, teamModalOpen]);

  useEffect(() => {
    if (!raceStarted) {
      prevFlagRef.current = race.flag;
      prevRadioLenRef.current = race.radioLog.length;
      return;
    }

    if (race.flag !== prevFlagRef.current) {
      if (race.flag === "SC") {
        if (soundEnabled) playRadioChime("sc");
        triggerBanner("SC");
      } else if (race.flag === "VSC") {
        if (soundEnabled) playRadioChime("sc");
        triggerBanner("VSC");
      } else if (
        race.flag === "GREEN" &&
        (prevFlagRef.current === "SC" || prevFlagRef.current === "VSC")
      ) {
        triggerBanner("GREEN");
      } else if (race.flag === "FINISHED") {
        if (soundEnabled) playRadioChime("finish");
        triggerBanner("CHECKERED");
        if (postRaceTimerRef.current !== null) {
          window.clearTimeout(postRaceTimerRef.current);
        }
        postRaceTimerRef.current = window.setTimeout(() => {
          setShowPostRaceModal(true);
          postRaceTimerRef.current = null;
        }, 1550);
      }
    } else if (soundEnabled && race.radioLog.length > prevRadioLenRef.current) {
      playRadioChime("radio");
    }

    if (race.flag !== "FINISHED") {
      if (!finalLapShownRef.current && race.currentLap >= circuit.totalLaps) {
        finalLapShownRef.current = true;
        triggerBanner("FINAL_LAP", `${circuit.totalLaps}/${circuit.totalLaps}`);
      } else if (
        !last10ShownRef.current &&
        circuit.totalLaps > 12 &&
        race.currentLap === circuit.totalLaps - 9
      ) {
        last10ShownRef.current = true;
        triggerBanner("LAST_10");
      } else if (
        race.currentLap >= 3 &&
        race.fastestLapCarId &&
        race.fastestLapCarId !== prevFastestIdRef.current &&
        race.fastestLapSec !== null
      ) {
        const flCar = race.cars.find((c) => c.id === race.fastestLapCarId);
        if (flCar) {
          triggerBanner(
            "FASTEST_LAP",
            `${flCar.code} · ${formatLapTime(race.fastestLapSec)}`,
          );
        }
      }
    }

    prevFastestIdRef.current = race.fastestLapCarId;
    prevFlagRef.current = race.flag;
    prevRadioLenRef.current = race.radioLog.length;
  }, [
    race.flag,
    race.currentLap,
    race.fastestLapCarId,
    race.fastestLapSec,
    race.cars,
    race.radioLog.length,
    circuit.totalLaps,
    soundEnabled,
    raceStarted,
    triggerBanner,
  ]);

  const mutatePlayerCar = useCallback(
    (carId: string, updater: (car: RaceState["cars"][number]) => void) => {
      setRace((prev) => ({
        ...prev,
        cars: prev.cars.map((c) => {
          if (c.id !== carId) return c;
          const copyCar = { ...c, stints: c.stints.map((s) => ({ ...s })) };
          updater(copyCar);
          return copyCar;
        }),
      }));
    },
    [],
  );

  const launchLightsOut = useCallback(() => {
    for (const id of lightsTimersRef.current) {
      window.clearTimeout(id);
    }
    lightsTimersRef.current = [];
    if (soundEnabledRef.current) playRadioChime("lightsOut");
    setLightsPhase("OUT");
    setSpeed((prev) => (prev === 0 ? 2 : prev));
    setRaceStarted(true);
    triggerBanner("GREEN");

    const hideId = window.setTimeout(() => {
      setLightsPhase(null);
    }, 650);
    lightsTimersRef.current.push(hideId);
  }, [triggerBanner]);

  const handleStartRace = useCallback(() => {
    if (raceStarted || lightsPhase !== null) return;
    for (const id of lightsTimersRef.current) {
      window.clearTimeout(id);
    }
    lightsTimersRef.current = [];

    const lightDelays = [0, 420, 840, 1260, 1680];
    lightDelays.forEach((delay, idx) => {
      const tid = window.setTimeout(() => {
        setLightsPhase((idx + 1) as LightsPhase);
        if (soundEnabledRef.current) playRadioChime("lightOn");
      }, delay);
      lightsTimersRef.current.push(tid);
    });

    const outTid = window.setTimeout(() => {
      launchLightsOut();
    }, 2250);
    lightsTimersRef.current.push(outTid);
  }, [raceStarted, lightsPhase, launchLightsOut]);

  const handleSelectCircuit = (id: CircuitId) => {
    setCircuitId(id);
    resetToGrid(id, team, startingCompounds);
  };

  const handleSelectCar = (carId: string) => {
    if (carId === "player-1" || carId === "player-2") {
      setSelectedPlayerId(carId);
    } else {
      setFocusedCarId((prev) => (prev === carId ? null : carId));
    }
  };

  const handleSetStartingCompound = (carId: string, compound: Compound) => {
    if (raceStarted) return;
    setStartingCompounds((prev) => ({
      ...prev,
      [carId === "player-1" ? "player1" : "player2"]: compound,
    }));
    mutatePlayerCar(carId, (c) => {
      c.compound = compound;
      c.nextCompound = compound === "HARD" ? "MEDIUM" : "HARD";
      if (c.stints[0]) c.stints[0].compound = compound;
    });
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-(--bg) text-(--text)">
      <div className="noise-overlay" aria-hidden="true" />

      <BroadcastHeader
        circuitId={circuitId}
        onSelectCircuit={handleSelectCircuit}
        currentLap={race.currentLap}
        totalLaps={circuit.totalLaps}
        flag={race.flag}
        weather={race.weather}
        raceStarted={raceStarted}
        lightsActive={lightsPhase !== null}
        onStartRace={handleStartRace}
        speed={speed}
        onSetSpeed={setSpeed}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === "pt" ? "en" : "pt"))}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        teamName={team.teamName}
        teamColor={team.primaryColor}
        onOpenTeamModal={() => setTeamModalOpen(true)}
        onResetRace={() => resetToGrid(circuitId, team, startingCompounds)}
        copy={copy}
      />

      <main className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-3 p-3 sm:p-4">
        <div className="relative flex flex-1 flex-col gap-3 xl:flex-row">
          {/* Left Pitwall Rail with shadcn Tabs */}
          <motion.aside
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full shrink-0 flex-col border border-(--border) bg-(--surface-elevated) p-3 backdrop-blur-md xl:w-[372px]"
          >
            <Tabs defaultValue="deck" className="flex flex-1 flex-col">
              <TabsList>
                <TabsTrigger value="deck">Pitwall</TabsTrigger>
                <TabsTrigger value="strategy">Pirelli &amp; Gap</TabsTrigger>
                <TabsTrigger value="radio">
                  {lang === "pt" ? "Rádio" : "Radio"}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="deck" className="flex-1 overflow-y-auto">
                <PitwallDeck
                  race={race}
                  raceStarted={raceStarted}
                  selectedPlayerId={selectedPlayerId}
                  onSelectPlayer={setSelectedPlayerId}
                  onSetPaceMode={(id, mode: PaceMode) =>
                    mutatePlayerCar(id, (c) => {
                      c.paceMode = mode;
                    })
                  }
                  onSetErsMode={(id, mode: ErsMode) =>
                    mutatePlayerCar(id, (c) => {
                      c.ersMode = mode;
                    })
                  }
                  onSetStartingCompound={handleSetStartingCompound}
                  onSetNextCompound={(id, compound: Compound) =>
                    mutatePlayerCar(id, (c) => {
                      c.nextCompound = compound;
                    })
                  }
                  onToggleBox={(id) => {
                    if (!raceStarted) return;
                    if (soundEnabled) playRadioChime("box");
                    mutatePlayerCar(id, (c) => {
                      if (!c.inPit && !c.finished) {
                        c.boxThisLap = !c.boxThisLap;
                      }
                    });
                  }}
                  copy={copy}
                />
              </TabsContent>

              <TabsContent value="strategy" className="space-y-3 overflow-y-auto">
                <PirelliStrategyCard race={race} copy={copy} />
                <GapChart race={race} focusedCarId={focusedCarId} copy={copy} />
              </TabsContent>

              <TabsContent value="radio" className="overflow-y-auto">
                <RadioFeed messages={race.radioLog} lang={lang} copy={copy} />
              </TabsContent>
            </Tabs>
          </motion.aside>

          {/* Center 3D Three.js Real GPS Track Stage */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-1 flex-col"
          >
            <TrackStage3D
              race={race}
              raceStarted={raceStarted}
              lightsPhase={lightsPhase}
              onStartRace={handleStartRace}
              onSkipLights={launchLightsOut}
              banner={banner}
              focusedCarId={focusedCarId}
              selectedPlayerId={selectedPlayerId}
              onSelectCar={handleSelectCar}
              theme={theme}
              cameraPreset={cameraPreset}
              onChangeCameraPreset={setCameraPreset}
              copy={copy}
            />
          </motion.section>

          {/* Right 20-Car Timing Tower */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="h-[430px] w-full shrink-0 xl:h-auto xl:w-[376px]"
          >
            <TimingTower
              race={race}
              focusedCarId={focusedCarId}
              onFocusCar={handleSelectCar}
              copy={copy}
            />
          </motion.div>
        </div>

        {/* Bottom Editorial Telemetry Strip */}
        <PitTelemetryStrip
          race={race}
          focusedCarId={focusedCarId}
          selectedPlayerId={selectedPlayerId}
          copy={copy}
        />
      </main>

      {teamModalOpen && (
        <TeamModal
          initial={team}
          onSave={(nextTeam) => {
            setTeam(nextTeam);
            setTeamModalOpen(false);
            resetToGrid(circuitId, nextTeam, startingCompounds);
          }}
          onClose={() => setTeamModalOpen(false)}
          copy={copy}
        />
      )}

      {race.flag === "FINISHED" && showPostRaceModal && !postRaceDismissed && (
        <PostRaceModal
          race={race}
          onRaceAgain={() => resetToGrid(circuitId, team, startingCompounds)}
          onClose={() => setPostRaceDismissed(true)}
          copy={copy}
        />
      )}
    </div>
  );
}

export default App;
