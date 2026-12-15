import type { RadioMessage, WeatherCondition } from "../engine/types";

export type Lang = "pt" | "en";

export interface Copy {
  appSubtitle: string;
  lap: string;
  lapsPlural: string;
  fastestLapBadge: string;
  flagGreen: string;
  flagVsc: string;
  flagSc: string;
  scInThisLap: string;
  drsLocked: string;
  twoCompPending: string;
  twoCompDone: string;
  compoundPenaltyNote: string;
  flagFinished: string;
  pause: string;
  newRace: string;
  teamSetup: string;
  soundOn: string;
  soundOff: string;
  weatherLabel: Record<WeatherCondition, string>;
  rainChance: string;
  rainInLaps: string;
  steadyDry: string;
  trackWetness: string;
  liveTiming: string;
  pos: string;
  driver: string;
  tire: string;
  stintsCol: string;
  gap: string;
  lastLap: string;
  leader: string;
  inPit: string;
  pitwallDeck: string;
  tireHealth: string;
  tireAge: string;
  lapsUnit: string;
  cliffWarning: string;
  paceMode: string;
  paceLabels: {
    CONSERVE: string;
    BALANCED: string;
    PUSH: string;
    ATTACK: string;
  };
  ersDeploy: string;
  speedLabel: string;
  speedUnit: string;
  ersLabels: {
    HARVEST: string;
    BALANCED: string;
    OVERTAKE: string;
  };
  nextCompound: string;
  boxThisLap: string;
  cancelBox: string;
  pitPending: string;
  pitExitEstimate: string;
  pitLossEst: string;
  aheadOf: string;
  behindOf: string;
  doubleStackAlert: string;
  radioTitle: string;
  gapChartTitle: string;
  gapChartHint: string;
  focusCarHint: string;
  customizeTitle: string;
  teamNameLabel: string;
  teamColorLabel: string;
  driver1Label: string;
  driver2Label: string;
  codeLabel: string;
  numberLabel: string;
  saveAndRestart: string;
  cancel: string;
  postRaceTitle: string;
  strategyGrade: string;
  bestLap: string;
  pitStops: string;
  stintTimeline: string;
  raceAgain: string;
  close: string;
  trackLegendDrs: string;
  trackLegendPit: string;
  trackLegendGhost: string;
  startRace: string;
  preRaceGrid: string;
  startingTire: string;
  selectStartingTireHint: string;
  pirelliTitle: string;
  pitWindowOpen: string;
  oneStopLabel: string;
  twoStopLabel: string;
  pitWindowLabel: string;
  crossoverAlert: string;
  lightsOut: string;
  lightsReady: string;
  skipLights: string;
  last10Laps: string;
  finalLap: string;
  newFastestLap: string;
  checkeredWave: string;
}

