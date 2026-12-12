import {
  BuildingId,
  BUILDINGS,
  CampaignStage,
  DAY_NIGHT_CYCLE_SEC,
  DAY_NIGHT_MODIFIERS,
  ECONOMIC_DILEMMAS,
  EraId,
  FOOD_SLOT_IDS,
  getBuildingUpgradeCost,
  getBuildingUpgradeTimeSec,
  getCitadelPrerequisites,
  getEraForCitadelLevel,
  getResearchCost,
  getResearchTimeSec,
  GOVERNANCE_STYLES,
  GovernanceStyle,
  LeaderboardEntry,
  MARKET_SELL_PENALTY,
  MAX_CITADEL_LEVEL,
  NATIONAL_LEADERBOARD_BASE,
  RESEARCHES,
  ResearchId,
  RESOURCE_META,
  ResourceKey,
  Resources,
  ROYAL_SEAL_STORAGE_BONUS,
  RPS_COUNTER_BONUS,
  SEASON_DURATION_MS,
  SEASON_DURATION_SEC,
  SEASON_ORDER,
  SeasonId,
  SEASONS,
  SECOND_BUILDER_GOLD_COST,
  TimeOfDay,
  TROOP_IDS,
  TroopId,
  TROOPS,
  TUTORIAL_STEPS,
  WEEKLY_LEADERBOARD_PRIZES,
} from '../data/gameConfig';
import { CommanderDefinition, COMMANDERS_BY_ID } from '../data/commandersData';
import { MAIN_QUEST_CHAPTERS, MainQuestChapter } from '../data/questsData';

export const SAVE_STORAGE_KEY = 'shahanshah_persian_empire_v3_save';

export interface ActiveBuildOrder {
  buildingId: BuildingId;
  targetLevel: number;
  remainingSec: number;
  totalSec: number;
}

export interface ActiveResearchOrder {
  researchId: ResearchId;
  targetLevel: number;
  remainingSec: number;
  totalSec: number;
}

export interface SequentialQueueItem {
  id: string;
  troopId: TroopId;
  quantity: number;
  unitTimeSec: number;
  currentUnitRemainingSec: number;
}

export interface IncomingRaid {
  id: string;
  raiderName: string;
  attackPower: number;
  defensePower: number;
  remainingSec: number;
  totalWarningSec: number;
  rewardGold: number;
  rewardResources: Partial<Resources>;
}

export interface RaidReport {
  id: string;
  raiderName: string;
  victory: boolean;
  timestamp: number;
  defensePowerUsed: number;
  enemyPower: number;
  troopsLost: number;
  troopsSavedToInfirmary: number;
  lootedResources?: Partial<Resources>;
  deLeveledBuilding?: { buildingId: BuildingId; newLevel: number };
  rewardsEarned?: Partial<Resources>;
}

export interface BattleReport {
  stageId: string;
  battleTitle: string;
  empireName: string;
  victory: boolean;
  wallBreached: boolean;
  enemyDefenseBuffApplied: boolean;
  timeOfDay: TimeOfDay;
  rpsCounterBonusPct: number;
  attackCommanderName?: string;
  playerAttackPower: number;
  playerDefensePower: number;
  playerSiegePower: number;
  requiredSiegePower: number;
  enemyEffectiveDefense: number;
  enemyAttackPower: number;
  troopsSent: Partial<Record<TroopId, number>>;
  troopsSurvived: Partial<Record<TroopId, number>>;
  troopsWounded: Partial<Record<TroopId, number>>;
  troopsDead: Partial<Record<TroopId, number>>;
  rewards?: Resources;
}

export interface TutorialProgressFlags {
  upgradedCitadel: boolean;
  upgradedFoodSlot: boolean;
  startedResearch: boolean;
  trainedTroop: boolean;
  choseGovernance: boolean;
  playedCampaign: boolean;
}

export interface GameState {
  version: number;
  playerName: string;
  prestigeLevel: number;

  lastActiveTimestamp: number;
  lastMonotonicMs: number;
  sessionPerfBaselineMs: number;
  timeCheatFrozen: boolean;
  timeCheatReason: string | null;

  activePlaytimeSec: number;
  dayNightElapsedSec: number;
  seasonIndex: number;
  seasonRemainingSec: number;

  mainQuestIndex: number;
  commanderXpBooks: number;
  commanderLevels: Record<string, number>;
  warEquipmentLevel: number;

  era: EraId;
  governance: GovernanceStyle;
  governanceLockedForEra: EraId | null;
  pendingCoronationEra: EraId | null;

  tutorialStepIndex: number;
  tutorialCompleted: boolean;
  tutorialFlags: TutorialProgressFlags;
  pendingEraOnboarding: 2 | 3 | 4 | null;

  builderCount: 1 | 2;
  buildQueues: ActiveBuildOrder[];

  resources: Resources;
  hasRoyalSeal: boolean;

  // 12 Inner + 8 Outer Fixed Building Slots (No Armory, No Wall Traps)
  buildings: Record<BuildingId, number>;

  // 80 Balanced Specialist Commanders (1 Attack + 1 Defense)
  unlockedCommanderIds: string[];
  attackCommanderId: string | null;
  defenseCommanderId: string | null;

  research: Record<ResearchId, number>;
  researchQueue: ActiveResearchOrder | null;

  attackSquad: Record<TroopId, number>;
  cityDefense: Record<TroopId, number>;
  troopQueues: Record<'infantry_barracks' | 'archery_range' | 'stables' | 'siege_workshop', SequentialQueueItem[]>;

  wounded: Record<TroopId, number>;
  healQueue: SequentialQueueItem[];

  completedCampaignIds: string[];

  // Online-only more frequent & high-loot Raiders
  incomingRaid: IncomingRaid | null;
  nextRaidCheckSec: number;
  lastRaidReport: RaidReport | null;
  activeDilemmaId: string | null;
  nextDilemmaSec: number;

  adDayKey: string;
  adsWatchedToday: number;
  lastLeaderboardClaimWeek: string | null;

  notifications: { id: string; text: string; type: 'info' | 'success' | 'danger' | 'gold'; ts: number }[];
}

function emptyTroopRecord(): Record<TroopId, number> {
  return TROOP_IDS.reduce((acc, id) => {
    acc[id] = 0;
    return acc;
  }, {} as Record<TroopId, number>);
}

function emptyResearchRecord(): Record<ResearchId, number> {
  return (Object.keys(RESEARCHES) as ResearchId[]).reduce((acc, id) => {
    acc[id] = 0;
    return acc;
  }, {} as Record<ResearchId, number>);
}

