import {
  BuildingId,
  BUILDINGS,
  CAMPAIGNS,
  CampaignStage,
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
  MARKET_SELL_PENALTY,
  MAX_CITADEL_LEVEL,
  RESEARCHES,
  ResearchId,
  RESOURCE_META,
  ResourceKey,
  Resources,
  SEASON_DURATION_MS,
  SEASON_ORDER,
  SeasonId,
  SEASONS,
  TROOP_IDS,
  TroopId,
  TROOPS,
} from '../data/gameConfig';

export const SAVE_STORAGE_KEY = 'shahanshah_persian_empire_save_v1';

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
  quantity: number; // Unlimited queue count (e.g., 5,000+)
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
  enemyDefenseBuffApplied: boolean; // True (+50%) when Attack Squad Siege Power < Wall Requirement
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

export interface GameState {
  version: number;
  // Anti-time-cheat tracking
  lastActiveTimestamp: number;
  lastMonotonicMs: number;
  sessionPerfBaselineMs: number;
  timeCheatFrozen: boolean;
  timeCheatReason: string | null;

  // Seasons (72h cycle)
  seasonIndex: number;
  seasonRemainingSec: number;

  // Governance & Era
  era: EraId;
  governance: GovernanceStyle;
  governanceLockedForEra: EraId | null;
  pendingCoronationEra: EraId | null;

  // Resources
  resources: Resources;

  // Fixed 21 Building Slots (13 inner + 8 outer)
  buildings: Record<BuildingId, number>;
  buildQueue: ActiveBuildOrder | null;

  // Academy Research
  research: Record<ResearchId, number>;
  researchQueue: ActiveResearchOrder | null;

  // Armory Weapons Inventory & Unlimited Sequential Queue
  weapons: Record<TroopId, number>;
  weaponQueue: SequentialQueueItem[];

  // Army & Tactical Split (Attack Squad vs City Defense)
  attackSquad: Record<TroopId, number>;
  cityDefense: Record<TroopId, number>;
  troopQueues: Record<'infantry_barracks' | 'archery_range' | 'stables' | 'siege_workshop', SequentialQueueItem[]>;

  // Infirmary (Wounded + Healing Queue at 1/3 cost & time)
  wounded: Record<TroopId, number>;
  healQueue: SequentialQueueItem[];

  // Campaigns
  completedCampaignIds: string[];

  // High-Risk Random Events
  incomingRaid: IncomingRaid | null;
  nextRaidCheckSec: number;
  lastRaidReport: RaidReport | null;
  activeDilemmaId: string | null;
  nextDilemmaSec: number;

  // Monetization / Daily Ads tracking
  adDayKey: string;
  adsWatchedToday: number;