export const COPY: Record<Lang, Copy> = {
  pt: {
    appSubtitle: "TELEMETRIA & ESTRATÉGIA",
    lap: "VOLTA",
    lapsPlural: "VOLTAS",
    fastestLapBadge: "VOLTA RÁPIDA",
    flagGreen: "BANDEIRA VERDE",
    flagVsc: "VSC ATIVO",
    flagSc: "SAFETY CAR",
    scInThisLap: "SAFETY CAR IN THIS LAP",
    drsLocked: "DRS Bloq.",
    twoCompPending: "2-COMP",
    twoCompDone: "2-COMP ✓",
    compoundPenaltyNote: "+30s (1 composto)",
    flagFinished: "BANDEIRA QUADRICULADA",
    pause: "PAUSA",
    newRace: "Nova Corrida",
    teamSetup: "Equipe",
    soundOn: "Rádio ON",
    soundOff: "Rádio OFF",
    weatherLabel: {
      DRY: "SECO",
      DAMP: "ÚMIDO",
      LIGHT_RAIN: "CHUVA LEVE",
      HEAVY_RAIN: "CHUVA FORTE",
    },
    rainChance: "Chuva",
    rainInLaps: "em ~{laps}v",
    steadyDry: "Estável",
    trackWetness: "Pista",
    liveTiming: "TIMING TOWER AO VIVO",
    pos: "POS",
    driver: "PILOTO",
    tire: "PNEU",
    stintsCol: "USADOS",
    gap: "GAP",
    lastLap: "ÚLT. VOLTA",
    leader: "LÍDER",
    inPit: "BOX",
    pitwallDeck: "COMANDO DE PITWALL",
    tireHealth: "Vida do Pneu",
    tireAge: "Idade",
    lapsUnit: "v",
    cliffWarning: "CLIFF IMINENTE",
    paceMode: "Ritmo (Pace)",
    paceLabels: {
      CONSERVE: "POUPAR",
      BALANCED: "NEUTRO",
      PUSH: "PUSH",
      ATTACK: "ATAQUE",
    },
    ersDeploy: "ERS",
    speedLabel: "Velocidade",
    speedUnit: "km/h",
    ersLabels: {
      HARVEST: "RECARGA",
      BALANCED: "AUTO",
      OVERTAKE: "OVERTAKE",
    },
    nextCompound: "Próximo Composto",
    boxThisLap: "BOX ESTA VOLTA",
    cancelBox: "CANCELAR BOX",
    pitPending: "BOX CONFIRMADO",
    pitExitEstimate: "Retorno estimado",
    pitLossEst: "Perda no pit",
    aheadOf: "atrás de",
    behindOf: "à frente de",
    doubleStackAlert: "RISCO DE DOUBLE-STACK (+3.5s)",
    radioTitle: "RÁDIO DO ENGENHEIRO",
    gapChartTitle: "GAP PARA O LÍDER (UNDERCUT / OVERCUT)",
    gapChartHint: "Pontos = pit stops por composto",
    focusCarHint: "Clique num rival na tabela para destacar",
    customizeTitle: "Personalizar Equipe",
    teamNameLabel: "Nome da Equipe",
    teamColorLabel: "Cor da Pintura",
    driver1Label: "Piloto 1",
    driver2Label: "Piloto 2",
    codeLabel: "Sigla",
    numberLabel: "Nº",
    saveAndRestart: "Aplicar e Iniciar Corrida",
    cancel: "Cancelar",
    postRaceTitle: "RESULTADO FINAL",
    strategyGrade: "Nota Estratégica",
    bestLap: "Melhor Volta",
    pitStops: "Paradas",
    stintTimeline: "Histórico de Stints",
    raceAgain: "Correr Novamente",
    close: "Inspecionar Dados",
    trackLegendDrs: "Zona DRS",
    trackLegendPit: "Pit Lane",
    trackLegendGhost: "Ghost Saída Box",
    startRace: "Iniciar Corrida",
    preRaceGrid: "GRID DE LARGADA",
    startingTire: "Pneu de Largada",
    selectStartingTireHint: "Escolha os pneus iniciais abaixo e clique em Iniciar Corrida",
    pirelliTitle: "SUGESTÃO PIRELLI · PIT WINDOW",
    pitWindowOpen: "JANELA ABERTA",
    oneStopLabel: "1 PARADA",
    twoStopLabel: "2 PARADAS",
    pitWindowLabel: "Janela",
    crossoverAlert: "CROSSOVER DE CHUVA → TROCAR PARA",
    lightsOut: "LUZES APAGADAS! LARGADA!",
    lightsReady: "ATENÇÃO PARA A LARGADA",
    skipLights: "Clique para pular",
    last10Laps: "ÚLTIMAS 10 VOLTAS",
    finalLap: "ÚLTIMA VOLTA",
    newFastestLap: "VOLTA MAIS RÁPIDA",
    checkeredWave: "BANDEIRA QUADRICULADA",
  },
  en: {
    appSubtitle: "TELEMETRY & STRATEGY DESK",
    lap: "LAP",
    lapsPlural: "LAPS",
    fastestLapBadge: "FASTEST LAP",
    flagGreen: "GREEN FLAG",
    flagVsc: "VSC DEPLOYED",
    flagSc: "SAFETY CAR",
    scInThisLap: "SAFETY CAR IN THIS LAP",
    drsLocked: "DRS Locked",
    twoCompPending: "2-COMP",
    twoCompDone: "2-COMP ✓",
    compoundPenaltyNote: "+30s (1 compound)",
    flagFinished: "CHECKERED FLAG",
    pause: "PAUSE",
    newRace: "New Race",
    teamSetup: "Team",
    soundOn: "Radio ON",
    soundOff: "Radio OFF",
    weatherLabel: {
      DRY: "DRY",
      DAMP: "DAMP",
      LIGHT_RAIN: "LIGHT RAIN",
      HEAVY_RAIN: "HEAVY RAIN",
    },
    rainChance: "Rain",
    rainInLaps: "in ~{laps}L",
    steadyDry: "Steady",
    trackWetness: "Track",
    liveTiming: "LIVE TIMING TOWER",
    pos: "POS",
    driver: "DRIVER",
    tire: "TIRE",
    stintsCol: "USED",
    gap: "GAP",
    lastLap: "LAST LAP",
    leader: "LDR",
    inPit: "PIT",
    pitwallDeck: "PITWALL COMMAND DECK",
    tireHealth: "Tire Life",
    tireAge: "Age",
    lapsUnit: "L",
    cliffWarning: "CLIFF WARNING",
    paceMode: "Pace Mode",
    paceLabels: {
      CONSERVE: "CONSERVE",
      BALANCED: "BALANCED",
      PUSH: "PUSH",
      ATTACK: "ATTACK",
    },
    ersDeploy: "ERS",
    speedLabel: "Speed",
    speedUnit: "km/h",
    ersLabels: {
      HARVEST: "HARVEST",
      BALANCED: "BALANCED",
      OVERTAKE: "OVERTAKE",
    },
    nextCompound: "Next Compound",
    boxThisLap: "BOX THIS LAP",
    cancelBox: "CANCEL BOX",
    pitPending: "BOX CONFIRMED",
    pitExitEstimate: "Projected Rejoin",
    pitLossEst: "Pit loss",
    aheadOf: "behind",
    behindOf: "ahead of",
    doubleStackAlert: "DOUBLE-STACK RISK (+3.5s)",
    radioTitle: "RACE ENGINEER RADIO",
    gapChartTitle: "GAP TO LEADER (UNDERCUT / OVERCUT)",
    gapChartHint: "Dots = pit stops by compound",
    focusCarHint: "Click any rival in tower to highlight",
    customizeTitle: "Team Customization",
    teamNameLabel: "Team Name",
    teamColorLabel: "Livery Color",
    driver1Label: "Driver 1",
    driver2Label: "Driver 2",
    codeLabel: "Code",
    numberLabel: "No.",
    saveAndRestart: "Apply & Start Race",
    cancel: "Cancel",
    postRaceTitle: "FINAL CLASSIFICATION",
    strategyGrade: "Strategy Grade",
    bestLap: "Best Lap",
    pitStops: "Stops",
    stintTimeline: "Stint Breakdown",
    raceAgain: "Race Again",
    close: "Inspect Telemetry",
    trackLegendDrs: "DRS Zone",
    trackLegendPit: "Pit Lane",
    trackLegendGhost: "Pit Exit Ghost",
    startRace: "Start Race",
    preRaceGrid: "STARTING GRID",
    startingTire: "Starting Tire",
    selectStartingTireHint: "Choose starting tires below and press Start Race",
    pirelliTitle: "PIRELLI STRATEGY · PIT WINDOW",
    pitWindowOpen: "WINDOW OPEN",
    oneStopLabel: "1-STOP",
    twoStopLabel: "2-STOP",
    pitWindowLabel: "Window",
    crossoverAlert: "RAIN CROSSOVER → SWITCH TO",
    lightsOut: "LIGHTS OUT AND AWAY WE GO!",
    lightsReady: "FORMATION COMPLETE · STAND BY",
    skipLights: "Click to skip",
    last10Laps: "FINAL 10 LAPS",
    finalLap: "FINAL LAP",
    newFastestLap: "FASTEST LAP",
    checkeredWave: "CHECKERED FLAG",
  },
};