export function getTodayDayKey(ts = Date.now()): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function getWeekKey(ts = Date.now()): string {
  const d = new Date(ts);
  const start = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - start.getTime()) / 86400000 + start.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${week}`;
}

export function createInitialGameState(nowTs = Date.now(), monotonicMs = 0): GameState {
  const initialAttack = emptyTroopRecord();
  const initialDefense = emptyTroopRecord();
  initialDefense.infantry_1 = 16;
  initialDefense.archer_1 = 10;
  initialAttack.infantry_1 = 14;
  initialAttack.archer_1 = 10;

  const initialResearch = emptyResearchRecord();
  initialResearch.tech_infantry_1 = 1;
  initialResearch.tech_archer_1 = 1;

  return {
    version: 3,
    playerName: 'فرمانروای پارس',
    prestigeLevel: 0,

    lastActiveTimestamp: nowTs,
    lastMonotonicMs: monotonicMs,
    sessionPerfBaselineMs: typeof performance !== 'undefined' ? Math.round(performance.now()) : 0,
    timeCheatFrozen: false,
    timeCheatReason: null,

    activePlaytimeSec: 0,
    dayNightElapsedSec: 120,
    seasonIndex: 0,
    seasonRemainingSec: SEASON_DURATION_SEC,

    mainQuestIndex: 0,
    commanderXpBooks: 2,
    commanderLevels: {},
    warEquipmentLevel: 0,

    era: 1,
    governance: 'just',
    governanceLockedForEra: null,
    pendingCoronationEra: null,

    tutorialStepIndex: 0,
    tutorialCompleted: false,
    tutorialFlags: {
      upgradedCitadel: false,
      upgradedFoodSlot: false,
      startedResearch: false,
      trainedTroop: false,
      choseGovernance: false,
      playedCampaign: false,
    },
    pendingEraOnboarding: null,

    builderCount: 1,
    buildQueues: [],

    resources: {
      food: 2100,
      wood: 1900,
      stone: 1850,
      iron: 1300,
      gold: 60,
    },
    hasRoyalSeal: false,

    buildings: {
      citadel: 1,
      court: 1,
      academy: 1,
      warehouse: 1,
      granary: 1,
      market: 1,
      infirmary: 1,
      infantry_barracks: 1,
      archery_range: 1,
      stables: 1,
      siege_workshop: 1,
      wall: 1,
      hunting_lodge: 1,
      pasture: 1,
      farm_north: 1,
      farm_south: 0,
      lumber_mill: 1,
      quarry: 1,
      iron_mine: 1,
      gold_mint: 0,
    },

    unlockedCommanderIds: [],
    attackCommanderId: null,
    defenseCommanderId: null,

    research: initialResearch,
    researchQueue: null,

    attackSquad: initialAttack,
    cityDefense: initialDefense,
    troopQueues: {
      infantry_barracks: [],
      archery_range: [],
      stables: [],
      siege_workshop: [],
    },

    wounded: emptyTroopRecord(),
    healQueue: [],

    completedCampaignIds: [],

    incomingRaid: null,
    // More frequent & regular online-only raids (every 4-6 minutes of active online play!)
    nextRaidCheckSec: 260,
    lastRaidReport: null,
    activeDilemmaId: 'silk_caravan',
    nextDilemmaSec: 320,

    adDayKey: getTodayDayKey(nowTs),
    adsWatchedToday: 0,
    lastLeaderboardClaimWeek: null,

    notifications: [
      {
        id: 'welcome-v3',
        text: 'درود فرمانروا! امپراتوری پارس آماده فرماندهی شماست.',
        type: 'gold',
        ts: nowTs,
      },
    ],
  };
}

// ===== ACTIVE-PLAYTIME 3-HOUR SEASONS & 11-MINUTE SMOOTHLY INTERPOLATED DAY/NIGHT =====
export function getCurrentSeason(state: GameState): SeasonId {
  return SEASON_ORDER[state.seasonIndex % SEASON_ORDER.length];
}

export interface DayNightStatus {
  phase: TimeOfDay;
  remainingSec: number;
  dayDurationSec: number;
  nightDurationSec: number;
  cyclePos: number;
  /** 0..1 progress along the daytime sky (0 = sunrise east, 0.5 = zenith noon, 1 = sunset west) */
  sunArcProgress: number;
  /** -1 (midnight) .. 0 (horizon dawn/dusk) .. +1 (high noon) */
  sunElevation: number;
  /** 0..1 warm golden-orange sunrise/sunset glow */
  twilightFactor: number;
  /** 0 (bright full day) .. 1 (deep moonlit night), smoothly interpolated across dawn/dusk */
  nightFactor: number;
}

export function getDayNightStatus(state: GameState): DayNightStatus {
  const fullYearSec = SEASON_DURATION_SEC * SEASON_ORDER.length; // 12 active hours = 43,200s
  const activeSec = Math.max(0, state.activePlaytimeSec || 0);
  const yearPhase = (activeSec % fullYearSec) / fullYearSec;

  // Smooth cosine seasonal daylight curve over the 12h active year:
  // Mid-Summer (0.375) => +1 => 480s (8m day / 3m night)
  // Mid-Autumn (0.625) =>  0 => 420s (7m day / 4m night)
  // Mid-Winter (0.875) => -1 => 360s (6m day / 5m night)
  // Mid-Spring (0.125) =>  0 => 420s (7m day / 4m night)
  const solarWave = Math.cos(2 * Math.PI * (yearPhase - 0.375));
  const dayDurationSec = Math.round(420 + 60 * solarWave); // 360s..480s
  const nightDurationSec = DAY_NIGHT_CYCLE_SEC - dayDurationSec; // 300s..180s

  const cyclePos = ((state.dayNightElapsedSec % DAY_NIGHT_CYCLE_SEC) + DAY_NIGHT_CYCLE_SEC) % DAY_NIGHT_CYCLE_SEC;
  const isDay = cyclePos < dayDurationSec;
  const remainingSec = isDay ? Math.ceil(dayDurationSec - cyclePos) : Math.ceil(DAY_NIGHT_CYCLE_SEC - cyclePos);

  const sunArcProgress = isDay ? cyclePos / Math.max(1, dayDurationSec) : (cyclePos - dayDurationSec) / Math.max(1, nightDurationSec);
  const sunElevation = isDay ? Math.sin(sunArcProgress * Math.PI) : -Math.sin(sunArcProgress * Math.PI);

  // Smooth 40-second dawn/dusk transitions so Three.js sun, shadows & city torches shift seamlessly!
  const blendWindow = 42;
  let nightFactor = isDay ? 0 : 1;
  if (isDay) {
    if (cyclePos < blendWindow) nightFactor = 0.5 * (1 - cyclePos / blendWindow);
    else if (cyclePos > dayDurationSec - blendWindow) nightFactor = 0.5 * (1 - (dayDurationSec - cyclePos) / blendWindow);
  } else {
    const intoNight = cyclePos - dayDurationSec;
    if (intoNight < blendWindow) nightFactor = 0.5 + 0.5 * (intoNight / blendWindow);
    else if (intoNight > nightDurationSec - blendWindow) nightFactor = 0.5 + 0.5 * ((nightDurationSec - intoNight) / blendWindow);
  }
  const twilightFactor = Math.max(0, 1 - Math.abs(nightFactor - 0.5) * 2.5);

  return {
    phase: isDay ? 'day' : 'night',
    remainingSec,
    dayDurationSec,
    nightDurationSec,
    cyclePos,
    sunArcProgress,
    sunElevation,
    twilightFactor,
    nightFactor,
  };
}

// ===== 40-CHAPTER CHAINED MAIN QUESTS (UP TO CITADEL LEVEL 40) =====
export function getActiveMainQuestProgress(state: GameState): {
  chapter: MainQuestChapter | null;
  objectives: { id: string; label: string; current: number; target: number; done: boolean }[];
  allCompleted: boolean;
  completedChapters: number;
  totalChapters: number;
} {
  const totalChapters = MAIN_QUEST_CHAPTERS.length;
  const completedChapters = Math.min(totalChapters, state.mainQuestIndex || 0);
  const chapter = MAIN_QUEST_CHAPTERS[completedChapters] || null;
  if (!chapter) {
    return { chapter: null, objectives: [], allCompleted: false, completedChapters, totalChapters };
  }

  const totalResearch = Object.values(state.research).reduce((s, v) => s + (v || 0), 0);
  const totalTroops = TROOP_IDS.reduce((s, id) => s + (state.attackSquad[id] || 0) + (state.cityDefense[id] || 0), 0);

  const objectives = chapter.objectives.map((obj) => {
    let current = 0;
    if (obj.type === 'building_level' && obj.buildingId) current = state.buildings[obj.buildingId] || 0;
    else if (obj.type === 'campaigns_cleared') current = state.completedCampaignIds.length;
    else if (obj.type === 'research_total') current = totalResearch;
    else if (obj.type === 'commanders_unlocked') current = state.unlockedCommanderIds.length;
    else if (obj.type === 'total_troops') current = totalTroops;
    return { id: obj.id, label: obj.label, current, target: obj.target, done: current >= obj.target };
  });

  return {
    chapter,
    objectives,
    allCompleted: objectives.every((o) => o.done),
    completedChapters,
    totalChapters,
  };
}

export function claimMainQuestChapter(state: GameState): {
  nextState: GameState;
  claimedChapter?: MainQuestChapter;
  error?: string;
} {
  const progress = getActiveMainQuestProgress(state);
  if (!progress.chapter) return { nextState: state, error: 'تمام ۴۰ فصل ماموریت اصلی تکمیل شده‌اند!' };
  if (!progress.allCompleted) return { nextState: state, error: 'ابتدا تمام اهداف این فصل را تکمیل کنید.' };

  const caps = getResourceStorageCaps(state);
  const rew = progress.chapter.rewards;
  const nextResources = addResourcesClamped(state.resources, rew.resources, caps);

  return {
    nextState: {
      ...state,
      resources: nextResources,
      mainQuestIndex: (state.mainQuestIndex || 0) + 1,
      commanderXpBooks: (state.commanderXpBooks || 0) + rew.commanderXpBooks,
      warEquipmentLevel: (state.warEquipmentLevel || 0) + rew.warEquipmentCrate,
    },
    claimedChapter: progress.chapter,
  };
}

export function upgradeCommanderWithBooks(
  state: GameState,
  commanderId: string
): { nextState: GameState; newLevel?: number; error?: string } {
  if (!state.unlockedCommanderIds.includes(commanderId)) {
    return { nextState: state, error: 'ابتدا این سردار را آزاد کنید.' };
  }
  const currentLv = state.commanderLevels?.[commanderId] || 1;
  if (currentLv >= 10) return { nextState: state, error: 'این سردار به حداکثر سطح تجربه (سطح ۱۰) رسیده است.' };
  const booksNeeded = currentLv * 2;
  if ((state.commanderXpBooks || 0) < booksNeeded) {
    return { nextState: state, error: `نیازمند ${booksNeeded.toLocaleString('fa-IR')} کتاب تجربه سردار است.` };
  }
  const newLevel = currentLv + 1;
  return {
    nextState: {
      ...state,
      commanderXpBooks: (state.commanderXpBooks || 0) - booksNeeded,
      commanderLevels: { ...(state.commanderLevels || {}), [commanderId]: newLevel },
    },
    newLevel,
  };
}

// ===== COMMANDERS MISSION EVALUATOR =====
export function getCommanderMissionProgress(
  state: GameState,
  cmd: CommanderDefinition
): { current: number; target: number; completed: boolean } {
  let current = 0;
  switch (cmd.mission.type) {
    case 'citadel_level':
      current = state.buildings.citadel;
      break;
    case 'wall_level':
      current = state.buildings.wall;
      break;
    case 'academy_level':
      current = state.buildings.academy;
      break;
    case 'barracks_level':
      current = state.buildings.infantry_barracks;
      break;
    case 'campaigns_cleared':
      current = state.completedCampaignIds.length;
      break;
    case 'research_count':
      current = Object.values(state.research).reduce((s, v) => s + v, 0);
      break;
    case 'total_troops':
      current = TROOP_IDS.reduce((s, id) => s + (state.attackSquad[id] || 0) + (state.cityDefense[id] || 0), 0);
      break;
  }
  return { current, target: cmd.mission.target, completed: current >= cmd.mission.target };
}

// ===== ECONOMY, STORAGE & POWER =====
export function getPrestigeMultiplier(state: GameState): number {
  return 1 + state.prestigeLevel * 0.1;
}

export function getResourceStorageCaps(state: GameState): Resources {
  const citadelLv = state.buildings.citadel;
  const warehouseLv = state.buildings.warehouse;
  const granaryLv = state.buildings.granary;
  const storageTechMult = 1 + (state.research.tech_eco_storage || 0) * 0.08;
  const sealMult = state.hasRoyalSeal ? 1 + ROYAL_SEAL_STORAGE_BONUS : 1;

  const base = 3200 + citadelLv * 1200;
  const generalCap = Math.round(
    (base + warehouseLv * 2500 * Math.pow(1.12, Math.max(0, warehouseLv - 1))) * storageTechMult * sealMult
  );
  const foodCap = Math.round(
    (base + granaryLv * 3000 * Math.pow(1.12, Math.max(0, granaryLv - 1))) * storageTechMult * sealMult
  );
  return { food: foodCap, wood: generalCap, stone: generalCap, iron: generalCap, gold: 999_999 };
}

export function getLootProtectionPercent(state: GameState): { resourcesPct: number; foodPct: number } {
  return {
    resourcesPct: Math.min(80, state.buildings.warehouse),
    foodPct: Math.min(80, state.buildings.granary),
  };
}

export function getArmyFoodSupplyCap(state: GameState): number {
  let cap = 75;
  for (const id of FOOD_SLOT_IDS) {
    const lv = state.buildings[id] || 0;
    const perLv = BUILDINGS[id].foodSupplyPerLevel || 40;
    if (lv > 0) cap += Math.round(lv * perLv * Math.pow(1.06, lv - 1));
  }
  return cap;
}

export function getUsedArmyFoodSupply(state: GameState): number {
  let total = 0;
  for (const id of TROOP_IDS) {
    total += ((state.attackSquad[id] || 0) + (state.cityDefense[id] || 0)) * TROOPS[id].foodSupply;
  }
  for (const queue of Object.values(state.troopQueues)) {
    for (const item of queue) total += item.quantity * TROOPS[item.troopId].foodSupply;
  }
  return total;
}

export function getInfirmaryCapacity(state: GameState): number {
  const lv = state.buildings.infirmary;
  return Math.round(90 + lv * 85 * Math.pow(1.09, Math.max(0, lv - 1)));
}

export function getTotalWoundedCount(state: GameState): number {
  return TROOP_IDS.reduce((sum, id) => sum + (state.wounded[id] || 0), 0);
}

export function getHourlyProduction(state: GameState): Resources {
  const season = SEASONS[getCurrentSeason(state)];
  const dnMod = DAY_NIGHT_MODIFIERS[getDayNightStatus(state).phase];
  const gov = GOVERNANCE_STYLES[state.governance];
  const prestigeMult = getPrestigeMultiplier(state);
  const courtBonus = 1 + state.buildings.court * 0.015;

  // 4 Separate Resource Economy Researches
  const foodTech = 1 + (state.research.tech_eco_food || 0) * 0.06;
  const stoneTech = 1 + (state.research.tech_eco_stone || 0) * 0.06;
  const ironTech = 1 + (state.research.tech_eco_iron || 0) * 0.06;
  const woodTech = 1 + (state.research.tech_eco_wood || 0) * 0.06;

  const prod: Resources = { food: 0, wood: 0, stone: 0, iron: 0, gold: 0 };

  for (const b of Object.values(BUILDINGS)) {
    const lv = state.buildings[b.id] || 0;
    if (!b.produces || !b.baseProductionPerHour || lv <= 0) continue;

    let amount = b.baseProductionPerHour * lv * Math.pow(1.13, Math.max(0, lv - 1));
    if (b.produces === 'food') {
      amount *= season.modifiers.foodProdMult * dnMod.farmAndMineProdMult * foodTech * gov.resourceProdMult * courtBonus * prestigeMult;
    } else if (b.produces === 'gold') {
      amount = b.baseProductionPerHour * lv * Math.pow(1.06, Math.max(0, lv - 1)) * prestigeMult;
    } else {
      const specificTech = b.produces === 'stone' ? stoneTech : b.produces === 'iron' ? ironTech : woodTech;
      amount *= season.modifiers.miningAndBuildSpeedMult * dnMod.miningAndBuildSpeedMult * dnMod.farmAndMineProdMult * specificTech * gov.resourceProdMult * courtBonus * prestigeMult;
    }
    prod[b.produces] += amount;
  }

  const armySupply = getUsedArmyFoodSupply(state);
  prod.food = Math.max(25, prod.food - armySupply * 0.65 * season.modifiers.troopFoodUpkeepMult);

  return {
    food: Math.round(prod.food),
    wood: Math.round(prod.wood),
    stone: Math.round(prod.stone),
    iron: Math.round(prod.iron),
    gold: Number(prod.gold.toFixed(1)),
  };
}

export function canAfford(resources: Resources, cost: Partial<Resources>): boolean {
  return (
    resources.food >= (cost.food || 0) &&
    resources.wood >= (cost.wood || 0) &&
    resources.stone >= (cost.stone || 0) &&
    resources.iron >= (cost.iron || 0) &&
    resources.gold >= (cost.gold || 0)
  );
}

export function subtractResources(resources: Resources, cost: Partial<Resources>): Resources {
  return {
    food: Math.max(0, resources.food - (cost.food || 0)),
    wood: Math.max(0, resources.wood - (cost.wood || 0)),
    stone: Math.max(0, resources.stone - (cost.stone || 0)),
    iron: Math.max(0, resources.iron - (cost.iron || 0)),
    gold: Math.max(0, Number((resources.gold - (cost.gold || 0)).toFixed(2))),
  };
}

export function addResourcesClamped(
  resources: Resources,
  delta: Partial<Resources>,
  caps: Resources
): Resources {
  return {
    food: Math.min(caps.food, Math.max(0, resources.food + (delta.food || 0))),
    wood: Math.min(caps.wood, Math.max(0, resources.wood + (delta.wood || 0))),
    stone: Math.min(caps.stone, Math.max(0, resources.stone + (delta.stone || 0))),
    iron: Math.min(caps.iron, Math.max(0, resources.iron + (delta.iron || 0))),
    gold: Math.min(caps.gold, Math.max(0, Number((resources.gold + (delta.gold || 0)).toFixed(2)))),
  };
}

export function calculatePlayerPower(state: GameState): number {
  const buildingPower = Object.values(state.buildings).reduce((sum, lv) => sum + lv * 45, 0);
  const researchPower = Object.values(state.research).reduce((sum, lv) => sum + lv * 65, 0);
  const atkStats = computeSquadStats(state, state.attackSquad, false);
  const defStats = computeSquadStats(state, state.cityDefense, true);
  const commanderPower = state.unlockedCommanderIds.length * 180;
  const prestigePower = state.prestigeLevel * 12000;
  return Math.round(buildingPower + researchPower + atkStats.attack + defStats.defense * 0.7 + commanderPower + prestigePower);
}

export function getNationalLeaderboard(state: GameState): {
  entries: LeaderboardEntry[];
  playerRank: number;
  playerPower: number;
  eligibleWeeklyGold: number;
} {
  const playerPower = calculatePlayerPower(state);
  const combined: LeaderboardEntry[] = [
    ...NATIONAL_LEADERBOARD_BASE.map((e) => ({ ...e, isPlayer: false })),
    {
      rank: 0, name: `${state.playerName} (شما)`, era: state.era,
      citadelLevel: state.buildings.citadel, prestige: state.prestigeLevel, power: playerPower, isPlayer: true,
    },
  ];
  combined.sort((a, b) => b.power - a.power);
  const ranked = combined.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  const playerEntry = ranked.find((e) => e.isPlayer)!;
  const prizeTier = WEEKLY_LEADERBOARD_PRIZES.find(
    (p) => playerEntry.rank >= p.minRank && playerEntry.rank <= p.maxRank
  );
  return {
    entries: ranked.slice(0, 50),
    playerRank: playerEntry.rank,
    playerPower,
    eligibleWeeklyGold: prizeTier ? prizeTier.gold : 0,
  };
}

// ===== SEQUENTIAL QUEUE PROCESSOR =====
function advanceSequentialQueue(
  queue: SequentialQueueItem[],
  elapsedSec: number,
  onUnitComplete: (troopId: TroopId, completedCount: number) => void
): SequentialQueueItem[] {
  if (queue.length === 0 || elapsedSec <= 0) return queue;
  let remainingTime = elapsedSec;
  const nextQueue: SequentialQueueItem[] = [];

  for (let i = 0; i < queue.length; i++) {
    const item = { ...queue[i] };
    if (remainingTime <= 0) {
      nextQueue.push(item);
      continue;
    }
    let completedHere = 0;
    if (remainingTime >= item.currentUnitRemainingSec) {
      remainingTime -= item.currentUnitRemainingSec;
      completedHere += 1;
      item.quantity -= 1;

      if (item.quantity > 0 && remainingTime > 0) {
        const extraUnits = Math.min(item.quantity, Math.floor(remainingTime / item.unitTimeSec));
        if (extraUnits > 0) {
          completedHere += extraUnits;
          item.quantity -= extraUnits;
          remainingTime -= extraUnits * item.unitTimeSec;
        }
      }
      if (item.quantity > 0) {
        item.currentUnitRemainingSec = Math.max(0.1, item.unitTimeSec - remainingTime);
        remainingTime = 0;
        nextQueue.push(item);
      }
    } else {
      item.currentUnitRemainingSec -= remainingTime;
      remainingTime = 0;
      nextQueue.push(item);
    }
    if (completedHere > 0) onUnitComplete(item.troopId, completedHere);
  }
  return nextQueue;
}

// ===== ANTI-TIME-CHEAT & OFFLINE ADVANCE =====
export function validateTimeAndAdvanceOffline(
  state: GameState,
  currentWallMs: number,
  currentMonotonicMs: number
): { nextState: GameState; offlineSecondsApplied: number } {
  const wallDeltaMs = currentWallMs - state.lastActiveTimestamp;
  const monoDeltaMs = currentMonotonicMs - state.lastMonotonicMs;

  if (wallDeltaMs < -15_000) {
    return {
      nextState: {
        ...state,
        timeCheatFrozen: true,
        timeCheatReason: 'ساعت دستگاه به عقب برگردانده شده است! تایمرها متوقف شدند. ساعت را روی حالت خودکار بگذارید.',
      },
      offlineSecondsApplied: 0,
    };
  }
  if (
    state.lastMonotonicMs > 0 &&
    monoDeltaMs >= 0 &&
    monoDeltaMs < 60_000 &&
    wallDeltaMs > 180_000 &&
    wallDeltaMs - monoDeltaMs > 180_000
  ) {
    return {
      nextState: {
        ...state,
        timeCheatFrozen: true,
        timeCheatReason: 'جهش مشکوک ساعت نسبت به ساعت سخت‌افزاری (elapsedRealtime) شناسایی شد! تایمرها قفل شدند.',
      },
      offlineSecondsApplied: 0,
    };
  }
  if (state.timeCheatFrozen) return { nextState: state, offlineSecondsApplied: 0 };

  const safeSeconds = Math.min(7 * 24 * 3600, Math.max(0, Math.floor(wallDeltaMs / 1000)));
  // Online-only raiders: isOfflineSim = true skips raid timer completely
  const updated = tickGameState(state, safeSeconds, currentWallMs, currentMonotonicMs, true);
  return { nextState: updated, offlineSecondsApplied: safeSeconds };
}

export function resyncClockAfterWarning(state: GameState, nowTs: number, monotonicMs: number): GameState {
  return { ...state, timeCheatFrozen: false, timeCheatReason: null, lastActiveTimestamp: nowTs, lastMonotonicMs: monotonicMs };
}

// ===== MAIN ENGINE TICK =====
export function tickGameState(
  prevState: GameState,
  deltaSec: number,
  nowTs: number,
  monotonicMs: number,
  isOfflineSim = false
): GameState {
  if (prevState.timeCheatFrozen || deltaSec <= 0) return prevState;

  const caps = getResourceStorageCaps(prevState);
  const hourly = getHourlyProduction(prevState);
  const dtHours = deltaSec / 3600;

  let resources = addResourcesClamped(
    prevState.resources,
    {
      food: hourly.food * dtHours,
      wood: hourly.wood * dtHours,
      stone: hourly.stone * dtHours,
      iron: hourly.iron * dtHours,
      gold: hourly.gold * dtHours,
    },
    caps
  );

  // 3-Hour Active-Playtime Seasons & 11-Minute Active-Playtime Day/Night Cycle:
  // Pauses completely while game is closed (isOfflineSim = true)!
  const activePlaytimeSec = isOfflineSim ? (prevState.activePlaytimeSec || 0) : (prevState.activePlaytimeSec || 0) + deltaSec;
  const dayNightElapsedSec = isOfflineSim
    ? prevState.dayNightElapsedSec
    : (prevState.dayNightElapsedSec + deltaSec) % DAY_NIGHT_CYCLE_SEC;
  const seasonDurSec = SEASON_DURATION_SEC || SEASON_DURATION_MS / 1000;
  const seasonIndex = Math.floor(activePlaytimeSec / seasonDurSec) % SEASON_ORDER.length;
  const seasonRemainingSec = Math.max(1, seasonDurSec - (activePlaytimeSec % seasonDurSec));

  const notifications = [...prevState.notifications];
  const pushNotif = (text: string, type: 'info' | 'success' | 'danger' | 'gold') => {
    notifications.unshift({ id: `${nowTs}-${Math.random().toString(36).slice(2, 7)}`, text, type, ts: nowTs });
    if (notifications.length > 25) notifications.pop();
  };

  // Multi-Builder Construction Queues
  let buildings = { ...prevState.buildings };
  let era = prevState.era;
  let pendingCoronationEra = prevState.pendingCoronationEra;
  let pendingEraOnboarding = prevState.pendingEraOnboarding;
  let governanceLockedForEra = prevState.governanceLockedForEra;
  const nextBuildQueues: ActiveBuildOrder[] = [];

  for (const order of prevState.buildQueues) {
    const rem = order.remainingSec - deltaSec;
    if (rem <= 0) {
      buildings[order.buildingId] = order.targetLevel;
      pushNotif(`${BUILDINGS[order.buildingId].name} به سطح ${order.targetLevel.toLocaleString('fa-IR')} رسید!`, 'success');
      if (order.buildingId === 'citadel') {
        const nextEra = getEraForCitadelLevel(order.targetLevel);
        if (nextEra > era) {
          era = nextEra;
          pendingCoronationEra = nextEra;
          if (nextEra === 2 || nextEra === 3 || nextEra === 4) pendingEraOnboarding = nextEra;
          governanceLockedForEra = null;
          pushNotif('ورود به عصر جدید! معماری تمام شهر متحول شد.', 'gold');
        }
      }
    } else {
      nextBuildQueues.push({ ...order, remainingSec: rem });
    }
  }

  let research = { ...prevState.research };
  let researchQueue = prevState.researchQueue ? { ...prevState.researchQueue } : null;
  if (researchQueue) {
    researchQueue.remainingSec -= deltaSec;
    if (researchQueue.remainingSec <= 0) {
      research[researchQueue.researchId] = researchQueue.targetLevel;
      pushNotif(`پژوهش «${RESEARCHES[researchQueue.researchId].name}» تکمیل شد.`, 'success');
      researchQueue = null;
    }
  }

  const cityDefense = { ...prevState.cityDefense };
  const attackSquad = { ...prevState.attackSquad };
  const troopQueues = {
    infantry_barracks: advanceSequentialQueue(prevState.troopQueues.infantry_barracks, deltaSec, (id, c) => {
      cityDefense[id] = (cityDefense[id] || 0) + c;
    }),
    archery_range: advanceSequentialQueue(prevState.troopQueues.archery_range, deltaSec, (id, c) => {
      cityDefense[id] = (cityDefense[id] || 0) + c;
    }),
    stables: advanceSequentialQueue(prevState.troopQueues.stables, deltaSec, (id, c) => {
      cityDefense[id] = (cityDefense[id] || 0) + c;
    }),
    siege_workshop: advanceSequentialQueue(prevState.troopQueues.siege_workshop, deltaSec, (id, c) => {
      cityDefense[id] = (cityDefense[id] || 0) + c;
    }),
  };

  const healQueue = advanceSequentialQueue(prevState.healQueue, deltaSec, (id, c) => {
    cityDefense[id] = (cityDefense[id] || 0) + c;
  });

  let activeDilemmaId = prevState.activeDilemmaId;
  let nextDilemmaSec = prevState.nextDilemmaSec - deltaSec;
  if (!activeDilemmaId && nextDilemmaSec <= 0) {
    const pick = ECONOMIC_DILEMMAS[Math.floor(Math.random() * ECONOMIC_DILEMMAS.length)];
    activeDilemmaId = pick.id;
    nextDilemmaSec = 360;
    pushNotif(`رویداد دیوان‌خانه: «${pick.title}»`, 'gold');
  }

  // ONLINE-ONLY MORE FREQUENT & HIGH-LOOT RAIDERS (NEVER OFFLINE!)
  let incomingRaid = prevState.incomingRaid ? { ...prevState.incomingRaid } : null;
  let nextRaidCheckSec = prevState.nextRaidCheckSec;
  let lastRaidReport = prevState.lastRaidReport;
  const wounded = { ...prevState.wounded };

  if (!isOfflineSim) {
    if (incomingRaid) {
      incomingRaid.remainingSec -= deltaSec;
      if (incomingRaid.remainingSec <= 0) {
        const tempState: GameState = {
          ...prevState, dayNightElapsedSec, resources, buildings, research, cityDefense, attackSquad, wounded, era, seasonIndex,
        };
        const outcome = resolveEnemyRaid(tempState, incomingRaid, nowTs);
        resources = outcome.nextResources;
        buildings = outcome.nextBuildings;
        Object.assign(cityDefense, outcome.nextCityDefense);
        Object.assign(wounded, outcome.nextWounded);
        lastRaidReport = outcome.report;
        incomingRaid = null;
        // Regular online intervals: 4 to 6 minutes (240–360s)
        nextRaidCheckSec = 240 + Math.floor(Math.random() * 120);
        pushNotif(
          outcome.report.victory
            ? `پیروزی برابر ${outcome.report.raiderName}! غنیمت فراوان منابع و طلا به خزانه رسید.`
            : `شکست برابر ${outcome.report.raiderName}! بخشی از منابع غارت و یک بنا تخریب شد.`,
          outcome.report.victory ? 'success' : 'danger'
        );
      }
    } else if (prevState.tutorialStepIndex >= 2) {
      nextRaidCheckSec -= deltaSec;
      if (nextRaidCheckSec <= 0) {
        const snapshot: GameState = { ...prevState, buildings, cityDefense, attackSquad, era, research };
        incomingRaid = generateBalancedOnlineRaid(snapshot, nowTs);
        nextRaidCheckSec = 300;
        pushNotif(`هشدار غارتگران: سپاه ${incomingRaid.raiderName} نزدیک می‌شود! پیروزی غنیمت کلانی دارد.`, 'danger');
      }
    }
  }

  const todayKey = getTodayDayKey(nowTs);
  const adsWatchedToday = todayKey === prevState.adDayKey ? prevState.adsWatchedToday : 0;

  return {
    ...prevState,
    lastActiveTimestamp: nowTs,
    lastMonotonicMs: monotonicMs,
    activePlaytimeSec,
    dayNightElapsedSec,
    seasonIndex,
    seasonRemainingSec,
    era,
    governanceLockedForEra,
    pendingCoronationEra,
    pendingEraOnboarding,
    resources,
    buildings,
    buildQueues: nextBuildQueues,
    research,
    researchQueue,
    attackSquad,
    cityDefense,
    troopQueues,
    wounded,
    healQueue,
    incomingRaid,
    nextRaidCheckSec,
    lastRaidReport,
    activeDilemmaId,
    nextDilemmaSec,
    adDayKey: todayKey,
    adsWatchedToday,
    notifications,
  };
}

// ===== ACTIONS =====
export function unlockSecondBuilder(state: GameState): { nextState: GameState; error?: string } {
  if (state.builderCount >= 2) return { nextState: state, error: 'کارگر دوم قبلاً آزاد شده است.' };
  if (state.resources.gold < SECOND_BUILDER_GOLD_COST) {
    return { nextState: state, error: `نیازمند ${SECOND_BUILDER_GOLD_COST.toLocaleString('fa-IR')} سکه طلا است.` };
  }
  return {
    nextState: { ...state, builderCount: 2, resources: subtractResources(state.resources, { gold: SECOND_BUILDER_GOLD_COST }) },
  };
}

export function startBuildingUpgrade(state: GameState, buildingId: BuildingId): { nextState: GameState; error?: string } {
  if (state.timeCheatFrozen) return { nextState: state, error: 'تایمرها متوقف‌اند.' };
  if (state.buildQueues.length >= state.builderCount) {
    return {
      nextState: state,
      error: state.builderCount === 1 ? 'کارگر ساختمانی مشغول است! کارگر دوم را با طلا آزاد کنید.' : 'هر دو کارگر مشغول کارند.',
    };
  }
  if (state.buildQueues.some((q) => q.buildingId === buildingId)) {
    return { nextState: state, error: 'این بنا هم‌اکنون در حال ارتقاست.' };
  }
  const def = BUILDINGS[buildingId];
  const currentLv = state.buildings[buildingId] || 0;
  const targetLv = currentLv + 1;
  if (targetLv > def.maxLevel) return { nextState: state, error: 'حداکثر سطح تکمیل شده است.' };
  if (state.buildings.citadel < def.unlockCitadelLevel) {
    return { nextState: state, error: `نیازمند ارگ مرکزی سطح ${def.unlockCitadelLevel.toLocaleString('fa-IR')} است.` };
  }
  if (buildingId !== 'citadel' && targetLv > state.buildings.citadel) {
    return { nextState: state, error: 'سطح بنا نمی‌تواند از سطح ارگ مرکزی بیشتر باشد.' };
  }
  if (buildingId === 'citadel') {
    const reqs = getCitadelPrerequisites(targetLv);
    for (const r of reqs) {
      if ((state.buildings[r.buildingId] || 0) < r.level) {
        return {
          nextState: state,
          error: `پیش‌نیاز ارگ سطح ${targetLv.toLocaleString('fa-IR')}: ${BUILDINGS[r.buildingId].name} سطح ${r.level.toLocaleString('fa-IR')}`,
        };
      }
    }
  }

  const season = SEASONS[getCurrentSeason(state)];
  const cost = getBuildingUpgradeCost(buildingId, targetLv, season.modifiers.buildCostMult);
  if (!canAfford(state.resources, cost)) return { nextState: state, error: 'منابع کافی در انبار ندارید.' };

  const dn = DAY_NIGHT_MODIFIERS[getDayNightStatus(state).phase];
  const speedMult = (1 + state.buildings.citadel * 0.02) * season.modifiers.miningAndBuildSpeedMult * dn.miningAndBuildSpeedMult;
  const totalSec = getBuildingUpgradeTimeSec(buildingId, targetLv, speedMult);

  const tutorialFlags = { ...state.tutorialFlags };
  if (buildingId === 'citadel') tutorialFlags.upgradedCitadel = true;
  if (FOOD_SLOT_IDS.includes(buildingId)) tutorialFlags.upgradedFoodSlot = true;

  return {
    nextState: {
      ...state,
      resources: subtractResources(state.resources, cost),
      buildQueues: [...state.buildQueues, { buildingId, targetLevel: targetLv, remainingSec: totalSec, totalSec }],
      tutorialFlags,
    },
  };
}

export function unlockCommander(state: GameState, commanderId: string): { nextState: GameState; error?: string } {
  const cmd = COMMANDERS_BY_ID[commanderId];
  if (!cmd) return { nextState: state, error: 'سردار یافت نشد.' };
  if (state.unlockedCommanderIds.includes(commanderId)) return { nextState: state, error: 'این سردار قبلاً آزاد شده است.' };
  if (state.era < cmd.era) return { nextState: state, error: `این سردار در عصر ${cmd.era.toLocaleString('fa-IR')} باز می‌شود.` };
  const prog = getCommanderMissionProgress(state, cmd);
  if (!prog.completed) return { nextState: state, error: `ماموریت پیش‌نیاز کامل نشده: ${cmd.mission.label}` };
  if (!canAfford(state.resources, cmd.unlockCost)) return { nextState: state, error: 'منابع یا طلای کافی برای استخدام این سردار ندارید.' };

  return {
    nextState: {
      ...state,
      resources: subtractResources(state.resources, cmd.unlockCost),
      unlockedCommanderIds: [...state.unlockedCommanderIds, commanderId],
    },
  };
}

export function appointCommander(
  state: GameState,
  slot: 'attack' | 'defense',
  commanderId: string | null
): { nextState: GameState; error?: string } {
  if (commanderId && !state.unlockedCommanderIds.includes(commanderId)) {
    return { nextState: state, error: 'ابتدا باید قفل این سردار را باز کنید.' };
  }
  let attackCommanderId = state.attackCommanderId;
  let defenseCommanderId = state.defenseCommanderId;
  if (slot === 'attack') {
    attackCommanderId = commanderId;
    if (commanderId && defenseCommanderId === commanderId) defenseCommanderId = null;
  } else {
    defenseCommanderId = commanderId;
    if (commanderId && attackCommanderId === commanderId) attackCommanderId = null;
  }
  return { nextState: { ...state, attackCommanderId, defenseCommanderId } };
}

export function isCurrentTutorialStepReady(state: GameState): boolean {
  if (state.tutorialCompleted) return false;
  const step = TUTORIAL_STEPS[state.tutorialStepIndex];
  if (!step) return false;
  switch (step.checkType) {
    case 'acknowledge':
      return true;
    case 'upgrade_citadel':
      return state.tutorialFlags.upgradedCitadel || state.buildings.citadel >= 2;
    case 'upgrade_food_slot':
      return state.tutorialFlags.upgradedFoodSlot || FOOD_SLOT_IDS.some((id) => state.buildings[id] >= 2);
    case 'start_research':
      return state.tutorialFlags.startedResearch || Boolean(state.researchQueue);
    case 'train_troop':
      return state.tutorialFlags.trainedTroop || Object.values(state.troopQueues).some((q) => q.length > 0);
    case 'choose_governance':
      return state.tutorialFlags.choseGovernance || state.governanceLockedForEra !== null;
    case 'play_campaign':
      return state.tutorialFlags.playedCampaign || state.completedCampaignIds.length > 0;
  }
}

export function claimTutorialStep(state: GameState): { nextState: GameState; reward?: Partial<Resources> } {
  if (state.tutorialCompleted) return { nextState: state };
  const step = TUTORIAL_STEPS[state.tutorialStepIndex];
  if (!step || !isCurrentTutorialStepReady(state)) return { nextState: state };
  const caps = getResourceStorageCaps(state);
  const nextIndex = state.tutorialStepIndex + 1;
  return {
    nextState: {
      ...state,
      resources: addResourcesClamped(state.resources, step.reward, caps),
      tutorialStepIndex: nextIndex,
      tutorialCompleted: nextIndex >= TUTORIAL_STEPS.length,
    },
    reward: step.reward,
  };
}

export function startResearch(state: GameState, researchId: ResearchId): { nextState: GameState; error?: string } {
  if (state.timeCheatFrozen) return { nextState: state, error: 'تایمرها متوقف‌اند.' };
  if (state.researchQueue) return { nextState: state, error: 'پژوهش دیگری در حال انجام است.' };
  const def = RESEARCHES[researchId];
  const currentLv = state.research[researchId] || 0;
  if (currentLv >= def.maxLevel) return { nextState: state, error: 'این پژوهش کامل شده است.' };
  if (state.era < def.era) return { nextState: state, error: `نیازمند عصر ${def.era.toLocaleString('fa-IR')} است.` };
  if (state.buildings.academy < def.requiredAcademyLevel) {
    return { nextState: state, error: `نیازمند دانش‌سرا سطح ${def.requiredAcademyLevel.toLocaleString('fa-IR')} است.` };
  }
  const targetLv = currentLv + 1;
  const cost = getResearchCost(researchId, targetLv);
  if (!canAfford(state.resources, cost)) return { nextState: state, error: 'منابع کافی برای پژوهش ندارید.' };
  const totalSec = getResearchTimeSec(researchId, targetLv, state.buildings.academy);
  return {
    nextState: {
      ...state,
      resources: subtractResources(state.resources, cost),
      researchQueue: { researchId, targetLevel: targetLv, remainingSec: totalSec, totalSec },
      tutorialFlags: { ...state.tutorialFlags, startedResearch: true },
    },
  };
}

export function queueTroopTraining(state: GameState, troopId: TroopId, quantity: number): { nextState: GameState; error?: string } {
  const qty = Math.floor(quantity);
  if (qty <= 0) return { nextState: state, error: 'تعداد معتبر وارد کنید.' };
  const troop = TROOPS[troopId];
  if (state.era < troop.era) return { nextState: state, error: `این نیرو در عصر ${troop.era.toLocaleString('fa-IR')} آزاد می‌شود.` };
  if ((state.research[troop.requiredResearch] || 0) < 1) {
    return { nextState: state, error: `پیش‌نیاز دانش‌سرا: «${RESEARCHES[troop.requiredResearch].name}»` };
  }
  const supplyCap = getArmyFoodSupplyCap(state);
  const usedSupply = getUsedArmyFoodSupply(state);
  if (usedSupply + qty * troop.foodSupply > supplyCap) {
    const maxAllowed = Math.floor(Math.max(0, supplyCap - usedSupply) / troop.foodSupply);
    return { nextState: state, error: `سقف جمعیت ارتش پر است (حداکثر قابل آموزش: ${maxAllowed.toLocaleString('fa-IR')}). مزارع بیرونی را ارتقا دهید.` };
  }
  const totalCost: Resources = {
    food: Math.round(troop.trainCost.food * qty),
    wood: Math.round(troop.trainCost.wood * qty),
    stone: Math.round(troop.trainCost.stone * qty),
    iron: Math.round(troop.trainCost.iron * qty),
    gold: Number((troop.trainCost.gold * qty).toFixed(2)),
  };
  if (!canAfford(state.resources, totalCost)) return { nextState: state, error: 'منابع کافی برای آموزش این تعداد سرباز ندارید.' };

  const barracksLv = state.buildings[troop.barracksId] || 1;
  const govSpeed = GOVERNANCE_STYLES[state.governance].trainingSpeedMult;
  const speedMult = (1 + barracksLv * 0.02) * govSpeed;
  const unitTimeSec = Math.max(1, Number((troop.trainTimeSec / speedMult).toFixed(2)));

  return {
    nextState: {
      ...state,
      resources: subtractResources(state.resources, totalCost),
      troopQueues: {
        ...state.troopQueues,
        [troop.barracksId]: [
          ...state.troopQueues[troop.barracksId],
          { id: `trp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, troopId, quantity: qty, unitTimeSec, currentUnitRemainingSec: unitTimeSec },
        ],
      },
      tutorialFlags: { ...state.tutorialFlags, trainedTroop: true },
    },
  };
}