  // Activity Log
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

export function createInitialGameState(nowTs = Date.now(), monotonicMs = 0): GameState {
  const initialAttack = emptyTroopRecord();
  const initialDefense = emptyTroopRecord();
  initialDefense.infantry_1 = 12;
  initialDefense.archer_1 = 6;
  initialAttack.infantry_1 = 10;
  initialAttack.archer_1 = 6;

  const initialWeapons = emptyTroopRecord();
  initialWeapons.infantry_1 = 10;
  initialWeapons.archer_1 = 8;

  const initialResearch = emptyResearchRecord();
  initialResearch.tech_infantry_1 = 1;
  initialResearch.tech_archer_1 = 1;

  return {
    version: 1,
    lastActiveTimestamp: nowTs,
    lastMonotonicMs: monotonicMs,
    sessionPerfBaselineMs: typeof performance !== 'undefined' ? Math.round(performance.now()) : 0,
    timeCheatFrozen: false,
    timeCheatReason: null,

    seasonIndex: 0,
    seasonRemainingSec: SEASON_DURATION_MS / 1000,

    era: 1,
    governance: 'just',
    governanceLockedForEra: null, // Player can choose freely in Era 1
    pendingCoronationEra: null,

    resources: {
      food: 1650,
      wood: 1500,
      stone: 1450,
      iron: 950,
      gold: 45, // Scarce starting Gold
    },

    buildings: {
      citadel: 1,
      warehouse: 1,
      granary: 1,
      academy: 1,
      armory: 1,
      market: 1,
      court: 1,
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
    buildQueue: null,

    research: initialResearch,
    researchQueue: null,

    weapons: initialWeapons,
    weaponQueue: [],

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
    nextRaidCheckSec: 210, // First raid warning after ~3.5 minutes of active play
    lastRaidReport: null,
    activeDilemmaId: 'silk_caravan',
    nextDilemmaSec: 300,

    adDayKey: getTodayDayKey(nowTs),
    adsWatchedToday: 0,

    notifications: [
      {
        id: 'welcome',
        text: 'درود بر شاهنشاه! ارگ مادی بنیان نهاده شد. سبک حکومت را در دیوان‌خانه برگزینید.',
        type: 'gold',
        ts: nowTs,
      },
    ],
  };
}

// ===== DERIVED STATS & ECONOMY FORMULAS =====
export function getCurrentSeason(state: GameState): SeasonId {
  return SEASON_ORDER[state.seasonIndex % SEASON_ORDER.length];
}

export function getResourceStorageCaps(state: GameState): Resources {
  const citadelLv = state.buildings.citadel;
  const warehouseLv = state.buildings.warehouse;
  const granaryLv = state.buildings.granary;

  const base = 3000 + citadelLv * 1200;
  const generalCap = Math.round(base + warehouseLv * 2500 * Math.pow(1.12, Math.max(0, warehouseLv - 1)));
  const foodCap = Math.round(base + granaryLv * 3000 * Math.pow(1.12, Math.max(0, granaryLv - 1)));

  return {
    food: foodCap,
    wood: generalCap,
    stone: generalCap,
    iron: generalCap,
    gold: 999_999,
  };
}

export function getLootProtectionPercent(state: GameState): { resourcesPct: number; foodPct: number } {
  return {
    resourcesPct: Math.min(80, state.buildings.warehouse * 1), // +1%/lv
    foodPct: Math.min(80, state.buildings.granary * 1), // +1%/lv
  };
}

export function getArmyFoodSupplyCap(state: GameState): number {
  let cap = 60; // Base Citadel supply
  for (const id of FOOD_SLOT_IDS) {
    const lv = state.buildings[id] || 0;
    const perLv = BUILDINGS[id].foodSupplyPerLevel || 40;
    if (lv > 0) {
      cap += Math.round(lv * perLv * Math.pow(1.06, lv - 1));
    }
  }
  return cap;
}

export function getUsedArmyFoodSupply(state: GameState): number {
  let total = 0;
  for (const id of TROOP_IDS) {
    const count = (state.attackSquad[id] || 0) + (state.cityDefense[id] || 0);
    total += count * TROOPS[id].foodSupply;
  }
  // Include troops currently queued in barracks so player cannot bypass supply cap
  for (const queue of Object.values(state.troopQueues)) {
    for (const item of queue) {
      total += item.quantity * TROOPS[item.troopId].foodSupply;
    }
  }
  return total;
}

export function getInfirmaryCapacity(state: GameState): number {
  const lv = state.buildings.infirmary;
  const medBonus = 1 + (state.research.tech_medicine || 0) * 0.06;
  return Math.round((80 + lv * 80 * Math.pow(1.09, Math.max(0, lv - 1))) * medBonus);
}

export function getTotalWoundedCount(state: GameState): number {
  return TROOP_IDS.reduce((sum, id) => sum + (state.wounded[id] || 0), 0);
}

export function getHourlyProduction(state: GameState): Resources {
  const season = SEASONS[getCurrentSeason(state)];
  const gov = GOVERNANCE_STYLES[state.governance];
  const courtBonus = 1 + state.buildings.court * 0.015;
  const agriBonus = 1 + (state.research.tech_agriculture || 0) * 0.05;
  const masonryBonus = 1 + (state.research.tech_masonry || 0) * 0.05;

  const prod: Resources = { food: 0, wood: 0, stone: 0, iron: 0, gold: 0 };

  for (const b of Object.values(BUILDINGS)) {
    const lv = state.buildings[b.id] || 0;
    if (!b.produces || !b.baseProductionPerHour || lv <= 0) continue;

    let amount = b.baseProductionPerHour * lv * Math.pow(1.13, Math.max(0, lv - 1));
    if (b.produces === 'food') {
      amount *= season.modifiers.foodProdMult * agriBonus * gov.resourceProdMult * courtBonus;
    } else if (b.produces === 'gold') {
      amount = b.baseProductionPerHour * lv * Math.pow(1.06, Math.max(0, lv - 1));
    } else {
      amount *= season.modifiers.miningAndBuildSpeedMult * masonryBonus * gov.resourceProdMult * courtBonus;
    }
    prod[b.produces] += amount;
  }

  // Army food upkeep (higher in Summer by +15%)
  const armySupply = getUsedArmyFoodSupply(state);
  const upkeepPerHour = armySupply * 0.65 * season.modifiers.troopFoodUpkeepMult;
  prod.food = Math.max(20, prod.food - upkeepPerHour);

  return {
    food: Math.round(prod.food),
    wood: Math.round(prod.wood),
    stone: Math.round(prod.stone),
    iron: Math.round(prod.iron),
    gold: Number(prod.gold.toFixed(1)),
  };
}

export function canAfford(resources: Resources, cost: Resources): boolean {
  return (
    resources.food >= cost.food &&
    resources.wood >= cost.wood &&
    resources.stone >= cost.stone &&
    resources.iron >= cost.iron &&
    resources.gold >= cost.gold
  );
}

export function subtractResources(resources: Resources, cost: Resources): Resources {
  return {
    food: Math.max(0, resources.food - cost.food),
    wood: Math.max(0, resources.wood - cost.wood),
    stone: Math.max(0, resources.stone - cost.stone),
    iron: Math.max(0, resources.iron - cost.iron),
    gold: Math.max(0, Number((resources.gold - cost.gold).toFixed(2))),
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

// ===== SEQUENTIAL QUEUE PROCESSOR (UNLIMITED QUEUES) =====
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

    if (completedHere > 0) {
      onUnitComplete(item.troopId, completedHere);
    }
  }

  return nextQueue;
}

// ===== ANTI-TIME-CHEAT VALIDATION & OFFLINE SIMULATION =====
export function validateTimeAndAdvanceOffline(
  state: GameState,
  currentWallMs: number,
  currentMonotonicMs: number
): { nextState: GameState; offlineSecondsApplied: number } {
  const wallDeltaMs = currentWallMs - state.lastActiveTimestamp;
  const monoDeltaMs = currentMonotonicMs - state.lastMonotonicMs;

  // Check 1: Backward system clock jump (> 15 seconds backward)
  if (wallDeltaMs < -15_000) {
    return {
      nextState: {
        ...state,
        timeCheatFrozen: true,
        timeCheatReason:
          'ساعت دستگاه به عقب برگردانده شده است! تمامی تایمرها برای جلوگیری از تقلب متوقف شدند. ساعت دستگاه را به حالت خودکار بازگردانید.',
      },
      offlineSecondsApplied: 0,
    };
  }

  // Check 2: Monotonic drift anomaly (wall clock jumped forward far faster than monotonic uptime by > 3 minutes while session active)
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
        timeCheatReason:
          'جهش مشکوک ساعت سیستم نسبت به ساعت مداوم سخت‌افزار شناسایی شد! تایمرها موقتاً قفل شدند.',
      },
      offlineSecondsApplied: 0,
    };
  }

  if (state.timeCheatFrozen) {
    return { nextState: state, offlineSecondsApplied: 0 };
  }

  // Clamp offline progression to 7 days max for sanity
  const safeSeconds = Math.min(7 * 24 * 3600, Math.max(0, Math.floor(wallDeltaMs / 1000)));
  const updated = tickGameState(state, safeSeconds, currentWallMs, currentMonotonicMs);
  return { nextState: updated, offlineSecondsApplied: safeSeconds };
}