export function formatRadioMessage(msg: RadioMessage, lang: Lang): string {
  const p = msg.params ?? {};
  switch (msg.key) {
    case "radio.lightsOut":
      return lang === "pt"
        ? `Luzes apagadas em ${p.circuit}! Corrida de ${p.laps} voltas iniciada.`
        : `Lights out at ${p.circuit}! ${p.laps}-lap race underway.`;
    case "radio.rainWarning":
      return lang === "pt"
        ? `Radar indica chegada de chuva em cerca de ${p.laps} voltas. Prepare INTER.`
        : `Weather radar shows rain arriving in ~${p.laps} laps. Prep INTER strategy.`;
    case "radio.rainArriving":
      return lang === "pt"
        ? `Chuva começou a molhar o traçado! Atenção ao crossover para INTER.`
        : `Rain hitting the circuit! Watch the crossover window for INTER.`;
    case "radio.rainClearing":
      return lang === "pt"
        ? `Chuva parou — pista começando a secar para slicks.`
        : `Rain stopped — track starting to dry toward slick crossover.`;
    case "radio.safetyCar":
      return lang === "pt"
        ? `SAFETY CAR na pista! Pelotão agrupando e janela barata de box.`
        : `SAFETY CAR deployed! Field bunching & cheap pit window open.`;
    case "radio.scInThisLap":
      return lang === "pt"
        ? `SAFETY CAR IN THIS LAP! Prepare ERS OVERTAKE e ritmo para a relargada!`
        : `SAFETY CAR IN THIS LAP! Prep OVERTAKE & pace for the restart!`;
    case "radio.vsc":
      return lang === "pt"
        ? `VSC ativo! Redução de perda no pit lane.`
        : `VSC deployed! Reduced pit-lane time loss active.`;
    case "radio.greenFlag":
      return lang === "pt"
        ? `Pista liberada — BANDEIRA VERDE! ERS e DRS reativados.`
        : `Track clear — GREEN FLAG! Racing resumes.`;
    case "radio.doubleStack":
      return lang === "pt"
        ? `${p.driver} segurou no box por double-stack (+3.5s).`
        : `${p.driver} delayed in pit lane due to double-stack (+3.5s).`;
    case "radio.pitOut":
      return lang === "pt"
        ? `${p.driver} saiu do box: ${p.oldCompound} → ${p.newCompound}.`
        : `${p.driver} pit complete: ${p.oldCompound} → ${p.newCompound}.`;
    case "radio.overtake":
      return lang === "pt"
        ? `${p.driver} ultrapassou ${p.rival} pela P${p.pos}!`
        : `${p.driver} overtook ${p.rival} for P${p.pos}!`;
    case "radio.tireCliff":
      return lang === "pt"
        ? `${p.driver}: pneus em ${p.wear}% entrando no cliff de desgaste!`
        : `${p.driver}: tires at ${p.wear}% — approaching wear cliff!`;
    case "radio.checkered":
      return lang === "pt"
        ? `Fim de corrida! Equipe terminou em P${p.p1} e P${p.p2}.`
        : `Checkered flag! Team finished P${p.p1} and P${p.p2}.`;
    default:
      return msg.key;
  }
}