export function setArmySquadSplit(state: GameState, troopId: TroopId, attackCount: number): GameState {
  const total = (state.attackSquad[troopId] || 0) + (state.cityDefense[troopId] || 0);
  const clampedAttack = Math.max(0, Math.min(total, Math.floor(attackCount)));
  return {
    ...state,
    attackSquad: { ...state.attackSquad, [troopId]: clampedAttack },
    cityDefense: { ...state.cityDefense, [troopId]: total - clampedAttack },
  };
}

export function queueInfirmaryHealing(state: GameState, troopId: TroopId, quantity: number): { nextState: GameState; error?: string } {
  const available = state.wounded[troopId] || 0;
  const qty = Math.min(available, Math.floor(quantity));
  if (qty <= 0) return { nextState: state, error: 'مجروحی برای درمان نیست.' };
  const troop = TROOPS[troopId];
  const healCost: Resources = {
    food: Math.max(1, Math.round((troop.trainCost.food * qty) / 3)),
    wood: Math.round((troop.trainCost.wood * qty) / 3),
    stone: Math.round((troop.trainCost.stone * qty) / 3),
    iron: Math.round((troop.trainCost.iron * qty) / 3),
    gold: 0,
  };
  if (!canAfford(state.resources, healCost)) return { nextState: state, error: 'منابع کافی برای درمان (۱/۳ هزینه) ندارید.' };

  const speedMult = 1 + state.buildings.infirmary * 0.02;
  const unitTimeSec = Math.max(1, Number((troop.trainTimeSec / 3 / speedMult).toFixed(2)));
  return {
    nextState: {
      ...state,
      resources: subtractResources(state.resources, healCost),
      wounded: { ...state.wounded, [troopId]: available - qty },
      healQueue: [
        ...state.healQueue,
        { id: `heal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, troopId, quantity: qty, unitTimeSec, currentUnitRemainingSec: unitTimeSec },
      ],
    },
  };
}

export function getMarketRates(state: GameState, resource: Exclude<ResourceKey, 'gold'>) {
  const marketDiscount = Math.min(0.25, state.buildings.market * 0.01);
  const finalBuy = Number((RESOURCE_META[resource].marketBuyGoldPer100 * (1 - marketDiscount)).toFixed(2));
  const finalSell = Number((finalBuy * (1 - MARKET_SELL_PENALTY)).toFixed(2));
  return { buyGoldPer100: finalBuy, sellGoldPer100: finalSell };
}

export function executeMarketTrade(
  state: GameState,
  resource: Exclude<ResourceKey, 'gold'>,
  mode: 'buy' | 'sell',
  amount: number
): { nextState: GameState; error?: string } {
  const qty = Math.floor(amount);
  if (qty <= 0) return { nextState: state, error: 'مقدار معتبر انتخاب کنید.' };
  const { buyGoldPer100, sellGoldPer100 } = getMarketRates(state, resource);
  const season = SEASONS[getCurrentSeason(state)];
  const caps = getResourceStorageCaps(state);

  if (mode === 'buy') {
    const goldCost = Number(((qty / 100) * buyGoldPer100).toFixed(2));
    if (state.resources.gold < goldCost) return { nextState: state, error: 'طلای کافی در خزانه ندارید.' };
    const bonusReceived = Math.round(qty * season.modifiers.marketValueMult);
    return {
      nextState: {
        ...state,
        resources: addResourcesClamped(
          { ...state.resources, gold: Number((state.resources.gold - goldCost).toFixed(2)) },
          { [resource]: bonusReceived },
          caps
        ),
      },
    };
  }
  if (state.resources[resource] < qty) return { nextState: state, error: `مقدار ${RESOURCE_META[resource].name} کافی نیست.` };
  const goldEarned = Number(((qty / 100) * sellGoldPer100 * season.modifiers.marketValueMult).toFixed(2));
  return {
    nextState: {
      ...state,
      resources: { ...state.resources, [resource]: state.resources[resource] - qty, gold: Number((state.resources.gold + goldEarned).toFixed(2)) },
    },
  };
}

export function chooseGovernanceStyle(state: GameState, style: GovernanceStyle): { nextState: GameState; error?: string } {
  if (state.governanceLockedForEra === state.era) {
    return { nextState: state, error: 'شیوه حکمرانی این عصر تثبیت شده است.' };
  }
  return {
    nextState: { ...state, governance: style, governanceLockedForEra: state.era, tutorialFlags: { ...state.tutorialFlags, choseGovernance: true } },
  };
}

export function resolveEconomicDilemma(
  state: GameState,
  dilemmaId: string,
  optionId: string
): { nextState: GameState; outcomeText: string; error?: string } {
  const dilemma = ECONOMIC_DILEMMAS.find((d) => d.id === dilemmaId);
  if (!dilemma) return { nextState: state, outcomeText: '', error: 'رویداد یافت نشد.' };
  const option = dilemma.options.find((o) => o.id === optionId);
  if (!option) return { nextState: state, outcomeText: '', error: 'گزینه نامعتبر است.' };

  const needed: Resources = {
    food: Math.max(0, -(option.resourceDelta.food || 0)),
    wood: Math.max(0, -(option.resourceDelta.wood || 0)),
    stone: Math.max(0, -(option.resourceDelta.stone || 0)),
    iron: Math.max(0, -(option.resourceDelta.iron || 0)),
    gold: Math.max(0, -(option.resourceDelta.gold || 0)),
  };
  if (!canAfford(state.resources, needed)) return { nextState: state, outcomeText: '', error: 'منابع کافی برای اجرای این تصمیم ندارید.' };

  const caps = getResourceStorageCaps(state);
  const courtScale = 1 + state.buildings.court * 0.05;
  const scaledDelta: Partial<Resources> = {};
  (Object.keys(option.resourceDelta) as ResourceKey[]).forEach((k) => {
    const val = option.resourceDelta[k] || 0;
    scaledDelta[k] = val > 0 && k !== 'gold' ? Math.round(val * courtScale) : val;
  });

  return {
    nextState: { ...state, resources: addResourcesClamped(state.resources, scaledDelta, caps), activeDilemmaId: null, nextDilemmaSec: 360 },
    outcomeText: option.outcomeText,
  };
}

// ===== COMBAT MATH (SPECIALIST COMMANDERS + 4 CLASS RESEARCHES + DAY/NIGHT + +40% RPS) =====
export function computeSquadStats(
  state: GameState,
  squad: Record<TroopId, number>,
  isCityDefense = false
) {
  const season = SEASONS[getCurrentSeason(state)];
  const dnMod = DAY_NIGHT_MODIFIERS[getDayNightStatus(state).phase];
  const gov = GOVERNANCE_STYLES[state.governance];
  const activeCmdId = isCityDefense ? state.defenseCommanderId : state.attackCommanderId;
  const activeCmd = activeCmdId ? COMMANDERS_BY_ID[activeCmdId] : undefined;
  const prestigeMult = getPrestigeMultiplier(state);

  const attackTimeMult = isCityDefense ? 1 : dnMod.armyAttackMult;
  const wallBonus = isCityDefense
    ? (1 + state.buildings.wall * 0.02) * season.modifiers.wallDefenseMult * dnMod.wallDefenseMult
    : 1;

  // 4 Separate Military Class Research Bonuses
  const infTech = 1 + (state.research.tech_mil_infantry || 0) * 0.05;
  const archTech = 1 + (state.research.tech_mil_archer || 0) * 0.05;
  const cavTech = 1 + (state.research.tech_mil_cavalry || 0) * 0.05;
  const siegeTech = 1 + (state.research.tech_mil_siege || 0) * 0.06;

  let attack = 0;
  let defense = 0;
  let siegePower = 0;
  let totalUnits = 0;
  const categoryAttack = { infantry: 0, archer: 0, cavalry: 0, siege: 0 };

  for (const id of TROOP_IDS) {
    const count = squad[id] || 0;
    if (count <= 0) continue;
    const t = TROOPS[id];
    totalUnits += count;

    // Commander ONLY buffs their ONE specialized troop class (enhanced by Commander XP Book Levels +2%/lv!)
    const cmdMatches = activeCmd && activeCmd.bonuses.targetCategory === t.category;
    const cmdExtraLvBonus = activeCmd ? Math.max(0, (state.commanderLevels?.[activeCmd.id] || 1) - 1) * 0.02 : 0;
    const cmdAtkMult = cmdMatches ? 1 + activeCmd.bonuses.attackPct / 100 + cmdExtraLvBonus : 1;
    const cmdDefMult = cmdMatches ? 1 + activeCmd.bonuses.defensePct / 100 + cmdExtraLvBonus : 1;
    const cmdSiegeMult = cmdMatches && activeCmd.bonuses.siegePct ? 1 + activeCmd.bonuses.siegePct / 100 + cmdExtraLvBonus : 1;
    const warEquipMult = 1 + Math.min(0.6, (state.warEquipmentLevel || 0) * 0.01);

    const classTechMult =
      t.category === 'infantry' ? infTech : t.category === 'archer' ? archTech : t.category === 'cavalry' ? cavTech : siegeTech;

    let unitAtk = t.attack * gov.troopCombatMult * classTechMult * cmdAtkMult * warEquipMult * attackTimeMult * prestigeMult;
    let unitDef = t.defense * gov.troopCombatMult * classTechMult * cmdDefMult * warEquipMult * prestigeMult;
    const unitSiege =
      t.siegePower *
      season.modifiers.siegePowerMult *
      (1 + state.buildings.siege_workshop * 0.02) *
      (t.category === 'siege' ? siegeTech * cmdSiegeMult : 1) *
      prestigeMult;

    if (t.category === 'infantry') unitDef *= 1 + state.buildings.infantry_barracks * 0.01;
    if (t.category === 'archer') unitAtk *= 1 + state.buildings.archery_range * 0.01;
    if (t.category === 'cavalry') unitAtk *= (1 + state.buildings.stables * 0.01) * season.modifiers.cavalryAttackMult;

    const totalUnitAtk = unitAtk * count;
    categoryAttack[t.category] += totalUnitAtk;
    attack += totalUnitAtk;
    defense += unitDef * count * wallBonus;
    siegePower += unitSiege * count;
  }

  return {
    attack: Math.round(attack),
    defense: Math.round(defense),
    siegePower: Math.round(siegePower),
    totalUnits,
    categoryAttack,
  };
}

export function resolveCampaignBattle(state: GameState, stage: CampaignStage): { nextState: GameState; report: BattleReport } {
  const dayNight = getDayNightStatus(state);
  const squadStats = computeSquadStats(state, state.attackSquad, false);

  const comp = stage.enemyComposition;
  const rpsBonusAttack =
    squadStats.categoryAttack.cavalry * (comp.archerPct / 100) * RPS_COUNTER_BONUS +
    squadStats.categoryAttack.archer * (comp.infantryPct / 100) * RPS_COUNTER_BONUS +
    squadStats.categoryAttack.infantry * (comp.cavalryPct / 100) * RPS_COUNTER_BONUS;

  const rpsCounterBonusPct = squadStats.attack > 0 ? Math.round((rpsBonusAttack / squadStats.attack) * 100) : 0;
  const effectivePlayerAttack = Math.round(squadStats.attack + rpsBonusAttack);

  const prestigeDifficulty = 1 + state.prestigeLevel * 0.25;
  const wallBreached = squadStats.siegePower >= Math.round(stage.requiredSiegePower * prestigeDifficulty);
  const enemyDefenseBuffApplied = !wallBreached;

  const enemyEffectiveDefense = Math.round(stage.enemyPower.defense * prestigeDifficulty * (enemyDefenseBuffApplied ? 1.5 : 1.0));
  const enemyAttack = Math.round(stage.enemyPower.attack * prestigeDifficulty);

  const playerScore = effectivePlayerAttack * 1.15 + squadStats.defense * 0.85;
  const enemyScore = enemyEffectiveDefense * 1.05 + enemyAttack * 0.95;
  const victory = playerScore >= enemyScore && squadStats.totalUnits > 0;

  const rawLossRatio = victory
    ? Math.min(0.65, Math.max(0.08, (enemyScore / Math.max(1, playerScore)) * 0.45))
    : Math.min(0.85, Math.max(0.42, 0.7));

  const infirmaryCap = getInfirmaryCapacity(state);
  let remainingInfirmarySlots = Math.max(0, infirmaryCap - getTotalWoundedCount(state));

  const nextAttack = { ...state.attackSquad };
  const nextWounded = { ...state.wounded };
  const troopsSent: Partial<Record<TroopId, number>> = {};
  const troopsSurvived: Partial<Record<TroopId, number>> = {};
  const troopsWounded: Partial<Record<TroopId, number>> = {};
  const troopsDead: Partial<Record<TroopId, number>> = {};

  for (const id of TROOP_IDS) {
    const sent = state.attackSquad[id] || 0;
    if (sent <= 0) continue;
    troopsSent[id] = sent;
    const casualties = Math.min(sent, Math.round(sent * rawLossRatio));
    nextAttack[id] = sent - casualties;
    troopsSurvived[id] = sent - casualties;
    const captured = Math.min(casualties, remainingInfirmarySlots);
    remainingInfirmarySlots -= captured;
    nextWounded[id] = (nextWounded[id] || 0) + captured;
    if (captured > 0) troopsWounded[id] = captured;
    const dead = casualties - captured;
    if (dead > 0) troopsDead[id] = dead;
  }

  let nextResources = state.resources;
  let completedCampaignIds = state.completedCampaignIds;
  let rewardsEarned: Resources | undefined;

  if (victory) {
    const firstClear = !state.completedCampaignIds.includes(stage.id);
    rewardsEarned = firstClear
      ? stage.rewards
      : {
          food: Math.round(stage.rewards.food * 0.45),
          wood: Math.round(stage.rewards.wood * 0.45),
          stone: Math.round(stage.rewards.stone * 0.45),
          iron: Math.round(stage.rewards.iron * 0.45),
          gold: Math.max(2, Math.round(stage.rewards.gold * 0.2)),
        };
    nextResources = addResourcesClamped(state.resources, rewardsEarned, getResourceStorageCaps(state));
    if (firstClear) completedCampaignIds = [...state.completedCampaignIds, stage.id];
  }

  const attackCmd = state.attackCommanderId ? COMMANDERS_BY_ID[state.attackCommanderId] : undefined;

  return {
    nextState: {
      ...state,
      resources: nextResources,
      attackSquad: nextAttack,
      wounded: nextWounded,
      completedCampaignIds,
      tutorialFlags: { ...state.tutorialFlags, playedCampaign: true },
    },
    report: {
      stageId: stage.id,
      battleTitle: stage.battleTitle,
      empireName: stage.empireName,
      victory,
      wallBreached,
      enemyDefenseBuffApplied,
      timeOfDay: dayNight.phase,
      rpsCounterBonusPct,
      attackCommanderName: attackCmd?.name,
      playerAttackPower: effectivePlayerAttack,
      playerDefensePower: squadStats.defense,
      playerSiegePower: squadStats.siegePower,
      requiredSiegePower: Math.round(stage.requiredSiegePower * prestigeDifficulty),
      enemyEffectiveDefense,
      enemyAttackPower: enemyAttack,
      troopsSent,
      troopsSurvived,
      troopsWounded,
      troopsDead,
      rewards: rewardsEarned,
    },
  };
}

// ===== ONLINE-ONLY FREQUENT & HIGH-LOOT RAIDERS =====
function generateBalancedOnlineRaid(state: GameState, nowTs: number): IncomingRaid {
  const raiderNamesByEra: Record<EraId, string[]> = {
    1: ['سواران غارتگر آشوری', 'راهزنان زاگرس'],
    2: ['مزدوران یونانی سواحل', 'سواران سکاهای شمال'],
    3: ['پیشقراولان لژیون روم', 'غارتگران بیابان فرات'],
    4: ['سواران هپتالی شرق', 'سپاه مرزی بیزانس'],
  };
  const pool = raiderNamesByEra[state.era];
  const raiderName = pool[Math.floor(Math.random() * pool.length)];

  const defStats = computeSquadStats(state, state.cityDefense, true);
  const atkStats = computeSquadStats(state, state.attackSquad, false);
  const wallBase = state.buildings.wall * 58 * Math.pow(1.12, Math.max(0, state.buildings.wall - 1));
  const playerRef = Math.max(
    240 * Math.pow(1.18, state.buildings.citadel - 1),
    (defStats.defense + defStats.attack * 0.65 + wallBase) * 0.85 + atkStats.attack * 0.25
  );

  const challengeFactor = (0.78 + Math.random() * 0.25) * (1 + state.prestigeLevel * 0.12);
  const targetPower = Math.round(playerRef * challengeFactor);
  const resScale = Math.pow(1.24, Math.max(0, state.buildings.citadel - 1));

  return {
    id: `raid-${nowTs}`,
    raiderName,
    attackPower: Math.round(targetPower * 0.68),
    defensePower: Math.round(targetPower * 0.62),
    remainingSec: 120, // 2-minute online warning window
    totalWarningSec: 120,
    // Generous, rewarding war loot on victorious defense!
    rewardGold: Math.round(16 + state.era * 8 + state.buildings.citadel * 1.4),
    rewardResources: {
      food: Math.round(680 * resScale),
      wood: Math.round(560 * resScale),
      stone: Math.round(560 * resScale),
      iron: Math.round(440 * resScale),
    },
  };
}

function resolveEnemyRaid(state: GameState, raid: IncomingRaid, nowTs: number) {
  const defStats = computeSquadStats(state, state.cityDefense, true);
  const wallBasePower = state.buildings.wall * 58 * Math.pow(1.12, Math.max(0, state.buildings.wall - 1));
  const totalDefPower = Math.round(defStats.defense + defStats.attack * 0.7 + wallBasePower);
  const enemyPower = Math.round(raid.attackPower + raid.defensePower * 0.5);
  const victory = totalDefPower >= enemyPower;

  const lossRatio = victory
    ? Math.min(0.28, Math.max(0.04, (enemyPower / Math.max(1, totalDefPower)) * 0.22))
    : Math.min(0.75, Math.max(0.35, 0.58));

  const infirmaryCap = getInfirmaryCapacity(state);
  let remainingSlots = Math.max(0, infirmaryCap - getTotalWoundedCount(state));
  const nextCityDefense = { ...state.cityDefense };
  const nextWounded = { ...state.wounded };
  let totalLost = 0;
  let totalSaved = 0;

  for (const id of TROOP_IDS) {
    const count = state.cityDefense[id] || 0;
    if (count <= 0) continue;
    const lost = Math.min(count, Math.round(count * lossRatio));
    nextCityDefense[id] = count - lost;
    const saved = Math.min(lost, remainingSlots);
    remainingSlots -= saved;
    nextWounded[id] = (nextWounded[id] || 0) + saved;
    totalLost += lost;
    totalSaved += saved;
  }

  let nextResources = { ...state.resources };
  const nextBuildings = { ...state.buildings };
  let lootedResources: Partial<Resources> | undefined;
  let deLeveledBuilding: { buildingId: BuildingId; newLevel: number } | undefined;
  let rewardsEarned: Partial<Resources> | undefined;

  if (victory) {
    rewardsEarned = { ...raid.rewardResources, gold: raid.rewardGold };
    nextResources = addResourcesClamped(nextResources, rewardsEarned, getResourceStorageCaps(state));
  } else {
    const protection = getLootProtectionPercent(state);
    lootedResources = {
      food: Math.round(nextResources.food * 0.25 * (1 - protection.foodPct / 100)),
      wood: Math.round(nextResources.wood * 0.25 * (1 - protection.resourcesPct / 100)),
      stone: Math.round(nextResources.stone * 0.25 * (1 - protection.resourcesPct / 100)),
      iron: Math.round(nextResources.iron * 0.25 * (1 - protection.resourcesPct / 100)),
    };
    nextResources = subtractResources(nextResources, lootedResources);

    const candidates = (Object.keys(nextBuildings) as BuildingId[]).filter((bId) => bId !== 'citadel' && nextBuildings[bId] > 1);
    if (candidates.length > 0) {
      const victim = candidates[Math.floor(Math.random() * candidates.length)];
      nextBuildings[victim] = Math.max(1, nextBuildings[victim] - 1);
      deLeveledBuilding = { buildingId: victim, newLevel: nextBuildings[victim] };
    }
  }

  return {
    nextResources,
    nextBuildings,
    nextCityDefense,
    nextWounded,
    report: {
      id: raid.id,
      raiderName: raid.raiderName,
      victory,
      timestamp: nowTs,
      defensePowerUsed: totalDefPower,
      enemyPower,
      troopsLost: totalLost,
      troopsSavedToInfirmary: totalSaved,
      lootedResources,
      deLeveledBuilding,
      rewardsEarned,
    } as RaidReport,
  };
}

export function triggerImmediateRaidStrike(state: GameState, nowTs: number): GameState {
  if (!state.incomingRaid) return state;
  return tickGameState(
    { ...state, incomingRaid: { ...state.incomingRaid, remainingSec: 1 } },
    1,
    nowTs,
    state.lastMonotonicMs + 1000,
    false
  );
}

export function performPrestige(state: GameState): { nextState: GameState; error?: string } {
  if (state.buildings.citadel < MAX_CITADEL_LEVEL) {
    return { nextState: state, error: 'تاج‌گذاری مجدد پس از رسیدن ارگ به سطح ۴۰ باز می‌شود.' };
  }
  const fresh = createInitialGameState(Date.now(), state.lastMonotonicMs);
  return {
    nextState: {
      ...fresh,
      playerName: state.playerName,
      prestigeLevel: state.prestigeLevel + 1,
      builderCount: state.builderCount,
      hasRoyalSeal: state.hasRoyalSeal,
      unlockedCommanderIds: state.unlockedCommanderIds,
      tutorialCompleted: true,
      tutorialStepIndex: TUTORIAL_STEPS.length,
      resources: { ...fresh.resources, gold: state.resources.gold + 100 },
    },
  };
}

export function claimWeeklyLeaderboardReward(state: GameState): { nextState: GameState; goldEarned: number; error?: string } {
  const wk = getWeekKey(Date.now());
  if (state.lastLeaderboardClaimWeek === wk) return { nextState: state, goldEarned: 0, error: 'پاداش این هفته قبلاً دریافت شده است.' };
  const { eligibleWeeklyGold, playerRank } = getNationalLeaderboard(state);
  if (eligibleWeeklyGold <= 0) {
    return { nextState: state, goldEarned: 0, error: `رتبه فعلی شما ${playerRank.toLocaleString('fa-IR')} است. وارد ۵۰ نفر برتر شوید!` };
  }
  return {
    nextState: {
      ...state,
      lastLeaderboardClaimWeek: wk,
      resources: { ...state.resources, gold: Number((state.resources.gold + eligibleWeeklyGold).toFixed(2)) },
    },
    goldEarned: eligibleWeeklyGold,
  };
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadGameState(nowTs = Date.now(), monotonicMs = 0): GameState {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createInitialGameState(nowTs, monotonicMs);
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = createInitialGameState(nowTs, monotonicMs);
    const mergedBuildings = { ...base.buildings };
    if (parsed.buildings) {
      (Object.keys(base.buildings) as BuildingId[]).forEach((k) => {
        if (typeof parsed.buildings?.[k] === 'number') mergedBuildings[k] = parsed.buildings[k];
      });
    }
    const mergedResearch = { ...base.research };
    if (parsed.research) {
      (Object.keys(base.research) as ResearchId[]).forEach((k) => {
        if (typeof parsed.research?.[k] === 'number') mergedResearch[k] = parsed.research[k];
      });
    }
    const activePlaytimeSec = typeof parsed.activePlaytimeSec === 'number' && parsed.activePlaytimeSec >= 0 ? parsed.activePlaytimeSec : 0;
    const rawDayNight = typeof parsed.dayNightElapsedSec === 'number' ? parsed.dayNightElapsedSec : base.dayNightElapsedSec;
    const normalizedDayNight = ((rawDayNight % DAY_NIGHT_CYCLE_SEC) + DAY_NIGHT_CYCLE_SEC) % DAY_NIGHT_CYCLE_SEC;
    const normalizedSeasonIndex = Math.floor(activePlaytimeSec / SEASON_DURATION_SEC) % SEASON_ORDER.length;
    const normalizedSeasonRemaining = Math.max(1, SEASON_DURATION_SEC - (activePlaytimeSec % SEASON_DURATION_SEC));

    return {
      ...base,
      ...parsed,
      resources: { ...base.resources, ...(parsed.resources || {}) },
      buildings: mergedBuildings,
      research: mergedResearch,
      attackSquad: { ...base.attackSquad, ...(parsed.attackSquad || {}) },
      cityDefense: { ...base.cityDefense, ...(parsed.cityDefense || {}) },
      wounded: { ...base.wounded, ...(parsed.wounded || {}) },
      tutorialFlags: { ...base.tutorialFlags, ...(parsed.tutorialFlags || {}) },
      buildQueues: Array.isArray(parsed.buildQueues)
        ? parsed.buildQueues.filter((q) => q.buildingId in base.buildings)
        : [],
      troopQueues: { ...base.troopQueues, ...(parsed.troopQueues || {}) },
      activePlaytimeSec,
      dayNightElapsedSec: normalizedDayNight,
      seasonIndex: normalizedSeasonIndex,
      seasonRemainingSec: normalizedSeasonRemaining,
      mainQuestIndex: typeof parsed.mainQuestIndex === 'number' ? parsed.mainQuestIndex : 0,
      commanderXpBooks: typeof parsed.commanderXpBooks === 'number' ? parsed.commanderXpBooks : base.commanderXpBooks,
      commanderLevels: parsed.commanderLevels || {},
      warEquipmentLevel: typeof parsed.warEquipmentLevel === 'number' ? parsed.warEquipmentLevel : 0,
    };
  } catch {
    return createInitialGameState(nowTs, monotonicMs);
  }
}

export function toPersianDigits(str: string | number): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(str).replace(/\d/g, (d) => persianDigits[Number(d)]);
}

export function formatPersianNumber(n: number): string {
  const rounded = Math.floor(n);
  if (rounded >= 1_000_000) return toPersianDigits(`${(rounded / 1_000_000).toFixed(1).replace('.0', '')}M`);
  if (rounded >= 100_000) return `${Math.floor(rounded / 1000).toLocaleString('fa-IR')}K`;
  return rounded.toLocaleString('fa-IR');
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (v: number) => v.toString().padStart(2, '0');
  return toPersianDigits(h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`);
}