export function resyncClockAfterWarning(
  state: GameState,
  nowTs: number,
  monotonicMs: number
): GameState {
  return {
    ...state,
    timeCheatFrozen: false,
    timeCheatReason: null,
    lastActiveTimestamp: nowTs,
    lastMonotonicMs: monotonicMs,
  };
}

// ===== MAIN GAME ENGINE TICK =====
export function tickGameState(
  prevState: GameState,
  deltaSec: number,
  nowTs: number,
  monotonicMs: number
): GameState {
  if (prevState.timeCheatFrozen || deltaSec <= 0) {
    return prevState;
  }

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

  // Season 72h auto-rotation
  let seasonIndex = prevState.seasonIndex;
  let seasonRemainingSec = prevState.seasonRemainingSec - deltaSec;
  const seasonDurSec = SEASON_DURATION_MS / 1000;
  while (seasonRemainingSec <= 0) {
    seasonIndex = (seasonIndex + 1) % SEASON_ORDER.length;
    seasonRemainingSec += seasonDurSec;
  }

  // Notifications collector
  const notifications = [...prevState.notifications];
  const pushNotif = (text: string, type: 'info' | 'success' | 'danger' | 'gold') => {
    notifications.unshift({
      id: `${nowTs}-${Math.random().toString(36).slice(2, 7)}`,
      text,
      type,
      ts: nowTs,
    });
    if (notifications.length > 25) notifications.pop();
  };

  // Building queue progress
  let buildings = { ...prevState.buildings };
  let buildQueue = prevState.buildQueue ? { ...prevState.buildQueue } : null;
  let era = prevState.era;
  let pendingCoronationEra = prevState.pendingCoronationEra;
  let governanceLockedForEra = prevState.governanceLockedForEra;

  if (buildQueue) {
    buildQueue.remainingSec -= deltaSec;
    if (buildQueue.remainingSec <= 0) {
      const finishedId = buildQueue.buildingId;
      const newLv = buildQueue.targetLevel;
      buildings[finishedId] = newLv;
      pushNotif(`${BUILDINGS[finishedId].name} به سطح ${newLv} ارتقا یافت!`, 'success');

      if (finishedId === 'citadel') {
        const nextEra = getEraForCitadelLevel(newLv);
        if (nextEra > era) {
          era = nextEra;
          pendingCoronationEra = nextEra;
          governanceLockedForEra = null; // Allow player to select governance for the new Era
          pushNotif(`ورود به عصر جدید! شاهنشاه جدید تاج‌گذاری کرد.`, 'gold');
        }
      }
      buildQueue = null;
    }
  }

  // Research queue progress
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

  // Armory unlimited sequential weapon queue
  const weapons = { ...prevState.weapons };
  const weaponQueue = advanceSequentialQueue(prevState.weaponQueue, deltaSec, (troopId, count) => {
    weapons[troopId] = (weapons[troopId] || 0) + count;
  });

  // Barracks 4 unlimited sequential troop queues (newly trained troops join City Defense by default)
  const cityDefense = { ...prevState.cityDefense };
  const attackSquad = { ...prevState.attackSquad };
  const troopQueues = {
    infantry_barracks: advanceSequentialQueue(
      prevState.troopQueues.infantry_barracks,
      deltaSec,
      (troopId, count) => {
        cityDefense[troopId] = (cityDefense[troopId] || 0) + count;
      }
    ),
    archery_range: advanceSequentialQueue(
      prevState.troopQueues.archery_range,
      deltaSec,
      (troopId, count) => {
        cityDefense[troopId] = (cityDefense[troopId] || 0) + count;
      }
    ),
    stables: advanceSequentialQueue(prevState.troopQueues.stables, deltaSec, (troopId, count) => {
      cityDefense[troopId] = (cityDefense[troopId] || 0) + count;
    }),
    siege_workshop: advanceSequentialQueue(
      prevState.troopQueues.siege_workshop,
      deltaSec,
      (troopId, count) => {
        cityDefense[troopId] = (cityDefense[troopId] || 0) + count;
      }
    ),
  };

  // Infirmary healing queue
  const healQueue = advanceSequentialQueue(prevState.healQueue, deltaSec, (troopId, count) => {
    cityDefense[troopId] = (cityDefense[troopId] || 0) + count;
  });

  // Random Economic Dilemmas in Court
  let activeDilemmaId = prevState.activeDilemmaId;
  let nextDilemmaSec = prevState.nextDilemmaSec - deltaSec;
  if (!activeDilemmaId && nextDilemmaSec <= 0) {
    const pick = ECONOMIC_DILEMMAS[Math.floor(Math.random() * ECONOMIC_DILEMMAS.length)];
    activeDilemmaId = pick.id;
    nextDilemmaSec = 360;
    pushNotif(`پیک دیوان‌خانه: «${pick.title}» نیازمند فرمان شاهنشاه است.`, 'gold');
  }

  // High-Risk Timed Enemy Raids
  let incomingRaid = prevState.incomingRaid ? { ...prevState.incomingRaid } : null;
  let nextRaidCheckSec = prevState.nextRaidCheckSec - deltaSec;
  let lastRaidReport = prevState.lastRaidReport;
  const wounded = { ...prevState.wounded };

  if (incomingRaid) {
    incomingRaid.remainingSec -= deltaSec;
    if (incomingRaid.remainingSec <= 0) {
      // Resolve raid against City Defense + Wall!
      const tempState: GameState = {
        ...prevState,
        resources,
        buildings,
        research,
        cityDefense,
        attackSquad,
        wounded,
        era,
        seasonIndex,
      };
      const outcome = resolveEnemyRaid(tempState, incomingRaid, nowTs);
      resources = outcome.nextResources;
      buildings = outcome.nextBuildings;
      Object.assign(cityDefense, outcome.nextCityDefense);
      Object.assign(wounded, outcome.nextWounded);
      lastRaidReport = outcome.report;
      incomingRaid = null;
      nextRaidCheckSec = 340 + Math.floor(Math.random() * 180);
      pushNotif(
        outcome.report.victory
          ? `دفع شبیخون ${outcome.report.raiderName}! غنیمت و طلا به دست آمد.`
          : `شکست در برابر شبیخون ${outcome.report.raiderName}! بخشی از منابع غارت و یک بنا تخریب شد.`,
        outcome.report.victory ? 'success' : 'danger'
      );
    }
  } else if (nextRaidCheckSec <= 0 && buildings.citadel >= 1) {
    incomingRaid = generateIncomingRaid(buildings.citadel, era, nowTs);
    nextRaidCheckSec = 400;
    pushNotif(
      `هشدار شبیخون! سپاه ${incomingRaid.raiderName} تا ${Math.ceil(incomingRaid.remainingSec / 60)} دقیقه دیگر به قلعه حمله می‌کند!`,
      'danger'
    );
  }

  // Daily Ad counter reset check
  const todayKey = getTodayDayKey(nowTs);
  const adsWatchedToday = todayKey === prevState.adDayKey ? prevState.adsWatchedToday : 0;

  return {
    ...prevState,
    lastActiveTimestamp: nowTs,
    lastMonotonicMs: monotonicMs,
    seasonIndex,
    seasonRemainingSec,
    era,
    governanceLockedForEra,
    pendingCoronationEra,
    resources,
    buildings,
    buildQueue,
    research,
    researchQueue,
    weapons,
    weaponQueue,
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

export function startBuildingUpgrade(
  state: GameState,
  buildingId: BuildingId
): { nextState: GameState; error?: string } {
  if (state.timeCheatFrozen) return { nextState: state, error: 'تایمرها به دلیل ناهماهنگی ساعت متوقف‌اند.' };
  if (state.buildQueue) return { nextState: state, error: 'در حال حاضر ساختمانی در صف ارتقا قرار دارد.' };

  const def = BUILDINGS[buildingId];
  const currentLv = state.buildings[buildingId] || 0;
  const targetLv = currentLv + 1;

  if (targetLv > def.maxLevel) return { nextState: state, error: 'این بنا به حداکثر سطح رسیده است.' };
  if (state.buildings.citadel < def.unlockCitadelLevel) {
    return { nextState: state, error: `نیازمند ارگ مرکزی سطح ${def.unlockCitadelLevel} است.` };
  }
  if (buildingId !== 'citadel' && targetLv > state.buildings.citadel) {
    return { nextState: state, error: 'سطح بنا نمی‌تواند از سطح ارگ مرکزی فراتر رود.' };
  }

  if (buildingId === 'citadel') {
    const reqs = getCitadelPrerequisites(targetLv);
    for (const r of reqs) {
      if ((state.buildings[r.buildingId] || 0) < r.level) {
        return {
          nextState: state,
          error: `پیش‌نیاز ارگ سطح ${targetLv}: ${BUILDINGS[r.buildingId].name} سطح ${r.level}`,
        };
      }
    }
  }

  const season = SEASONS[getCurrentSeason(state)];
  const cost = getBuildingUpgradeCost(buildingId, targetLv, season.modifiers.buildCostMult);
  if (!canAfford(state.resources, cost)) {
    return { nextState: state, error: 'منابع کافی برای شروع ارتقا در انبار موجود نیست.' };
  }

  const speedMult = (1 + state.buildings.citadel * 0.02) * season.modifiers.miningAndBuildSpeedMult;
  const totalSec = getBuildingUpgradeTimeSec(buildingId, targetLv, speedMult);

  return {
    nextState: {
      ...state,
      resources: subtractResources(state.resources, cost),
      buildQueue: {
        buildingId,
        targetLevel: targetLv,
        remainingSec: totalSec,
        totalSec,
      },
    },
  };
}

export function startResearch(
  state: GameState,
  researchId: ResearchId
): { nextState: GameState; error?: string } {
  if (state.timeCheatFrozen) return { nextState: state, error: 'تایمرها متوقف‌اند.' };
  if (state.researchQueue) return { nextState: state, error: 'پژوهش دیگری در دانش‌سرا در حال انجام است.' };

  const def = RESEARCHES[researchId];
  const currentLv = state.research[researchId] || 0;
  if (currentLv >= def.maxLevel) return { nextState: state, error: 'این پژوهش به حداکثر سطح رسیده است.' };
  if (state.era < def.era) return { nextState: state, error: `نیازمند ورود به عصر ${def.era} است.` };
  if (state.buildings.academy < def.requiredAcademyLevel) {
    return { nextState: state, error: `نیازمند دانش‌سرا سطح ${def.requiredAcademyLevel} است.` };
  }

  const targetLv = currentLv + 1;
  const cost = getResearchCost(researchId, targetLv);
  if (!canAfford(state.resources, cost)) {
    return { nextState: state, error: 'منابع کافی برای این پژوهش موجود نیست.' };
  }

  const totalSec = getResearchTimeSec(researchId, targetLv, state.buildings.academy);
  return {
    nextState: {
      ...state,
      resources: subtractResources(state.resources, cost),
      researchQueue: {
        researchId,
        targetLevel: targetLv,
        remainingSec: totalSec,
        totalSec,
      },
    },
  };
}

export function queueWeaponCraft(
  state: GameState,
  troopId: TroopId,
  quantity: number
): { nextState: GameState; error?: string } {
  const qty = Math.floor(quantity);
  if (qty <= 0) return { nextState: state, error: 'تعداد معتبر وارد کنید.' };
  const troop = TROOPS[troopId];
  if ((state.research[troop.requiredResearch] || 0) < 1) {
    return { nextState: state, error: `ابتدا پژوهش «${RESEARCHES[troop.requiredResearch].name}» را در دانش‌سرا تکمیل کنید.` };
  }

  const totalCost: Resources = {
    food: troop.weaponCost.food * qty,
    wood: troop.weaponCost.wood * qty,
    stone: troop.weaponCost.stone * qty,
    iron: troop.weaponCost.iron * qty,
    gold: troop.weaponCost.gold * qty,
  };
  if (!canAfford(state.resources, totalCost)) {
    return { nextState: state, error: 'منابع کافی برای ساخت این تعداد سلاح موجود نیست.' };
  }

  // Armory passive: +3% craft speed/lv
  const speedMult = 1 + state.buildings.armory * 0.03;
  const unitTimeSec = Math.max(1, Number((troop.weaponCraftTimeSec / speedMult).toFixed(2)));

  return {
    nextState: {
      ...state,
      resources: subtractResources(state.resources, totalCost),
      weaponQueue: [
        ...state.weaponQueue,
        {
          id: `wpn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          troopId,
          quantity: qty,
          unitTimeSec,
          currentUnitRemainingSec: unitTimeSec,
        },
      ],
    },
  };
}

export function queueTroopTraining(
  state: GameState,
  troopId: TroopId,
  quantity: number
): { nextState: GameState; error?: string } {
  const qty = Math.floor(quantity);
  if (qty <= 0) return { nextState: state, error: 'تعداد معتبر وارد کنید.' };

  const troop = TROOPS[troopId];
  if (state.era < troop.era) {
    return { nextState: state, error: `این نیرو در عصر ${troop.era} آزاد می‌شود.` };
  }
  if ((state.research[troop.requiredResearch] || 0) < 1) {
    return { nextState: state, error: `پیش‌نیاز دانش‌سرا: «${RESEARCHES[troop.requiredResearch].name}»` };
  }
  if ((state.weapons[troopId] || 0) < qty) {
    return {
      nextState: state,
      error: `سلاح «${troop.weaponName}» کافی نیست (موجود: ${state.weapons[troopId] || 0}). ابتدا در اسلحه‌سازی تولید کنید.`,
    };
  }

  // Strict Army Food Supply Cap check
  const supplyCap = getArmyFoodSupplyCap(state);
  const usedSupply = getUsedArmyFoodSupply(state);
  const neededSupply = qty * troop.foodSupply;
  if (usedSupply + neededSupply > supplyCap) {
    const maxAllowed = Math.floor(Math.max(0, supplyCap - usedSupply) / troop.foodSupply);
    return {
      nextState: state,
      error: `ظرفیت جیره ارتش پر است! حداکثر ${maxAllowed} واحد قابل آموزش است. مزارع، دامداری یا شکارگاه بیرونی را ارتقا دهید.`,
    };
  }

  const totalCost: Resources = {
    food: troop.trainCost.food * qty,
    wood: troop.trainCost.wood * qty,
    stone: troop.trainCost.stone * qty,
    iron: troop.trainCost.iron * qty,
    gold: troop.trainCost.gold * qty,
  };
  if (!canAfford(state.resources, totalCost)) {
    return { nextState: state, error: 'منابع کافی برای آموزش این تعداد نیرو موجود نیست.' };
  }

  const barracksLv = state.buildings[troop.barracksId] || 1;
  const govSpeed = GOVERNANCE_STYLES[state.governance].trainingSpeedMult;
  const speedMult = (1 + barracksLv * 0.02) * govSpeed;
  const unitTimeSec = Math.max(1, Number((troop.trainTimeSec / speedMult).toFixed(2)));

  const nextWeapons = { ...state.weapons, [troopId]: state.weapons[troopId] - qty };
  const existingQueue = state.troopQueues[troop.barracksId];

  return {
    nextState: {
      ...state,
      resources: subtractResources(state.resources, totalCost),
      weapons: nextWeapons,
      troopQueues: {
        ...state.troopQueues,
        [troop.barracksId]: [
          ...existingQueue,
          {
            id: `trp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            troopId,
            quantity: qty,
            unitTimeSec,
            currentUnitRemainingSec: unitTimeSec,
          },
        ],
      },
    },
  };
}

export function setArmySquadSplit(
  state: GameState,
  troopId: TroopId,
  attackCount: number
): GameState {
  const total = (state.attackSquad[troopId] || 0) + (state.cityDefense[troopId] || 0);
  const clampedAttack = Math.max(0, Math.min(total, Math.floor(attackCount)));
  return {
    ...state,
    attackSquad: { ...state.attackSquad, [troopId]: clampedAttack },
    cityDefense: { ...state.cityDefense, [troopId]: total - clampedAttack },
  };
}

export function queueInfirmaryHealing(
  state: GameState,
  troopId: TroopId,
  quantity: number
): { nextState: GameState; error?: string } {
  const available = state.wounded[troopId] || 0;
  const qty = Math.min(available, Math.floor(quantity));
  if (qty <= 0) return { nextState: state, error: 'مجروحی برای درمان وجود ندارد.' };

  const troop = TROOPS[troopId];
  // 1/3 resource and time cost in Infirmary
  const healCost: Resources = {
    food: Math.max(1, Math.round((troop.trainCost.food * qty) / 3)),
    wood: Math.round((troop.trainCost.wood * qty) / 3),
    stone: Math.round((troop.trainCost.stone * qty) / 3),
    iron: Math.round((troop.trainCost.iron * qty) / 3),
    gold: 0,
  };
  if (!canAfford(state.resources, healCost)) {
    return { nextState: state, error: 'منابع کافی برای درمان (۱/۳ هزینه آموزش) موجود نیست.' };
  }

  const speedMult = 1 + state.buildings.infirmary * 0.02 + (state.research.tech_medicine || 0) * 0.06;
  const unitTimeSec = Math.max(1, Number((troop.trainTimeSec / 3 / speedMult).toFixed(2)));

  return {
    nextState: {
      ...state,
      resources: subtractResources(state.resources, healCost),
      wounded: { ...state.wounded, [troopId]: available - qty },
      healQueue: [
        ...state.healQueue,
        {
          id: `heal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          troopId,
          quantity: qty,
          unitTimeSec,
          currentUnitRemainingSec: unitTimeSec,
        },
      ],
    },
  };
}

// ===== MARKET TRADE (SELL RATE STRICTLY 35% LOWER THAN BUY RATE) =====
export function getMarketRates(
  state: GameState,
  resource: Exclude<ResourceKey, 'gold'>
): { buyGoldPer100: number; sellGoldPer100: number } {
  const season = SEASONS[getCurrentSeason(state)];
  const marketDiscount = Math.min(0.25, state.buildings.market * 0.01);
  const baseBuy = RESOURCE_META[resource].marketBuyGoldPer100 * (1 - marketDiscount);
  // Autumn gives +20% trade value (better sell price & slightly better deal)
  const buyGoldPer100 = Number((baseBuy / (season.modifiers.marketValueMult > 1 ? 1.08 : 1)).toFixed(2));
  const sellGoldPer100 = Number(
    (buyGoldPer100 * (1 - MARKET_SELL_PENALTY) * (season.modifiers.marketValueMult > 1 ? 1.2 : 1)).toFixed(2)
  );
  // Guarantee sell rate NEVER exceeds 65% of buy rate outside autumn bonus, and always stays strictly below buy
  const cappedSell = Math.min(Number((buyGoldPer100 * (1 - MARKET_SELL_PENALTY)).toFixed(2)), sellGoldPer100);
  // Note: To strictly honor "selling rate is always 35% lower than buying rate" AND Autumn +20% trade value:
  // In Autumn we raise both buy efficiency & sell payout proportionally while keeping sell = 0.65 * buy!
  const autumnMult = season.modifiers.marketValueMult;
  const finalBuy = Number((baseBuy).toFixed(2));
  const finalSell = Number((finalBuy * (1 - MARKET_SELL_PENALTY)).toFixed(2));
  const effectiveBuyAmountPerPack = Math.round(100 * autumnMult);
  void cappedSell;
  void effectiveBuyAmountPerPack;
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
    if (state.resources.gold < goldCost) {
      return { nextState: state, error: 'طلای کافی برای خرید این منبع در خزانه نیست.' };
    }
    const bonusReceived = Math.round(qty * season.modifiers.marketValueMult);
    const nextRes = addResourcesClamped(
      { ...state.resources, gold: Number((state.resources.gold - goldCost).toFixed(2)) },
      { [resource]: bonusReceived },
      caps
    );
    return { nextState: { ...state, resources: nextRes } };
  }

  // Sell mode
  if (state.resources[resource] < qty) {
    return { nextState: state, error: `مقدار ${RESOURCE_META[resource].name} در انبار کافی نیست.` };
  }
  const goldEarned = Number(((qty / 100) * sellGoldPer100 * season.modifiers.marketValueMult).toFixed(2));
  const nextRes: Resources = {
    ...state.resources,
    [resource]: state.resources[resource] - qty,
    gold: Number((state.resources.gold + goldEarned).toFixed(2)),
  };
  return { nextState: { ...state, resources: nextRes } };
}

// ===== GOVERNANCE & ECONOMIC DILEMMAS =====
export function chooseGovernanceStyle(
  state: GameState,
  style: GovernanceStyle
): { nextState: GameState; error?: string } {
  if (state.governanceLockedForEra === state.era) {
    return {
      nextState: state,
      error: 'سبک حکومت‌داری برای این عصر تثبیت شده است. در عصر بعدی می‌توانید دوباره انتخاب کنید.',
    };
  }
  return {
    nextState: {
      ...state,
      governance: style,
      governanceLockedForEra: state.era,
    },
  };
}

export function resolveEconomicDilemma(
  state: GameState,
  dilemmaId: string,
  optionId: string
): { nextState: GameState; outcomeText: string; error?: string } {
  const dilemma = ECONOMIC_DILEMMAS.find((d) => d.id === dilemmaId);
  if (!dilemma) return { nextState: state, outcomeText: '', error: 'فرمان یافت نشد.' };
  const option = dilemma.options.find((o) => o.id === optionId);
  if (!option) return { nextState: state, outcomeText: '', error: 'گزینه نامعتبر است.' };

  // Check negative resource costs
  const needed: Resources = {
    food: Math.max(0, -(option.resourceDelta.food || 0)),
    wood: Math.max(0, -(option.resourceDelta.wood || 0)),
    stone: Math.max(0, -(option.resourceDelta.stone || 0)),
    iron: Math.max(0, -(option.resourceDelta.iron || 0)),
    gold: Math.max(0, -(option.resourceDelta.gold || 0)),
  };
  if (!canAfford(state.resources, needed)) {
    return { nextState: state, outcomeText: '', error: 'منابع کافی برای اجرای این فرمان در انبار نیست.' };
  }

  const caps = getResourceStorageCaps(state);
  const courtScale = 1 + state.buildings.court * 0.05;
  const scaledDelta: Partial<Resources> = {};
  (Object.keys(option.resourceDelta) as ResourceKey[]).forEach((k) => {
    const val = option.resourceDelta[k] || 0;
    scaledDelta[k] = val > 0 && k !== 'gold' ? Math.round(val * courtScale) : val;
  });

  return {
    nextState: {
      ...state,
      resources: addResourcesClamped(state.resources, scaledDelta, caps),
      activeDilemmaId: null,
      nextDilemmaSec: 320,
    },
    outcomeText: option.outcomeText,
  };
}

// ===== COMBAT POWER & CAMPAIGN RESOLUTION =====
export function computeSquadStats(
  state: GameState,
  squad: Record<TroopId, number>,
  isCityDefense = false
): { attack: number; defense: number; siegePower: number; totalUnits: number } {
  const season = SEASONS[getCurrentSeason(state)];
  const gov = GOVERNANCE_STYLES[state.governance];
  const metalBonus = 1 + (state.research.tech_metallurgy || 0) * 0.04;
  const fortBonus = 1 + (state.research.tech_fortification || 0) * 0.04;
  const wallBonus = isCityDefense
    ? (1 + state.buildings.wall * 0.02) * season.modifiers.wallDefenseMult * fortBonus
    : 1;

  let attack = 0;
  let defense = 0;
  let siegePower = 0;
  let totalUnits = 0;

  for (const id of TROOP_IDS) {
    const count = squad[id] || 0;
    if (count <= 0) continue;
    const t = TROOPS[id];
    totalUnits += count;

    let unitAtk = t.attack * gov.troopCombatMult * metalBonus;
    let unitDef = t.defense * gov.troopCombatMult;
    let unitSiege = t.siegePower * season.modifiers.siegePowerMult * (1 + state.buildings.siege_workshop * 0.02);

    if (t.category === 'infantry') unitDef *= 1 + state.buildings.infantry_barracks * 0.01;
    if (t.category === 'archer') unitAtk *= 1 + state.buildings.archery_range * 0.01;
    if (t.category === 'cavalry') {
      unitAtk *= (1 + state.buildings.stables * 0.01) * season.modifiers.cavalryAttackMult;
    }

    attack += unitAtk * count;
    defense += unitDef * count * wallBonus;
    siegePower += unitSiege * count;
  }

  return {
    attack: Math.round(attack),
    defense: Math.round(defense),
    siegePower: Math.round(siegePower),
    totalUnits,
  };
}

export function resolveCampaignBattle(
  state: GameState,
  stage: CampaignStage
): { nextState: GameState; report: BattleReport } {
  const squadStats = computeSquadStats(state, state.attackSquad, false);
  const wallBreached = squadStats.siegePower >= stage.requiredSiegePower;
  const enemyDefenseBuffApplied = !wallBreached;

  // Siege Rule: if Attack Squad lacks sufficient Siege power, enemy wall holds -> +50% Enemy Defense Buff!
  const enemyEffectiveDefense = Math.round(
    stage.enemyPower.defense * (enemyDefenseBuffApplied ? 1.5 : 1.0)
  );
  const enemyAttack = stage.enemyPower.attack;

  const playerScore = squadStats.attack * 1.15 + squadStats.defense * 0.85;
  const enemyScore = enemyEffectiveDefense * 1.05 + enemyAttack * 0.95;
  const victory = playerScore >= enemyScore && squadStats.totalUnits > 0;

  // Calculate casualty ratio (bounded realistically)
  const rawLossRatio = victory
    ? Math.min(0.68, Math.max(0.08, (enemyScore / Math.max(1, playerScore)) * 0.48))
    : Math.min(0.88, Math.max(0.45, 0.72));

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
    const survived = sent - casualties;
    nextAttack[id] = survived;
    troopsSurvived[id] = survived;

    const capturedToInfirmary = Math.min(casualties, remainingInfirmarySlots);
    remainingInfirmarySlots -= capturedToInfirmary;
    nextWounded[id] = (nextWounded[id] || 0) + capturedToInfirmary;

    if (capturedToInfirmary > 0) troopsWounded[id] = capturedToInfirmary;
    const dead = casualties - capturedToInfirmary;
    if (dead > 0) troopsDead[id] = dead;
  }

  let nextResources = state.resources;
  let completedCampaignIds = state.completedCampaignIds;
  let rewardsEarned: Resources | undefined;

  if (victory) {
    const firstClear = !state.completedCampaignIds.includes(stage.id);
    // Repeat victories grant 45% loot (no repeat Gold farm exploits, or small gold)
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
    if (firstClear) {
      completedCampaignIds = [...state.completedCampaignIds, stage.id];
    }
  }

  const report: BattleReport = {
    stageId: stage.id,
    battleTitle: stage.battleTitle,
    empireName: stage.empireName,
    victory,
    wallBreached,
    enemyDefenseBuffApplied,
    playerAttackPower: squadStats.attack,
    playerDefensePower: squadStats.defense,
    playerSiegePower: squadStats.siegePower,
    requiredSiegePower: stage.requiredSiegePower,
    enemyEffectiveDefense,
    enemyAttackPower: enemyAttack,
    troopsSent,
    troopsSurvived,
    troopsWounded,
    troopsDead,
    rewards: rewardsEarned,
  };

  return {
    nextState: {
      ...state,
      resources: nextResources,
      attackSquad: nextAttack,
      wounded: nextWounded,
      completedCampaignIds,
    },
    report,
  };
}

// ===== HIGH-RISK ENEMY RAIDS =====
function generateIncomingRaid(citadelLv: number, era: EraId, nowTs: number): IncomingRaid {
  const raiderNamesByEra: Record<EraId, string[]> = {
    1: ['سواران غارتگر آشوری', 'راهزنان زاگرس'],
    2: ['مزدوران یونانی سواحل', 'سواران سکاهای شمال'],
    3: ['پیشقراولان لژیون روم', 'غارتگران بیابان فرات'],
    4: ['سواران هپتالی شرق', 'سپاه مرزی بیزانس'],
  };
  const pool = raiderNamesByEra[era];
  const raiderName = pool[Math.floor(Math.random() * pool.length)];

  const scale = Math.pow(1.22, Math.max(0, citadelLv - 1));
  const warningSec = 180; // 3 minutes warning window

  return {
    id: `raid-${nowTs}`,
    raiderName,
    attackPower: Math.round(180 * scale),
    defensePower: Math.round(160 * scale),
    remainingSec: warningSec,
    totalWarningSec: warningSec,
    rewardGold: Math.round(6 + era * 4 + citadelLv * 0.6),
    rewardResources: {
      food: Math.round(220 * scale),
      wood: Math.round(180 * scale),
      stone: Math.round(180 * scale),
      iron: Math.round(140 * scale),
    },
  };
}

function resolveEnemyRaid(
  state: GameState,
  raid: IncomingRaid,
  nowTs: number
): {
  nextResources: Resources;
  nextBuildings: Record<BuildingId, number>;
  nextCityDefense: Record<TroopId, number>;
  nextWounded: Record<TroopId, number>;
  report: RaidReport;
} {
  const defStats = computeSquadStats(state, state.cityDefense, true);
  // Wall provides base passive garrison power even if garrison is small
  const wallBasePower = state.buildings.wall * 45 * Math.pow(1.12, Math.max(0, state.buildings.wall - 1));
  const totalDefPower = Math.round(defStats.defense + defStats.attack * 0.7 + wallBasePower);
  const enemyPower = Math.round(raid.attackPower + raid.defensePower * 0.5);

  const victory = totalDefPower >= enemyPower;
  const lossRatio = victory
    ? Math.min(0.35, Math.max(0.05, (enemyPower / Math.max(1, totalDefPower)) * 0.25))
    : Math.min(0.75, Math.max(0.35, 0.6));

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
    rewardsEarned = {
      ...raid.rewardResources,
      gold: raid.rewardGold,
    };
    nextResources = addResourcesClamped(nextResources, rewardsEarned, getResourceStorageCaps(state));
  } else {
    // Loot ONLY unprotected resources beyond Warehouse & Granary loot protection %
    const protection = getLootProtectionPercent(state);
    const foodStealFactor = 0.25 * (1 - protection.foodPct / 100);
    const resStealFactor = 0.25 * (1 - protection.resourcesPct / 100);

    lootedResources = {
      food: Math.round(nextResources.food * foodStealFactor),
      wood: Math.round(nextResources.wood * resStealFactor),
      stone: Math.round(nextResources.stone * resStealFactor),
      iron: Math.round(nextResources.iron * resStealFactor),
    };
    nextResources = subtractResources(nextResources, {
      food: lootedResources.food || 0,
      wood: lootedResources.wood || 0,
      stone: lootedResources.stone || 0,
      iron: lootedResources.iron || 0,
      gold: 0,
    });

    // HIGH-RISK RULE: De-level 1 random non-Citadel building by 1 level!
    const candidates = (Object.keys(nextBuildings) as BuildingId[]).filter(
      (bId) => bId !== 'citadel' && nextBuildings[bId] > 1
    );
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
    },
  };
}

// Trigger an immediate raid resolution (if player wants to engage early or test defense)
export function triggerImmediateRaidStrike(state: GameState, nowTs: number): GameState {
  if (!state.incomingRaid) return state;
  return tickGameState(
    { ...state, incomingRaid: { ...state.incomingRaid, remainingSec: 1 } },
    1,
    nowTs,
    state.lastMonotonicMs + 1000
  );
}

// ===== LOCALSTORAGE PERSISTENCE =====
export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function loadGameState(nowTs = Date.now(), monotonicMs = 0): GameState {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createInitialGameState(nowTs, monotonicMs);
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = createInitialGameState(nowTs, monotonicMs);
    return {
      ...base,
      ...parsed,
      resources: { ...base.resources, ...(parsed.resources || {}) },
      buildings: { ...base.buildings, ...(parsed.buildings || {}) },
      research: { ...base.research, ...(parsed.research || {}) },
      weapons: { ...base.weapons, ...(parsed.weapons || {}) },
      attackSquad: { ...base.attackSquad, ...(parsed.attackSquad || {}) },
      cityDefense: { ...base.cityDefense, ...(parsed.cityDefense || {}) },
      wounded: { ...base.wounded, ...(parsed.wounded || {}) },
      troopQueues: {
        ...base.troopQueues,
        ...(parsed.troopQueues || {}),
      },
    };
  } catch {
    return createInitialGameState(nowTs, monotonicMs);
  }
}

export function getNextAvailableCampaign(state: GameState): CampaignStage | undefined {
  return CAMPAIGNS.find((c) => !state.completedCampaignIds.includes(c.id));
}

export function formatPersianNumber(n: number): string {
  const rounded = Math.floor(n);
  if (rounded >= 1_000_000) {
    return `${(rounded / 1_000_000).toFixed(1).replace('.0', '')}M`;
  }
  if (rounded >= 100_000) {
    return `${Math.floor(rounded / 1000).toLocaleString('fa-IR')}K`;
  }
  return rounded.toLocaleString('fa-IR');
}

export function toPersianDigits(str: string | number): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(str).replace(/\d/g, (d) => persianDigits[Number(d)]);
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (v: number) => v.toString().padStart(2, '0');
  const raw = h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
  return toPersianDigits(raw);
}
