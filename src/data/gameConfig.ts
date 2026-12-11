export type ResourceKey = 'food' | 'wood' | 'stone' | 'iron' | 'gold';

export type Resources = Record<ResourceKey, number>;

export type EraId = 1 | 2 | 3 | 4;

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export type GovernanceStyle = 'just' | 'strict';

export type TroopCategory = 'infantry' | 'archer' | 'cavalry' | 'siege';

export type BuildingZone = 'inner' | 'outer';

export type BuildingId =
  // 13 Inner Castle Fixed Slots
  | 'citadel'
  | 'warehouse'
  | 'granary'
  | 'academy'
  | 'armory'
  | 'market'
  | 'court'
  | 'infirmary'
  | 'infantry_barracks'
  | 'archery_range'
  | 'stables'
  | 'siege_workshop'
  | 'wall'
  // 8 Outer Castle Fixed Slots
  | 'hunting_lodge'
  | 'pasture'
  | 'farm_north'
  | 'farm_south'
  | 'lumber_mill'
  | 'quarry'
  | 'iron_mine'
  | 'gold_mint';

export type TroopId =
  | 'infantry_1' | 'infantry_2' | 'infantry_3' | 'infantry_4'
  | 'archer_1' | 'archer_2' | 'archer_3' | 'archer_4'
  | 'cavalry_1' | 'cavalry_2' | 'cavalry_3' | 'cavalry_4'
  | 'siege_1' | 'siege_2' | 'siege_3' | 'siege_4';

export type ResearchId =
  | 'tech_infantry_1' | 'tech_infantry_2' | 'tech_infantry_3' | 'tech_infantry_4'
  | 'tech_archer_1' | 'tech_archer_2' | 'tech_archer_3' | 'tech_archer_4'
  | 'tech_cavalry_1' | 'tech_cavalry_2' | 'tech_cavalry_3' | 'tech_cavalry_4'
  | 'tech_siege_1' | 'tech_siege_2' | 'tech_siege_3' | 'tech_siege_4'
  | 'tech_agriculture'
  | 'tech_masonry'
  | 'tech_metallurgy'
  | 'tech_fortification'
  | 'tech_medicine';

export interface EraDefinition {
  id: EraId;
  name: string;
  subtitle: string;
  minCitadelLevel: number;
  maxCitadelLevel: number;
  kingName: string;
  kingTitle: string;
  kingQuote: string;
  kingImage: string;
  kingAudio: string;
  citadelImage: string;
  wallImage: string;
  accentColor: string;
  environmentTint: string;
  unlockSummary: string[];
}

export interface BuildingDefinition {
  id: BuildingId;
  name: string;
  zone: BuildingZone;
  maxLevel: number;
  unlockCitadelLevel: number;
  image: string; // Dynamic for citadel & wall based on Era
  description: string;
  passiveBuffLabel: string; // Explains permanent passive per level
  baseCost: Resources;
  costMultiplier: number;
  baseTimeSec: number;
  timeMultiplier: number;
  produces?: ResourceKey;
  baseProductionPerHour?: number;
  foodSupplyPerLevel?: number;
  slotPosition: { x: number; y: number }; // % coordinates on CastleView canvas
}

export interface TroopDefinition {
  id: TroopId;
  name: string;
  category: TroopCategory;
  barracksId: 'infantry_barracks' | 'archery_range' | 'stables' | 'siege_workshop';
  era: EraId;
  requiredResearch: ResearchId;
  requiredWeaponId: TroopId;
  weaponName: string;
  weaponCost: Resources;
  weaponCraftTimeSec: number;
  trainCost: Resources;
  trainTimeSec: number;
  foodSupply: number; // 1 to 6 strict army supply cap cost
  attack: number;
  defense: number;
  siegePower: number; // Used for breaching enemy walls
  image: string;
  description: string;
}

export interface ResearchDefinition {
  id: ResearchId;
  name: string;
  category: 'units' | 'economy' | 'military';
  era: EraId;
  requiredAcademyLevel: number;
  maxLevel: number;
  baseCost: Resources;
  baseTimeSec: number;
  unlocksTroopId?: TroopId;
  effectDescription: string;
  bonusPerLevel?: number;
}

export interface SeasonDefinition {
  id: SeasonId;
  name: string;
  durationHours: number;
  badgeColor: string;
  skyOverlay: string;
  summary: string;
  modifiers: {
    foodProdMult: number;
    buildCostMult: number;
    miningAndBuildSpeedMult: number;
    troopFoodUpkeepMult: number;
    marketValueMult: number;
    siegePowerMult: number;
    wallDefenseMult: number;
    cavalryAttackMult: number;
  };
  effectsList: { label: string; positive: boolean }[];
}

export interface GovernanceDefinition {
  id: GovernanceStyle;
  name: string;
  subtitle: string;
  troopCombatMult: number;
  resourceProdMult: number;
  trainingSpeedMult: number;
  pros: string[];
  cons: string[];
}

export interface CampaignStage {
  id: string;
  order: number;
  era: EraId;
  empireName: string;
  battleTitle: string;
  commanderName: string;
  commanderTitle: string;
  historicalContext: string;
  persianLetter: string;
  enemyLetter: string;
  enemyWallLevel: number;
  requiredSiegePower: number; // Minimum siege power to breach enemy wall
  enemyPower: {
    attack: number;
    defense: number;
    totalUnits: number;
  };
  rewards: Resources;
}

export interface EconomicDilemma {
  id: string;
  title: string;
  sender: string;
  description: string;
  options: {
    id: string;
    label: string;
    outcomeText: string;
    resourceDelta: Partial<Resources>;
  }[];
}

export interface GoldPack {
  id: string;
  sku: string;
  title: string;
  goldAmount: number;
  priceToman: string;
  bonusLabel?: string;
}

export const SEASON_DURATION_MS = 72 * 60 * 60 * 1000; // 72 real hours per season
export const MAX_CITADEL_LEVEL = 40;
export const MARKET_SELL_PENALTY = 0.35; // Selling rate is strictly 35% lower than buying rate
export const MAX_REWARDED_ADS_PER_DAY = 3;
export const REWARDED_AD_GOLD_REWARD = 18;

export const RESOURCE_META: Record<
  ResourceKey,
  { name: string; color: string; bg: string; marketBuyGoldPer100: number }
> = {
  food: { name: 'غذا', color: '#4ADE80', bg: 'rgba(34, 197, 94, 0.16)', marketBuyGoldPer100: 1.4 },
  wood: { name: 'چوب', color: '#D97706', bg: 'rgba(217, 119, 6, 0.16)', marketBuyGoldPer100: 1.6 },
  stone: { name: 'سنگ', color: '#CBD5E1', bg: 'rgba(148, 163, 184, 0.16)', marketBuyGoldPer100: 2.0 },
  iron: { name: 'آهن', color: '#60A5FA', bg: 'rgba(59, 130, 246, 0.16)', marketBuyGoldPer100: 2.6 },
  gold: { name: 'طلا', color: '#F5DF98', bg: 'rgba(212, 175, 55, 0.2)', marketBuyGoldPer100: 1 },
};

export const ERAS: Record<EraId, EraDefinition> = {
  1: {
    id: 1,
    name: 'عصر آغاز تمدن (ماد)',
    subtitle: 'سطوح ۱ تا ۱۰ ارگ',
    minCitadelLevel: 1,
    maxCitadelLevel: 10,
    kingName: 'دیاکو و هووخشتره',
    kingTitle: 'بنیان‌گذار پادشاهی ماد',
    kingQuote: 'اتحاد قبایل زاگرس، نخستین سنگ بنای شاهنشاهی جاودان ایران است.',
    kingImage: './assets/kings/king_era1.png',
    kingAudio: './assets/audio/king_era_1.mp3',
    citadelImage: './assets/buildings/citadel_era1.png',
    wallImage: './assets/buildings/wall_era1.png',
    accentColor: '#D97706',
    environmentTint: 'rgba(180, 105, 45, 0.12)',
    unlockSummary: [
      'بنای ارگ خشتی ماد و دیوار اولیه',
      'باز شدن نیروهای تراز ۱ (نیزه‌دار مادی، کماندار کوهستان، سوارکار چابک، دژکوب چوبی)',
      'نبردهای تاریخی علیه امپراتوری آشور',
    ],
  },
  2: {
    id: 2,
    name: 'عصر هخامنشی',
    subtitle: 'سطوح ۱۱ تا ۲۰ ارگ',
    minCitadelLevel: 11,
    maxCitadelLevel: 20,
    kingName: 'کوروش و داریوش بزرگ',
    kingTitle: 'شاهنشاه چهار گوشه جهان',
    kingQuote: 'با دادگری، راه‌های شاهی و گارد جاویدان، از سند تا اژه را در صلح نگاه می‌داریم.',
    kingImage: './assets/kings/king_era2.png',
    kingAudio: './assets/audio/king_era_2.mp3',
    citadelImage: './assets/buildings/citadel_era2.png',
    wallImage: './assets/buildings/wall_era2.png',
    accentColor: '#D4AF37',
    environmentTint: 'rgba(212, 175, 55, 0.13)',
    unlockSummary: [
      'ارتقای معماری ارگ و دیوارها به سنگ‌تراشی تخت‌جمشید',
      'باز شدن نیروهای تراز ۲ (گارد جاویدان، کماندار پارسی، گردونه‌ران، برج محاصره)',
      'انتخاب مجدد سبک حکومت‌داری در دیوان‌خانه',
      'گشایش کارزارهای نبرد با دولت‌شهرهای یونان',
    ],
  },
  3: {
    id: 3,
    name: 'عصر اشکانی',
    subtitle: 'سطوح ۲۱ تا ۳۰ ارگ',
    minCitadelLevel: 21,
    maxCitadelLevel: 30,
    kingName: 'مهرداد و سورنا',
    kingTitle: 'شاهنشاه شکست‌ناپذیر پارت',
    kingQuote: 'تیراندازان سوارکار ما چون طوفان بیابان بر لژیون‌های آهنین فرود می‌آیند.',
    kingImage: './assets/kings/king_era3.png',
    kingAudio: './assets/audio/king_era_3.mp3',
    citadelImage: './assets/buildings/citadel_era3.png',
    wallImage: './assets/buildings/wall_era3.png',
    accentColor: '#EF4444',
    environmentTint: 'rgba(185, 28, 28, 0.11)',
    unlockSummary: [
      'تحول ارگ و باروها به دژهای ایوان‌دار اشکانی',
      'باز شدن ضرابخانه طلا (تولید اندک طلای داخلی)',
      'باز شدن نیروهای تراز ۳ (شمشیرزن، کماندار سوارکار اشکانی، منجنیق آتشین)',
      'گشایش کارزارهای حماسی علیه لژیون‌های روم',
    ],
  },
  4: {
    id: 4,
    name: 'عصر ساسانی',
    subtitle: 'سطوح ۳۱ تا ۴۰ ارگ',
    minCitadelLevel: 31,
    maxCitadelLevel: 40,
    kingName: 'شاپور و خسرو انوشیروان',
    kingTitle: 'شاهنشاه ایران و انیران',
    kingQuote: 'زیر گنبد فیروزه‌ای تیسفون، اسواران زره‌پوش و فیل‌های جنگی مرزهای ایرانشهر را جاودان می‌کنند.',
    kingImage: './assets/kings/king_era4.png',
    kingAudio: './assets/audio/king_era_4.mp3',
    citadelImage: './assets/buildings/citadel_era4.png',
    wallImage: './assets/buildings/wall_era4.png',
    accentColor: '#38BDF8',
    environmentTint: 'rgba(27, 138, 156, 0.16)',
    unlockSummary: [
      'تکامل نهایی ارگ و دیوارها به گنبدهای فیروزه‌ای و طلایی ساسانی',
      'باز شدن قدرتمندترین نیروهای تراز ۴ (اسواران زره‌پوش و فیل جنگی ساسانی)',
      'حداکثر ظرفیت ساختمان‌ها تا سطح ۴۰',
      'کارزار نهایی علیه امپراتوری بیزانس و هپتالیان',
    ],
  },
};

export function getEraForCitadelLevel(level: number): EraId {
  if (level >= 31) return 4;
  if (level >= 21) return 3;
  if (level >= 11) return 2;
  return 1;
}

/** Prerequisites required to upgrade Citadel to targetLevel (2..40) */
export function getCitadelPrerequisites(targetLevel: number): { buildingId: BuildingId; level: number }[] {
  const reqs: { buildingId: BuildingId; level: number }[] = [];
  if (targetLevel <= 1) return reqs;

  const wallReq = Math.max(1, targetLevel - 1);
  reqs.push({ buildingId: 'wall', level: wallReq });

  if (targetLevel >= 3) {
    reqs.push({ buildingId: 'warehouse', level: Math.max(1, targetLevel - 2) });
  }
  if (targetLevel >= 4) {
    reqs.push({ buildingId: 'academy', level: Math.max(1, Math.floor(targetLevel * 0.75)) });
  }
  if (targetLevel === 11 || targetLevel === 21 || targetLevel === 31) {
    reqs.push({ buildingId: 'court', level: Math.max(1, targetLevel - 3) });
    reqs.push({ buildingId: 'armory', level: Math.max(1, targetLevel - 3) });
  }
  return reqs;
}

export const BUILDINGS: Record<BuildingId, BuildingDefinition> = {
  // ===== 13 INNER CASTLE FIXED SLOTS =====
  citadel: {
    id: 'citadel',
    name: 'ارگ مرکزی',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/citadel_era1.png',
    description: 'قلب فرماندهی امپراتوری پارس. سقف سطح سایر بناها و گذار به اعصار چهارگانه را تعیین می‌کند.',
    passiveBuffLabel: '+۲٪ سرعت ساخت‌وساز و +۵۰۰ ظرفیت خزانه منابع در هر سطح',
    baseCost: { food: 180, wood: 220, stone: 240, iron: 90, gold: 0 },
    costMultiplier: 1.38,
    baseTimeSec: 25,
    timeMultiplier: 1.32,
    slotPosition: { x: 50, y: 20 },
  },
  court: {
    id: 'court',
    name: 'دیوان‌خانه',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/court.png',
    description: 'محل جلوس شاهنشاه، تعیین سبک حکومت‌داری هر عصر و پاسخ به بحران‌های اقتصادی کشور.',
    passiveBuffLabel: '+۱.۵٪ درآمد مالیاتی منابع و بهبود پاداش فرمان‌های دیوانی در هر سطح',
    baseCost: { food: 120, wood: 140, stone: 160, iron: 60, gold: 0 },
    costMultiplier: 1.34,
    baseTimeSec: 20,
    timeMultiplier: 1.28,
    slotPosition: { x: 20, y: 22 },
  },
  academy: {
    id: 'academy',
    name: 'دانش‌سرا',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/academy.png',
    description: 'مرکز پژوهش‌های نظامی، معماری و پزشکی. پیش‌نیاز باز کردن تمامی نیروهای ۱۶گانه ارتش.',
    passiveBuffLabel: '+۲٪ سرعت پژوهش فناوری‌ها در هر سطح',
    baseCost: { food: 130, wood: 150, stone: 140, iron: 80, gold: 0 },
    costMultiplier: 1.34,
    baseTimeSec: 22,
    timeMultiplier: 1.28,
    slotPosition: { x: 80, y: 22 },
  },
  warehouse: {
    id: 'warehouse',
    name: 'انبار منابع',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/warehouse.png',
    description: 'نگهداری ایمن چوب، سنگ و آهن و محافظت از آن‌ها در برابر شبیخون دشمنان.',
    passiveBuffLabel: '+۱٪ محافظت ضدغارت منابع (چوب، سنگ، آهن) و +۲۵۰۰ سقف انبار در هر سطح',
    baseCost: { food: 90, wood: 150, stone: 130, iron: 50, gold: 0 },
    costMultiplier: 1.31,
    baseTimeSec: 16,
    timeMultiplier: 1.26,
    slotPosition: { x: 18, y: 40 },
  },
  granary: {
    id: 'granary',
    name: 'انبار غله',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/granary.png',
    description: 'سیلوی گندم و آذوقه سلطنتی برای حفظ غذای ارتش در زمستان‌ها و حملات غارتگرانه.',
    passiveBuffLabel: '+۱٪ محافظت ضدغارت غذا و +۳۰۰۰ سقف انبار غذا در هر سطح',
    baseCost: { food: 100, wood: 140, stone: 120, iron: 40, gold: 0 },
    costMultiplier: 1.31,
    baseTimeSec: 16,
    timeMultiplier: 1.26,
    slotPosition: { x: 40, y: 40 },
  },
  market: {
    id: 'market',
    name: 'بازار بزرگ',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/market.png',
    description: 'مبادله منابع با طلای کمیاب شاهنشاهی. نرخ فروش همواره ۳۵٪ کمتر از نرخ خرید است.',
    passiveBuffLabel: '+۱٪ تخفیف کارمزد خرید در بازار در هر سطح (سقف ۲۵٪)',
    baseCost: { food: 100, wood: 160, stone: 110, iron: 55, gold: 0 },
    costMultiplier: 1.32,
    baseTimeSec: 18,
    timeMultiplier: 1.26,
    slotPosition: { x: 62, y: 40 },
  },
  armory: {
    id: 'armory',
    name: 'اسلحه‌سازی',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/armory.png',
    description: 'آهنگری سلطنتی برای ساخت سلاح و زره نیروهای ارتش در صف‌های تولید نامحدود.',
    passiveBuffLabel: '+۳٪ سرعت ساخت سلاح و تجهیزات در هر سطح',
    baseCost: { food: 110, wood: 130, stone: 130, iron: 120, gold: 0 },
    costMultiplier: 1.33,
    baseTimeSec: 18,
    timeMultiplier: 1.27,
    slotPosition: { x: 83, y: 40 },
  },
  infirmary: {
    id: 'infirmary',
    name: 'طبیب‌خانه',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/infirmary.png',
    description: 'نجات سربازان مجروح جنگ تا سقف ظرفیت و درمان آن‌ها با یک‌سوم هزینه و زمان آموزش.',
    passiveBuffLabel: '+۸۰ ظرفیت تخت مجروحین و +۲٪ سرعت درمان در هر سطح',
    baseCost: { food: 120, wood: 120, stone: 130, iron: 60, gold: 0 },
    costMultiplier: 1.32,
    baseTimeSec: 18,
    timeMultiplier: 1.26,
    slotPosition: { x: 50, y: 56 },
  },
  infantry_barracks: {
    id: 'infantry_barracks',
    name: 'پادگان پیاده‌نظام',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/infantry_barracks.png',
    description: 'تربیت پیاده‌نظام پارسی از نیزه‌دار مادی تا گارد جاویدان و پیاده‌نظام سنگین ساسانی.',
    passiveBuffLabel: '+۲٪ سرعت آموزش و +۱٪ دفاع پیاده‌نظام در هر سطح',
    baseCost: { food: 120, wood: 130, stone: 120, iron: 90, gold: 0 },
    costMultiplier: 1.32,
    baseTimeSec: 18,
    timeMultiplier: 1.26,
    slotPosition: { x: 18, y: 60 },
  },
  archery_range: {
    id: 'archery_range',
    name: 'تیراندازخانه',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/archery_range.png',
    description: 'میدان تیراندازی و تربیت کمانداران نخبه پارس در اعصار مختلف.',
    passiveBuffLabel: '+۲٪ سرعت آموزش و +۱٪ حمله کمانداران در هر سطح',
    baseCost: { food: 110, wood: 160, stone: 100, iron: 80, gold: 0 },
    costMultiplier: 1.32,
    baseTimeSec: 18,
    timeMultiplier: 1.26,
    slotPosition: { x: 82, y: 60 },
  },
  stables: {
    id: 'stables',
    name: 'اصطبل سواره‌نظام',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/stables.png',
    description: 'پرورش اسب‌های جنگی نیسایی و تربیت سواره‌نظام، گردونه‌ران و اسواران زره‌پوش.',
    passiveBuffLabel: '+۲٪ سرعت آموزش و +۱٪ حمله سواره‌نظام در هر سطح',
    baseCost: { food: 160, wood: 140, stone: 110, iron: 90, gold: 0 },
    costMultiplier: 1.33,
    baseTimeSec: 20,
    timeMultiplier: 1.27,
    slotPosition: { x: 24, y: 76 },
  },
  siege_workshop: {
    id: 'siege_workshop',
    name: 'کارگاه محاصره و فیل‌خانه',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/siege_workshop.png',
    description: 'ساخت دژکوب، برج محاصره، منجنیق آتشین و پرورش فیل‌های جنگی برای شکستن باروی دشمن.',
    passiveBuffLabel: '+۲٪ قدرت تخریب دیوار محاصره در هر سطح',
    baseCost: { food: 140, wood: 180, stone: 150, iron: 120, gold: 0 },
    costMultiplier: 1.34,
    baseTimeSec: 22,
    timeMultiplier: 1.28,
    slotPosition: { x: 76, y: 76 },
  },
  wall: {
    id: 'wall',
    name: 'دیوار دفاعی',
    zone: 'inner',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/wall_era1.png',
    description: 'سد استوار شهر در برابر شبیخون دشمنان. ظاهر آن با هر عصر متحول می‌شود.',
    passiveBuffLabel: '+۲٪ قدرت دفاعی پادگان شهر در هر سطح',
    baseCost: { food: 80, wood: 130, stone: 220, iron: 90, gold: 0 },
    costMultiplier: 1.35,
    baseTimeSec: 20,
    timeMultiplier: 1.28,
    slotPosition: { x: 50, y: 88 },
  },

  // ===== 8 OUTER CASTLE FIXED SLOTS =====
  // 4 Food slots (Produce Food + Strictly set Army Supply Cap)
  hunting_lodge: {
    id: 'hunting_lodge',
    name: 'شکارگاه کوهستان',
    zone: 'outer',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/hunting_lodge.png',
    description: 'تأمین گوشت و آذوقه اولیه و افزایش سقف تأمین آذوقه ارتش فعال.',
    passiveBuffLabel: '+۴۵ غذا در ساعت و +۳۵ ظرفیت تأمین ارتش در هر سطح',
    baseCost: { food: 40, wood: 90, stone: 60, iron: 20, gold: 0 },
    costMultiplier: 1.29,
    baseTimeSec: 12,
    timeMultiplier: 1.24,
    produces: 'food',
    baseProductionPerHour: 110,
    foodSupplyPerLevel: 35,
    slotPosition: { x: 24, y: 20 },
  },
  pasture: {
    id: 'pasture',
    name: 'دامداری دشت',
    zone: 'outer',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/pasture.png',
    description: 'پرورش احشام برای تغذیه سپاهیان و افزایش سقف جیره ارتش.',
    passiveBuffLabel: '+۵۵ غذا در ساعت و +۴۵ ظرفیت تأمین ارتش در هر سطح',
    baseCost: { food: 50, wood: 100, stone: 70, iron: 25, gold: 0 },
    costMultiplier: 1.29,
    baseTimeSec: 13,
    timeMultiplier: 1.24,
    produces: 'food',
    baseProductionPerHour: 125,
    foodSupplyPerLevel: 45,
    slotPosition: { x: 76, y: 20 },
  },
  farm_north: {
    id: 'farm_north',
    name: 'مزرعه گندم شمالی',
    zone: 'outer',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/farm_north.png',
    description: 'کشتزارهای آبیاری‌شده با قنات؛ ستون اصلی غذا و سقف نیروی ارتش.',
    passiveBuffLabel: '+۶۵ غذا در ساعت و +۵۵ ظرفیت تأمین ارتش در هر سطح',
    baseCost: { food: 60, wood: 110, stone: 80, iron: 30, gold: 0 },
    costMultiplier: 1.3,
    baseTimeSec: 14,
    timeMultiplier: 1.25,
    produces: 'food',
    baseProductionPerHour: 145,
    foodSupplyPerLevel: 55,
    slotPosition: { x: 24, y: 44 },
  },
  farm_south: {
    id: 'farm_south',
    name: 'باغستان و مزرعه جنوبی',
    zone: 'outer',
    maxLevel: 40,
    unlockCitadelLevel: 3,
    image: './assets/buildings/farm_south.png',
    description: 'باغ‌های پربار خرما و غلات جنوب که سقف پشتیبانی لشکرهای بزرگ را بالا می‌برد.',
    passiveBuffLabel: '+۷۵ غذا در ساعت و +۶۵ ظرفیت تأمین ارتش در هر سطح',
    baseCost: { food: 80, wood: 130, stone: 95, iron: 35, gold: 0 },
    costMultiplier: 1.3,
    baseTimeSec: 16,
    timeMultiplier: 1.25,
    produces: 'food',
    baseProductionPerHour: 165,
    foodSupplyPerLevel: 65,
    slotPosition: { x: 76, y: 44 },
  },

  // 4 Mining / Resource slots
  lumber_mill: {
    id: 'lumber_mill',
    name: 'کارگاه چوب‌بری',
    zone: 'outer',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/lumber_mill.png',
    description: 'استخراج الوار سرو و بلوط برای ساخت بناها، تیرکمان و ادوات محاصره.',
    passiveBuffLabel: '+۶۰ چوب در ساعت در هر سطح (رشد تصاعدی)',
    baseCost: { food: 70, wood: 60, stone: 80, iron: 25, gold: 0 },
    costMultiplier: 1.29,
    baseTimeSec: 13,
    timeMultiplier: 1.24,
    produces: 'wood',
    baseProductionPerHour: 130,
    slotPosition: { x: 24, y: 68 },
  },
  quarry: {
    id: 'quarry',
    name: 'معدن سنگ',
    zone: 'outer',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/quarry.png',
    description: 'تراش سنگ‌های مقاوم کوهستان برای بنای ارگ و دیوارهای دفاعی.',
    passiveBuffLabel: '+۵۵ سنگ در ساعت در هر سطح (رشد تصاعدی)',
    baseCost: { food: 75, wood: 100, stone: 60, iron: 35, gold: 0 },
    costMultiplier: 1.3,
    baseTimeSec: 14,
    timeMultiplier: 1.25,
    produces: 'stone',
    baseProductionPerHour: 120,
    slotPosition: { x: 76, y: 68 },
  },
  iron_mine: {
    id: 'iron_mine',
    name: 'معدن آهن',
    zone: 'outer',
    maxLevel: 40,
    unlockCitadelLevel: 1,
    image: './assets/buildings/iron_mine.png',
    description: 'استخراج سنگ آهن ناب برای ریخته‌گری شمشیر، زره و سرپیکان در اسلحه‌سازی.',
    passiveBuffLabel: '+۴۵ آهن در ساعت در هر سطح (رشد تصاعدی)',
    baseCost: { food: 90, wood: 110, stone: 110, iron: 45, gold: 0 },
    costMultiplier: 1.31,
    baseTimeSec: 16,
    timeMultiplier: 1.25,
    produces: 'iron',
    baseProductionPerHour: 95,
    slotPosition: { x: 24, y: 88 },
  },
  gold_mint: {
    id: 'gold_mint',
    name: 'ضرابخانه طلا',
    zone: 'outer',
    maxLevel: 40,
    unlockCitadelLevel: 11, // Scarce late-game Gold Mint unlocked from Era 2+
    image: './assets/buildings/gold_mint.png',
    description: 'ضرب سکه دریک طلای کمیاب شاهنشاهی. تنها منبع تولید داخلی طلا در مراحل پیشرفته.',
    passiveBuffLabel: '+۱.۵ طلا در ساعت در هر سطح (منبع بسیار کمیاب)',
    baseCost: { food: 650, wood: 900, stone: 1200, iron: 800, gold: 10 },
    costMultiplier: 1.42,
    baseTimeSec: 45,
    timeMultiplier: 1.32,
    produces: 'gold',
    baseProductionPerHour: 2.5,
    slotPosition: { x: 76, y: 88 },
  },
};

export const INNER_BUILDING_IDS: BuildingId[] = Object.values(BUILDINGS)
  .filter((b) => b.zone === 'inner')
  .map((b) => b.id);

export const OUTER_BUILDING_IDS: BuildingId[] = Object.values(BUILDINGS)
  .filter((b) => b.zone === 'outer')
  .map((b) => b.id);

export const FOOD_SLOT_IDS: BuildingId[] = ['hunting_lodge', 'pasture', 'farm_north', 'farm_south'];

// ===== 16 TROOPS (4 Categories x 4 Eras) =====
export const TROOPS: Record<TroopId, TroopDefinition> = {
  // INFANTRY
  infantry_1: {
    id: 'infantry_1',
    name: 'نیزه‌دار مادی',
    category: 'infantry',
    barracksId: 'infantry_barracks',
    era: 1,
    requiredResearch: 'tech_infantry_1',
    requiredWeaponId: 'infantry_1',
    weaponName: 'نیزه مفرغی و سپر ترکه',
    weaponCost: { food: 0, wood: 14, stone: 0, iron: 8, gold: 0 },
    weaponCraftTimeSec: 4,
    trainCost: { food: 22, wood: 8, stone: 0, iron: 6, gold: 0 },
    trainTimeSec: 5,
    foodSupply: 1,
    attack: 12,
    defense: 16,
    siegePower: 1,
    image: './assets/troops/infantry_1.png',
    description: 'سربازان استوار پیاده ماد؛ ارزان، پرشمار و خط مقدم دفاعی شهر.',
  },
  infantry_2: {
    id: 'infantry_2',
    name: 'گارد جاویدان',
    category: 'infantry',
    barracksId: 'infantry_barracks',
    era: 2,
    requiredResearch: 'tech_infantry_2',
    requiredWeaponId: 'infantry_2',
    weaponName: 'نیزه زرین و زره پولادی جاویدان',
    weaponCost: { food: 0, wood: 26, stone: 0, iron: 24, gold: 0 },
    weaponCraftTimeSec: 9,
    trainCost: { food: 55, wood: 16, stone: 0, iron: 22, gold: 0 },
    trainTimeSec: 11,
    foodSupply: 2,
    attack: 30,
    defense: 38,
    siegePower: 2,
    image: './assets/troops/infantry_2.png',
    description: 'سپاه نخبه ده‌هزار نفری هخامنشی با انضباط و مقاومت افسانه‌ای.',
  },
  infantry_3: {
    id: 'infantry_3',
    name: 'شمشیرزن اشکانی',
    category: 'infantry',
    barracksId: 'infantry_barracks',
    era: 3,
    requiredResearch: 'tech_infantry_3',
    requiredWeaponId: 'infantry_3',
    weaponName: 'شمشیر خمیده و زره لایه‌ای',
    weaponCost: { food: 0, wood: 35, stone: 0, iron: 52, gold: 0 },
    weaponCraftTimeSec: 15,
    trainCost: { food: 110, wood: 25, stone: 0, iron: 48, gold: 0 },
    trainTimeSec: 18,
    foodSupply: 2,
    attack: 64,
    defense: 72,
    siegePower: 3,
    image: './assets/troops/infantry_3.png',
    description: 'جنگجویان نزدیک‌رزم اشکانی برای درهم شکستن آرایش پیاده‌نظام روم.',
  },
  infantry_4: {
    id: 'infantry_4',
    name: 'پیاده‌نظام سنگین ساسانی',
    category: 'infantry',
    barracksId: 'infantry_barracks',
    era: 4,
    requiredResearch: 'tech_infantry_4',
    requiredWeaponId: 'infantry_4',
    weaponName: 'تبرزین فولادی و جوشن شاهی',
    weaponCost: { food: 0, wood: 50, stone: 0, iron: 95, gold: 0 },
    weaponCraftTimeSec: 24,
    trainCost: { food: 210, wood: 40, stone: 0, iron: 90, gold: 0 },
    trainTimeSec: 28,
    foodSupply: 3,
    attack: 125,
    defense: 150,
    siegePower: 5,
    image: './assets/troops/infantry_4.png',
    description: 'سنگین‌اسلحه‌های گارد دیلمی و ساسانی؛ نفوذناپذیر در برابر هجوم.',
  },

  // ARCHERS
  archer_1: {
    id: 'archer_1',
    name: 'کماندار کوهستان',
    category: 'archer',
    barracksId: 'archery_range',
    era: 1,
    requiredResearch: 'tech_archer_1',
    requiredWeaponId: 'archer_1',
    weaponName: 'کمان چوبی و ترکش تیر',
    weaponCost: { food: 0, wood: 18, stone: 0, iron: 6, gold: 0 },
    weaponCraftTimeSec: 4,
    trainCost: { food: 20, wood: 14, stone: 0, iron: 5, gold: 0 },
    trainTimeSec: 5,
    foodSupply: 1,
    attack: 17,
    defense: 9,
    siegePower: 1,
    image: './assets/troops/archer_1.png',
    description: 'تیراندازان تیزبین زاگرس که پیش از درگیری صف دشمن را می‌کاهند.',
  },
  archer_2: {
    id: 'archer_2',
    name: 'کماندار پارسی',
    category: 'archer',
    barracksId: 'archery_range',
    era: 2,
    requiredResearch: 'tech_archer_2',
    requiredWeaponId: 'archer_2',
    weaponName: 'کمان مرکب پارسی و پیکان مفرغی',
    weaponCost: { food: 0, wood: 36, stone: 0, iron: 18, gold: 0 },
    weaponCraftTimeSec: 9,
    trainCost: { food: 48, wood: 30, stone: 0, iron: 16, gold: 0 },
    trainTimeSec: 10,
    foodSupply: 1,
    attack: 39,
    defense: 20,
    siegePower: 2,
    image: './assets/troops/archer_2.png',
    description: 'رگبار بی‌امان تیرهای پارسی که آسمان میدان نبرد را تاریک می‌کند.',
  },
  archer_3: {
    id: 'archer_3',
    name: 'تیرانداز کمان‌دار اشکانی',
    category: 'archer',
    barracksId: 'archery_range',
    era: 3,
    requiredResearch: 'tech_archer_3',
    requiredWeaponId: 'archer_3',
    weaponName: 'کمان شاخ‌دار و تیر زره‌شکاف',
    weaponCost: { food: 0, wood: 64, stone: 0, iron: 40, gold: 0 },
    weaponCraftTimeSec: 15,
    trainCost: { food: 98, wood: 55, stone: 0, iron: 36, gold: 0 },
    trainTimeSec: 17,
    foodSupply: 2,
    attack: 82,
    defense: 42,
    siegePower: 3,
    image: './assets/troops/archer_3.png',
    description: 'تیراندازان زبده با تیرهای زره‌شکاف برای شکافتن سپرهای رومی.',
  },
  archer_4: {
    id: 'archer_4',
    name: 'کماندار نخبه ساسانی',
    category: 'archer',
    barracksId: 'archery_range',
    era: 4,
    requiredResearch: 'tech_archer_4',
    requiredWeaponId: 'archer_4',
    weaponName: 'کمان شاهی و تیرهای آتشین',
    weaponCost: { food: 0, wood: 110, stone: 0, iron: 72, gold: 0 },
    weaponCraftTimeSec: 23,
    trainCost: { food: 185, wood: 90, stone: 0, iron: 65, gold: 0 },
    trainTimeSec: 26,
    foodSupply: 2,
    attack: 168,
    defense: 84,
    siegePower: 6,
    image: './assets/troops/archer_4.png',
    description: 'نخبگان کماندار دربار ساسانی با تیرهای آتش‌زا و دقت مرگبار.',
  },

  // CAVALRY
  cavalry_1: {
    id: 'cavalry_1',
    name: 'سوارکار چابک مادی',
    category: 'cavalry',
    barracksId: 'stables',
    era: 1,
    requiredResearch: 'tech_cavalry_1',
    requiredWeaponId: 'cavalry_1',
    weaponName: 'زوبین و زین چرمی نیسایی',
    weaponCost: { food: 0, wood: 20, stone: 0, iron: 16, gold: 0 },
    weaponCraftTimeSec: 7,
    trainCost: { food: 48, wood: 14, stone: 0, iron: 14, gold: 0 },
    trainTimeSec: 8,
    foodSupply: 2,
    attack: 26,
    defense: 19,
    siegePower: 2,
    image: './assets/troops/cavalry_1.png',
    description: 'سواران پرشتاب دشت نیسا؛ مرگبار در حمله به جناحین دشمن.',
  },
  cavalry_2: {
    id: 'cavalry_2',
    name: 'گردونه‌ران هخامنشی',
    category: 'cavalry',
    barracksId: 'stables',
    era: 2,
    requiredResearch: 'tech_cavalry_2',
    requiredWeaponId: 'cavalry_2',
    weaponName: 'گردونه داس‌دار مفرغی',
    weaponCost: { food: 0, wood: 55, stone: 0, iron: 42, gold: 0 },
    weaponCraftTimeSec: 14,
    trainCost: { food: 115, wood: 45, stone: 0, iron: 36, gold: 0 },
    trainTimeSec: 16,
    foodSupply: 3,
    attack: 62,
    defense: 46,
    siegePower: 4,
    image: './assets/troops/cavalry_2.png',
    description: 'ارابه‌های جنگی داس‌دار برای درهم کوبیدن فالانکس پیاده دشمن.',
  },
  cavalry_3: {
    id: 'cavalry_3',
    name: 'کماندار سوارکار اشکانی',
    category: 'cavalry',
    barracksId: 'stables',
    era: 3,
    requiredResearch: 'tech_cavalry_3',
    requiredWeaponId: 'cavalry_3',
    weaponName: 'کمان سواره و رکاب پارتی',
    weaponCost: { food: 0, wood: 78, stone: 0, iron: 68, gold: 0 },
    weaponCraftTimeSec: 20,
    trainCost: { food: 195, wood: 65, stone: 0, iron: 62, gold: 0 },
    trainTimeSec: 24,
    foodSupply: 3,
    attack: 128,
    defense: 92,
    siegePower: 6,
    image: './assets/troops/cavalry_3.png',
    description: 'استادان تاکتیک تیراندازی پارتی؛ شکست‌دهندگان لژیون‌های کراسوس در حران.',
  },
  cavalry_4: {
    id: 'cavalry_4',
    name: 'اسواران زره‌پوش ساسانی',
    category: 'cavalry',
    barracksId: 'stables',
    era: 4,
    requiredResearch: 'tech_cavalry_4',
    requiredWeaponId: 'cavalry_4',
    weaponName: 'برگستوان فولادی و نیزه بلند اسواران',
    weaponCost: { food: 0, wood: 95, stone: 0, iron: 145, gold: 0 },
    weaponCraftTimeSec: 32,
    trainCost: { food: 340, wood: 80, stone: 0, iron: 135, gold: 0 },
    trainTimeSec: 36,
    foodSupply: 4,
    attack: 255,
    defense: 210,
    siegePower: 10,
    image: './assets/troops/cavalry_4.png',
    description: 'شوالیه‌های آهنین ایران باستان؛ اسب و سوار هر دو در فولاد و طلا غرق‌اند.',
  },

  // SIEGE & WAR ELEPHANTS
  siege_1: {
    id: 'siege_1',
    name: 'دژکوب چوبی',
    category: 'siege',
    barracksId: 'siege_workshop',
    era: 1,
    requiredResearch: 'tech_siege_1',
    requiredWeaponId: 'siege_1',
    weaponName: 'تیرک بلوط و سرِ قوچ مفرغی',
    weaponCost: { food: 0, wood: 60, stone: 20, iron: 25, gold: 0 },
    weaponCraftTimeSec: 12,
    trainCost: { food: 55, wood: 65, stone: 20, iron: 22, gold: 0 },
    trainTimeSec: 14,
    foodSupply: 3,
    attack: 24,
    defense: 28,
    siegePower: 38,
    image: './assets/troops/siege_1.png',
    description: 'نخستین ابزار شکستن دروازه و باروی خشتی دشمنان در محاصره.',
  },
  siege_2: {
    id: 'siege_2',
    name: 'برج محاصره هخامنشی',
    category: 'siege',
    barracksId: 'siege_workshop',
    era: 2,
    requiredResearch: 'tech_siege_2',
    requiredWeaponId: 'siege_2',
    weaponName: 'سازه چرخ‌دار و پل سقوط مفرغی',
    weaponCost: { food: 0, wood: 120, stone: 45, iron: 55, gold: 0 },
    weaponCraftTimeSec: 20,
    trainCost: { food: 120, wood: 110, stone: 40, iron: 48, gold: 0 },
    trainTimeSec: 24,
    foodSupply: 4,
    attack: 58,
    defense: 75,
    siegePower: 95,
    image: './assets/troops/siege_2.png',
    description: 'برج متحرک زره‌پوش برای عبور سپاهیان از فراز دیوارهای سنگی.',
  },
  siege_3: {
    id: 'siege_3',
    name: 'منجنیق آتشین',
    category: 'siege',
    barracksId: 'siege_workshop',
    era: 3,
    requiredResearch: 'tech_siege_3',
    requiredWeaponId: 'siege_3',
    weaponName: 'بازوی منجنیق و خمپاره‌های نفتی',
    weaponCost: { food: 0, wood: 195, stone: 95, iron: 95, gold: 0 },
    weaponCraftTimeSec: 30,
    trainCost: { food: 200, wood: 185, stone: 90, iron: 85, gold: 0 },
    trainTimeSec: 34,
    foodSupply: 5,
    attack: 145,
    defense: 90,
    siegePower: 220,
    image: './assets/troops/siege_3.png',
    description: 'پرتاب‌کننده گوی‌های آتشین نفتی برای ویرانی دژها و برج‌های رومی.',
  },
  siege_4: {
    id: 'siege_4',
    name: 'فیل جنگی ساسانی',
    category: 'siege',
    barracksId: 'siege_workshop',
    era: 4,
    requiredResearch: 'tech_siege_4',
    requiredWeaponId: 'siege_4',
    weaponName: 'زره فیل و کجاوه جنگی شاهی',
    weaponCost: { food: 0, wood: 240, stone: 110, iron: 210, gold: 0 },
    weaponCraftTimeSec: 45,
    trainCost: { food: 480, wood: 210, stone: 80, iron: 180, gold: 0 },
    trainTimeSec: 50,
    foodSupply: 6,
    attack: 340,
    defense: 360,
    siegePower: 460,
    image: './assets/troops/siege_4.png',
    description: 'غول‌های زره‌پوش ارتش ساسانی؛ دروازه‌ها و صفوف دشمن را به خاکستر می‌کشند.',
  },
};

export const TROOP_IDS: TroopId[] = Object.keys(TROOPS) as TroopId[];

// ===== ACADEMY RESEARCH TREE =====
export const RESEARCHES: Record<ResearchId, ResearchDefinition> = {
  // Unit unlock technologies (16)
  tech_infantry_1: {
    id: 'tech_infantry_1',
    name: 'تاکتیک نیزه‌داری مادی',
    category: 'units',
    era: 1,
    requiredAcademyLevel: 1,
    maxLevel: 1,
    baseCost: { food: 80, wood: 80, stone: 50, iron: 40, gold: 0 },
    baseTimeSec: 10,
    unlocksTroopId: 'infantry_1',
    effectDescription: 'باز کردن ساخت و آموزش نیزه‌دار مادی',
  },
  tech_archer_1: {
    id: 'tech_archer_1',
    name: 'کمان‌سازی کوهستان',
    category: 'units',
    era: 1,
    requiredAcademyLevel: 1,
    maxLevel: 1,
    baseCost: { food: 90, wood: 110, stone: 50, iron: 40, gold: 0 },
    baseTimeSec: 12,
    unlocksTroopId: 'archer_1',
    effectDescription: 'باز کردن ساخت و آموزش کماندار کوهستان',
  },
  tech_cavalry_1: {
    id: 'tech_cavalry_1',
    name: 'سوارکاری دشت نیسا',
    category: 'units',
    era: 1,
    requiredAcademyLevel: 2,
    maxLevel: 1,
    baseCost: { food: 150, wood: 120, stone: 80, iron: 70, gold: 0 },
    baseTimeSec: 18,
    unlocksTroopId: 'cavalry_1',
    effectDescription: 'باز کردن ساخت و آموزش سوارکار چابک مادی',
  },
  tech_siege_1: {
    id: 'tech_siege_1',
    name: 'مهندسی دژکوب اولیه',
    category: 'units',
    era: 1,
    requiredAcademyLevel: 3,
    maxLevel: 1,
    baseCost: { food: 170, wood: 200, stone: 130, iron: 90, gold: 0 },
    baseTimeSec: 22,
    unlocksTroopId: 'siege_1',
    effectDescription: 'باز کردن ساخت و آموزش دژکوب چوبی برای شکستن باروی دشمن',
  },

  // Era 2
  tech_infantry_2: {
    id: 'tech_infantry_2',
    name: 'آیین گارد جاویدان',
    category: 'units',
    era: 2,
    requiredAcademyLevel: 10,
    maxLevel: 1,
    baseCost: { food: 900, wood: 800, stone: 600, iron: 700, gold: 0 },
    baseTimeSec: 60,
    unlocksTroopId: 'infantry_2',
    effectDescription: 'باز کردن ساخت و آموزش گارد جاویدان هخامنشی',
  },
  tech_archer_2: {
    id: 'tech_archer_2',
    name: 'کمان مرکب پارسی',
    category: 'units',
    era: 2,
    requiredAcademyLevel: 11,
    maxLevel: 1,
    baseCost: { food: 950, wood: 1100, stone: 600, iron: 650, gold: 0 },
    baseTimeSec: 65,
    unlocksTroopId: 'archer_2',
    effectDescription: 'باز کردن ساخت و آموزش کماندار پارسی',
  },
  tech_cavalry_2: {
    id: 'tech_cavalry_2',
    name: 'گردونه‌های داس‌دار',
    category: 'units',
    era: 2,
    requiredAcademyLevel: 12,
    maxLevel: 1,
    baseCost: { food: 1200, wood: 1300, stone: 750, iron: 900, gold: 0 },
    baseTimeSec: 80,
    unlocksTroopId: 'cavalry_2',
    effectDescription: 'باز کردن ساخت و آموزش گردونه‌ران هخامنشی',
  },
  tech_siege_2: {
    id: 'tech_siege_2',
    name: 'معماری برج محاصره',
    category: 'units',
    era: 2,
    requiredAcademyLevel: 13,
    maxLevel: 1,
    baseCost: { food: 1350, wood: 1650, stone: 1000, iron: 1050, gold: 0 },
    baseTimeSec: 95,
    unlocksTroopId: 'siege_2',
    effectDescription: 'باز کردن ساخت و آموزش برج محاصره هخامنشی',
  },

  // Era 3
  tech_infantry_3: {
    id: 'tech_infantry_3',
    name: 'شمشیرزنی اشکانی',
    category: 'units',
    era: 3,
    requiredAcademyLevel: 19,
    maxLevel: 1,
    baseCost: { food: 4200, wood: 3600, stone: 2800, iron: 4100, gold: 0 },
    baseTimeSec: 180,
    unlocksTroopId: 'infantry_3',
    effectDescription: 'باز کردن ساخت و آموزش شمشیرزن اشکانی',
  },
  tech_archer_3: {
    id: 'tech_archer_3',
    name: 'پیکان‌های زره‌شکاف',
    category: 'units',
    era: 3,
    requiredAcademyLevel: 20,
    maxLevel: 1,
    baseCost: { food: 4500, wood: 4800, stone: 2800, iron: 3900, gold: 0 },
    baseTimeSec: 195,
    unlocksTroopId: 'archer_3',
    effectDescription: 'باز کردن ساخت و آموزش تیرانداز کمان‌دار اشکانی',
  },
  tech_cavalry_3: {
    id: 'tech_cavalry_3',
    name: 'تاکتیک تیراندازی پارتی',
    category: 'units',
    era: 3,
    requiredAcademyLevel: 21,
    maxLevel: 1,
    baseCost: { food: 5500, wood: 5200, stone: 3400, iron: 4900, gold: 0 },
    baseTimeSec: 220,
    unlocksTroopId: 'cavalry_3',
    effectDescription: 'باز کردن ساخت و آموزش کماندار سوارکار اشکانی',
  },
  tech_siege_3: {
    id: 'tech_siege_3',
    name: 'کیمیای آتش و منجنیق',
    category: 'units',
    era: 3,
    requiredAcademyLevel: 22,
    maxLevel: 1,
    baseCost: { food: 6000, wood: 6800, stone: 4500, iron: 5400, gold: 0 },
    baseTimeSec: 260,
    unlocksTroopId: 'siege_3',
    effectDescription: 'باز کردن ساخت و آموزش منجنیق آتشین',
  },

  // Era 4
  tech_infantry_4: {
    id: 'tech_infantry_4',
    name: 'سپاه سنگین‌اسلحه تیسفون',
    category: 'units',
    era: 4,
    requiredAcademyLevel: 28,
    maxLevel: 1,
    baseCost: { food: 16000, wood: 14000, stone: 12000, iron: 18500, gold: 0 },
    baseTimeSec: 420,
    unlocksTroopId: 'infantry_4',
    effectDescription: 'باز کردن ساخت و آموزش پیاده‌نظام سنگین ساسانی',
  },
  tech_archer_4: {
    id: 'tech_archer_4',
    name: 'تیراندازی آتشین شاهی',
    category: 'units',
    era: 4,
    requiredAcademyLevel: 29,
    maxLevel: 1,
    baseCost: { food: 17000, wood: 18000, stone: 12000, iron: 17500, gold: 0 },
    baseTimeSec: 450,
    unlocksTroopId: 'archer_4',
    effectDescription: 'باز کردن ساخت و آموزش کماندار نخبه ساسانی',
  },
  tech_cavalry_4: {
    id: 'tech_cavalry_4',
    name: 'آیین اسواران زره‌پوش',
    category: 'units',
    era: 4,
    requiredAcademyLevel: 30,
    maxLevel: 1,
    baseCost: { food: 22000, wood: 19000, stone: 14000, iron: 24000, gold: 0 },
    baseTimeSec: 520,
    unlocksTroopId: 'cavalry_4',
    effectDescription: 'باز کردن ساخت و آموزش اسواران زره‌پوش ساسانی',
  },
  tech_siege_4: {
    id: 'tech_siege_4',
    name: 'فیل‌بانی و محاصره شاهنشاهی',
    category: 'units',
    era: 4,
    requiredAcademyLevel: 31,
    maxLevel: 1,
    baseCost: { food: 28000, wood: 24000, stone: 18000, iron: 26000, gold: 0 },
    baseTimeSec: 600,
    unlocksTroopId: 'siege_4',
    effectDescription: 'باز کردن ساخت و آموزش فیل جنگی ساسانی',
  },

  // Economy & Military Passives
  tech_agriculture: {
    id: 'tech_agriculture',
    name: 'مهندسی قنات و کشاورزی',
    category: 'economy',
    era: 1,
    requiredAcademyLevel: 1,
    maxLevel: 10,
    baseCost: { food: 160, wood: 140, stone: 120, iron: 60, gold: 0 },
    baseTimeSec: 25,
    effectDescription: '+۵٪ تولید غذا در هر سطح',
    bonusPerLevel: 0.05,
  },
  tech_masonry: {
    id: 'tech_masonry',
    name: 'سنگ‌تراشی و معماری',
    category: 'economy',
    era: 1,
    requiredAcademyLevel: 2,
    maxLevel: 10,
    baseCost: { food: 140, wood: 180, stone: 200, iron: 80, gold: 0 },
    baseTimeSec: 30,
    effectDescription: '+۵٪ تولید چوب، سنگ و آهن در هر سطح',
    bonusPerLevel: 0.05,
  },
  tech_metallurgy: {
    id: 'tech_metallurgy',
    name: 'فولادسازی پارسی',
    category: 'military',
    era: 1,
    requiredAcademyLevel: 2,
    maxLevel: 10,
    baseCost: { food: 180, wood: 150, stone: 140, iron: 210, gold: 0 },
    baseTimeSec: 32,
    effectDescription: '+۴٪ قدرت حمله تمامی نیروهای ارتش در هر سطح',
    bonusPerLevel: 0.04,
  },
  tech_fortification: {
    id: 'tech_fortification',
    name: 'دژسازی و باروبندی',
    category: 'military',
    era: 1,
    requiredAcademyLevel: 2,
    maxLevel: 10,
    baseCost: { food: 150, wood: 170, stone: 240, iron: 140, gold: 0 },
    baseTimeSec: 32,
    effectDescription: '+۴٪ قدرت دفاعی شهر و دیوارها در هر سطح',
    bonusPerLevel: 0.04,
  },
  tech_medicine: {
    id: 'tech_medicine',
    name: 'حکمت و طب جندی‌شاپور',
    category: 'military',
    era: 1,
    requiredAcademyLevel: 3,
    maxLevel: 10,
    baseCost: { food: 220, wood: 160, stone: 140, iron: 90, gold: 0 },
    baseTimeSec: 30,
    effectDescription: '+۶٪ ظرفیت و سرعت درمان طبیب‌خانه در هر سطح',
    bonusPerLevel: 0.06,
  },
};

export const RESEARCH_IDS: ResearchId[] = Object.keys(RESEARCHES) as ResearchId[];

// ===== FOUR SEASONS (72-HOUR REAL CYCLE) =====
export const SEASONS: Record<SeasonId, SeasonDefinition> = {
  spring: {
    id: 'spring',
    name: 'بهار',
    durationHours: 72,
    badgeColor: '#22C55E',
    skyOverlay: 'radial-gradient(circle at 50% 0%, rgba(34, 197, 94, 0.16), transparent 60%)',
    summary: 'فصل شکوفایی مزارع و افزایش هزینه مصالح ساختمانی.',
    modifiers: {
      foodProdMult: 1.25,
      buildCostMult: 1.1,
      miningAndBuildSpeedMult: 1.0,
      troopFoodUpkeepMult: 1.0,
      marketValueMult: 1.0,
      siegePowerMult: 1.0,
      wallDefenseMult: 1.0,
      cavalryAttackMult: 1.0,
    },
    effectsList: [
      { label: '+۲۵٪ تولید غذا', positive: true },
      { label: '+۱۰٪ هزینه ارتقای ساختمان‌ها', positive: false },
    ],
  },
  summer: {
    id: 'summer',
    name: 'تابستان',
    durationHours: 72,
    badgeColor: '#F59E0B',
    skyOverlay: 'radial-gradient(circle at 50% 0%, rgba(245, 158, 11, 0.18), transparent 60%)',
    summary: 'فصل کار پرشتاب معادن و معماران همراه با عطش بیشتر سپاهیان.',
    modifiers: {
      foodProdMult: 1.0,
      buildCostMult: 1.0,
      miningAndBuildSpeedMult: 1.2,
      troopFoodUpkeepMult: 1.15,
      marketValueMult: 1.0,
      siegePowerMult: 1.0,
      wallDefenseMult: 1.0,
      cavalryAttackMult: 1.0,
    },
    effectsList: [
      { label: '+۲۰٪ سرعت معدن‌کاری و ساخت‌وساز', positive: true },
      { label: '+۱۵٪ مصرف آذوقه ارتش', positive: false },
    ],
  },
  autumn: {
    id: 'autumn',
    name: 'پاییز',
    durationHours: 72,
    badgeColor: '#EA580C',
    skyOverlay: 'radial-gradient(circle at 50% 0%, rgba(234, 88, 12, 0.17), transparent 60%)',
    summary: 'رونق کاروان‌های بازرگانی و دشواری حمل ادوات محاصره در باران.',
    modifiers: {
      foodProdMult: 1.0,
      buildCostMult: 1.0,
      miningAndBuildSpeedMult: 1.0,
      troopFoodUpkeepMult: 1.0,
      marketValueMult: 1.2,
      siegePowerMult: 0.85,
      wallDefenseMult: 1.0,
      cavalryAttackMult: 1.0,
    },
    effectsList: [
      { label: '+۲۰٪ ارزش معاملات بازار', positive: true },
      { label: '-۱۵٪ قدرت تخریب محاصره', positive: false },
    ],
  },
  winter: {
    id: 'winter',
    name: 'زمستان',
    durationHours: 72,
    badgeColor: '#38BDF8',
    skyOverlay: 'radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.2), transparent 60%)',
    summary: 'سرمای سخت زاگرس؛ دیوارها استوارتر و کارزار سواره‌نظام و کشاورزی دشوار است.',
    modifiers: {
      foodProdMult: 0.7,
      buildCostMult: 1.0,
      miningAndBuildSpeedMult: 1.0,
      troopFoodUpkeepMult: 1.0,
      marketValueMult: 1.0,
      siegePowerMult: 1.0,
      wallDefenseMult: 1.2,
      cavalryAttackMult: 0.75,
    },
    effectsList: [
      { label: '+۲۰٪ دفاع دیوارهای قلعه', positive: true },
      { label: '-۲۵٪ حمله سواره‌نظام', positive: false },
      { label: '-۳۰٪ تولید غذا', positive: false },
    ],
  },
};

export const SEASON_ORDER: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];

// ===== GOVERNANCE STYLES =====
export const GOVERNANCE_STYLES: Record<GovernanceStyle, GovernanceDefinition> = {
  just: {
    id: 'just',
    name: 'پادشاه دادگر',
    subtitle: 'اتکای تاج‌وتخت بر وفاداری و غیرت سپاهیان',
    troopCombatMult: 1.15,
    resourceProdMult: 0.85,
    trainingSpeedMult: 1.0,
    pros: ['+۱۵٪ قدرت حمله و دفاع تمامی نیروها'],
    cons: ['-۱۵٪ سرعت تولید تمامی منابع'],
  },
  strict: {
    id: 'strict',
    name: 'پادشاه سخت‌گیر',
    subtitle: 'مالیات سنگین و بسیج حداکثری معادن و مزارع',
    troopCombatMult: 0.85,
    resourceProdMult: 1.2,
    trainingSpeedMult: 0.85,
    pros: ['+۲۰٪ تولید تمامی منابع قلعه'],
    cons: ['-۱۵٪ قدرت حمله و دفاع نیروها', '-۱۵٪ سرعت آموزش سربازان'],
  },
};

// ===== HISTORICAL CAMPAIGNS & DIPLOMATIC LETTERS =====
export const CAMPAIGNS: CampaignStage[] = [
  {
    id: 'assyria_1',
    order: 1,
    era: 1,
    empireName: 'امپراتوری آشور',
    battleTitle: 'گذرگاه زاگرس و دژ آشور',
    commanderName: 'آشوربانیپال',
    commanderTitle: 'سردار آهنین نینوا',
    historicalContext:
      'سپاهیان آشور دهه‌هاست قبایل ماد را باج‌گذار خود کرده‌اند. اکنون نخستین لشکر متحد ایران برای شکستن حصار مرزی آن‌ها به سوی دژ سنگی غرب می‌تازد.',
    persianLetter:
      'ای فرمانده نینوا! دوران باج‌گذاری قبایل ماد به پایان رسیده است. یا دروازه‌های زاگرس را بگشایید، یا نیزه‌داران ما حصارهایتان را به خاک یکسان خواهند کرد.',
    enemyLetter:
      'گستاخان کوهستان! نینوا قرن‌هاست شورشیان را زیر سم اسبان له می‌کند. پشت دیوارهای ما منتظرتان هستیم تا طعم واقعی فولاد آشور را بچشید!',
    enemyWallLevel: 2,
    requiredSiegePower: 120,
    enemyPower: { attack: 420, defense: 480, totalUnits: 35 },
    rewards: { food: 450, wood: 420, stone: 420, iron: 280, gold: 12 },
  },
  {
    id: 'assyria_2',
    order: 2,
    era: 1,
    empireName: 'امپراتوری آشور',
    battleTitle: 'سقوط باروی نینوا',
    commanderName: 'سین‌شارایشکون',
    commanderTitle: 'پادشاه واپسین آشور',
    historicalContext:
      'آخرین پایگاه امپراتوری آشور پشت باروهای بلند نینوا سنگر گرفته است. بدون دژکوب‌های کافی، شکافتن این دیوار سنگین و پرهزینه خواهد بود.',
    persianLetter:
      'سایه ستم نینوا بر ایران و بابل امروز فرو می‌ریزد. دژکوب‌های ما در برابر دروازه شمالی آماده فرمان حمله هستند.',
    enemyLetter:
      'باروهای نینوا هرگز سقوط نکرده‌اند! اگر توان شکستن این دیوارها را ندارید، سپاهتان زیر تیرباران برج‌های ما نابود خواهد شد.',
    enemyWallLevel: 5,
    requiredSiegePower: 380,
    enemyPower: { attack: 1150, defense: 1300, totalUnits: 95 },
    rewards: { food: 1100, wood: 950, stone: 1050, iron: 720, gold: 22 },
  },
  {
    id: 'greece_1',
    order: 3,
    era: 2,
    empireName: 'اتحادیه یونان',
    battleTitle: 'تنگه ترموپیل و دژ ساحلی',
    commanderName: 'لئونیداس',
    commanderTitle: 'فرمانده اسپارت',
    historicalContext:
      'دولت‌شهرهای یونان در تنگه‌ای صخره‌ای و دژ ساحلی به مقاومت برخاسته‌اند. گارد جاویدان و کمانداران پارسی باید دیوار دفاعی هوپلیت‌ها را بشکنند.',
    persianLetter:
      'از سوی شاهنشاه پارس به فرمانده اسپارت: سلاح‌های خود را بر زمین بگذارید تا در قلمرو شاهنشاهی با احترام زیست کنید.',
    enemyLetter:
      'بیا و آن‌ها را خودت بردار! پشت این صخره‌ها و سپرهای برنزی، هر وجب خاک به بهای خون لشکرت تمام خواهد شد.',
    enemyWallLevel: 10,
    requiredSiegePower: 1150,
    enemyPower: { attack: 3800, defense: 4600, totalUnits: 210 },
    rewards: { food: 2900, wood: 2600, stone: 2800, iron: 2100, gold: 35 },
  },
  {
    id: 'greece_2',
    order: 4,
    era: 2,
    empireName: 'اتحادیه یونان',
    battleTitle: 'محاصره آکروپولیس آتن',
    commanderName: 'تمیستوکلس',
    commanderTitle: 'استراتگوس آتن',
    historicalContext:
      'ناوگان و سپاه آتن پشت استحکامات مرتفع آکروپولیس پناه گرفته‌اند. برج‌های محاصره هخامنشی کلید پیروزی بی‌تلفات در این نبرد تاریخی است.',
    persianLetter:
      'آتن به شهرهای ایونیه آتش افکند و اکنون زمان پاسخگویی است. در برابر پرچم درفش شاهنشاهی سر فرود آورید.',
    enemyLetter:
      'تا آخرین کماندار و هوپلیت از آتن دفاع می‌کنیم. دیوارهای سنگی ما گورستان گردونه‌های شما خواهد شد!',
    enemyWallLevel: 15,
    requiredSiegePower: 2600,
    enemyPower: { attack: 8600, defense: 10200, totalUnits: 380 },
    rewards: { food: 6500, wood: 5900, stone: 6200, iron: 4800, gold: 50 },
  },
  {
    id: 'rome_1',
    order: 5,
    era: 3,
    empireName: 'لژیون‌های روم',
    battleTitle: 'نبرد حران و اردوگاه لژیون',
    commanderName: 'مارکوس کراسوس',
    commanderTitle: 'کنسول و سردار روم',
    historicalContext:
      'هفت لژیون مجهز روم از فرات عبور کرده و دژ صحرایی حران را برپا ساخته‌اند. کمانداران سوارکار و منجنیق‌های آتشین اشکانی آماده درهم کوبیدن آن‌ها هستند.',
    persianLetter:
      'ای کراسوس! طمع تو بر خاک ایران، سرنوشت لژیون‌هایت را در ریگزار حران رقم خواهد زد. پیش از آنکه دیر شود بازگرد.',
    enemyLetter:
      'عقاب‌های روم هرگز عقب نمی‌نشینند! پاسخ نامه‌ات را در سلوکیه و پایتخت پارت خواهم داد!',
    enemyWallLevel: 21,
    requiredSiegePower: 6400,
    enemyPower: { attack: 22000, defense: 26000, totalUnits: 620 },
    rewards: { food: 15000, wood: 14000, stone: 15500, iron: 12500, gold: 75 },
  },
  {
    id: 'rome_2',
    order: 6,
    era: 3,
    empireName: 'لژیون‌های روم',
    battleTitle: 'دژ مرزی نصیبین',
    commanderName: 'مارک آنتونی',
    commanderTitle: 'فرمانده سپاه شرق روم',
    historicalContext:
      'روم بزرگ‌ترین لشکرکشی شرقی خود را برای فتح ارمنستان و میان‌رودان سازمان داده است. دژ سنگین نصیبین به منجنیق‌های پرشمار نیاز دارد.',
    persianLetter:
      'لژیون‌های پیشین در برابر تیرهای ما دوام نیاوردند؛ دژ نصیبین نیز در برابر آتش منجنیق‌های اشکانی تاب نخواهد آورد.',
    enemyLetter:
      'این بار با صد هزار لژیونر و باروهای دوگانه آمده‌ایم. پارت سرانجام برابر شکوه روم زانو خواهد زد.',
    enemyWallLevel: 26,
    requiredSiegePower: 13500,
    enemyPower: { attack: 48000, defense: 56000, totalUnits: 980 },
    rewards: { food: 30000, wood: 28000, stone: 31000, iron: 25000, gold: 105 },
  },
  {
    id: 'byzantium_1',
    order: 7,
    era: 4,
    empireName: 'بیزانس و هپتالیان',
    battleTitle: 'نبرد ادسا و شکست امپراتور',
    commanderName: 'بلیزاریوس',
    commanderTitle: 'سردار بزرگ بیزانس',
    historicalContext:
      'امپراتوری بیزانس در مرزهای غربی دژهای عظیم دارا و ادسا را بنا کرده است. اسواران زره‌پوش و فیل‌های جنگی ساسانی وارد میدان می‌شوند.',
    persianLetter:
      'از شاهنشاه ایران و انیران به دربار قسطنطنیه: عهدنامه صلح را شکستید؛ اکنون سپاه اسواران پاسخ این پیمان‌شکنی را خواهد داد.',
    enemyLetter:
      'دژهای بیزانس به مهندسی روم نو ساخته شده‌اند. فیل‌های جنگی شما پیش از رسیدن به دروازه‌ها زمین‌گیر خواهند شد.',
    enemyWallLevel: 32,
    requiredSiegePower: 28000,
    enemyPower: { attack: 115000, defense: 138000, totalUnits: 1650 },
    rewards: { food: 68000, wood: 64000, stone: 72000, iron: 62000, gold: 150 },
  },
  {
    id: 'byzantium_2',
    order: 8,
    era: 4,
    empireName: 'بیزانس و هپتالیان',
    battleTitle: 'اتحاد هپتالیان و دژ انطاکیه',
    commanderName: 'آخشونوار و ژوستینین',
    commanderTitle: 'ائتلاف دو جبهه شرق و غرب',
    historicalContext:
      'بزرگ‌ترین آزمون شاهنشاهی ساسانی: ائتلاف سواران هپتالی و قلعه‌های بیزانس. پیروزی در این نبرد، نام شما را به عنوان بزرگ‌ترین شاهنشاه تاریخ جاودان می‌کند.',
    persianLetter:
      'ایرانشهر از دو سو در محاصره است، اما درفش کاویانی هرگز خم نمی‌شود. تمام قدرت فیل‌خانه و اسواران ما امروز تاریخ را خواهد نوشت.',
    enemyLetter:
      'هیچ امپراتوری در تاریخ در دو جبهه پیروز نشده است. امروز پایان شکوه تیسفون خواهد بود!',
    enemyWallLevel: 38,
    requiredSiegePower: 56000,
    enemyPower: { attack: 240000, defense: 290000, totalUnits: 2800 },
    rewards: { food: 150000, wood: 140000, stone: 155000, iron: 135000, gold: 260 },
  },
];

// ===== RANDOM ECONOMIC DILEMMAS (ROYAL COURT) =====
export const ECONOMIC_DILEMMAS: EconomicDilemma[] = [
  {
    id: 'silk_caravan',
    title: 'کاروان ابریشم جاده شاهی',
    sender: 'وزیر خزانه‌داری',
    description:
      'کاروانی بزرگ از بازرگانان شرق به دروازه شهر رسیده است. می‌توانیم مالیات سنگین بگیریم یا با اهدای آذوقه، قرارداد طلا ببندیم.',
    options: [
      {
        id: 'tax',
        label: 'دریافت عوارض مصالح و آهن (+سنگ و آهن)',
        outcomeText: 'کاروان عوارض خود را با شمش آهن و سنگ مرمر پرداخت کرد.',
        resourceDelta: { stone: 420, iron: 320 },
      },
      {
        id: 'trade_gold',
        label: 'معامله آذوقه در برابر سکه طلا (-۴۰۰ غذا، +۱۴ طلا)',
        outcomeText: 'بازرگانان از مهمان‌نوازی شما خشنود شدند و ۱۴ سکه طلای ناب پیشکش کردند.',
        resourceDelta: { food: -400, gold: 14 },
      },
    ],
  },
  {
    id: 'qanat_repair',
    title: 'خشکسالی قنات‌های حومه',
    sender: 'معمار باشی',
    description:
      'بخشی از قنات‌های مزارع ریزش کرده است. ترمیم فوری نیازمند سنگ و چوب است اما برداشت عظیم غذا را تضمین می‌کند.',
    options: [
      {
        id: 'repair',
        label: 'ترمیم فوری قنات (-۲۵۰ چوب و -۲۵۰ سنگ، +۹۵۰ غذا)',
        outcomeText: 'آب زلال بار دیگر به مزارع جاری شد و انبار غله لبریز گشت.',
        resourceDelta: { wood: -250, stone: -250, food: 950 },
      },
      {
        id: 'ration',
        label: 'جیره‌بندی موقت و ذخیره مصالح (+۳۰۰ چوب)',
        outcomeText: 'کارگران به جنگل اعزام شدند و الوار اضافی جمع‌آوری شد.',
        resourceDelta: { wood: 300 },
      },
    ],
  },
  {
    id: 'blacksmith_guild',
    title: 'درخواست صنف آهنگران',
    sender: 'استاد اسلحه‌خانه',
    description:
      'صنف آهنگران رگه‌ای غنی از سنگ آهن یافته‌اند اما برای استخراج آن به خوراک کارگران نیاز دارند.',
    options: [
      {
        id: 'fund',
        label: 'تأمین خوراک معدن‌کاران (-۳۵۰ غذا، +۵۵۰ آهن)',
        outcomeText: 'کوره‌های اسلحه‌سازی پر از شمش‌های آهن باکیفیت شدند.',
        resourceDelta: { food: -350, iron: 550 },
      },
      {
        id: 'decline',
        label: 'فروش امتیاز معدن به تجار (+۱۰ طلا)',
        outcomeText: 'تجار امتیاز موقت استخراج را با ۱۰ سکه طلا خریداری کردند.',
        resourceDelta: { gold: 10 },
      },
    ],
  },
  {
    id: 'border_refugees',
    title: 'پناهجویان مرزهای غربی',
    sender: 'فرمانده نگهبانان',
    description:
      'گروهی از صنعتگران و کشاورزان از مرزهای جنگ‌زده به پناه شاهنشاهی آمده‌اند.',
    options: [
      {
        id: 'welcome',
        label: 'پناه دادن و اسکان آن‌ها (-۲۰۰ غذا، +۳۸۰ چوب و +۳۸۰ سنگ)',
        outcomeText: 'صنعتگران تازه‌وارد در بازسازی شهر و استخراج مصالح یاری رساندند.',
        resourceDelta: { food: -200, wood: 380, stone: 380 },
      },
      {
        id: 'toll',
        label: 'دریافت باج ورود (+۸ طلا و +۲۰۰ غذا)',
        outcomeText: 'مالیات ورود به خزانه و انبار غله واریز شد.',
        resourceDelta: { gold: 8, food: 200 },
      },
    ],
  },
];

// ===== CAFE BAZAAR IAP GOLD PACKS =====
export const GOLD_PACKS: GoldPack[] = [
  {
    id: 'pack_pouch',
    sku: 'gold_pack_small',
    title: 'کیسه دریک طلا',
    goldAmount: 120,
    priceToman: '۴۹,۰۰۰ تومان',
  },
  {
    id: 'pack_chest',
    sku: 'gold_pack_medium',
    title: 'صندوق خزانه هخامنشی',
    goldAmount: 420,
    priceToman: '۱۳۹,۰۰۰ تومان',
    bonusLabel: '+۲۰٪ هدیه',
  },
  {
    id: 'pack_treasury',
    sku: 'gold_pack_royal',
    title: 'گنجینه شاهنشاه تیسفون',
    goldAmount: 1250,
    priceToman: '۳۴۹,۰۰۰ تومان',
    bonusLabel: 'محبوب‌ترین',
  },
];

export function getBuildingUpgradeCost(
  buildingId: BuildingId,
  targetLevel: number,
  seasonBuildCostMult = 1
): Resources {
  const def = BUILDINGS[buildingId];
  const factor = Math.pow(def.costMultiplier, Math.max(0, targetLevel - 1));
  return {
    food: Math.round(def.baseCost.food * factor * seasonBuildCostMult),
    wood: Math.round(def.baseCost.wood * factor * seasonBuildCostMult),
    stone: Math.round(def.baseCost.stone * factor * seasonBuildCostMult),
    iron: Math.round(def.baseCost.iron * factor * seasonBuildCostMult),
    gold: Math.round(def.baseCost.gold * factor),
  };
}

export function getBuildingUpgradeTimeSec(
  buildingId: BuildingId,
  targetLevel: number,
  speedMultiplier = 1
): number {
  const def = BUILDINGS[buildingId];
  const raw = def.baseTimeSec * Math.pow(def.timeMultiplier, Math.max(0, targetLevel - 1));
  return Math.max(4, Math.round(raw / Math.max(0.25, speedMultiplier)));
}

export function getResearchCost(researchId: ResearchId, targetLevel: number): Resources {
  const def = RESEARCHES[researchId];
  const factor = Math.pow(1.45, Math.max(0, targetLevel - 1));
  return {
    food: Math.round(def.baseCost.food * factor),
    wood: Math.round(def.baseCost.wood * factor),
    stone: Math.round(def.baseCost.stone * factor),
    iron: Math.round(def.baseCost.iron * factor),
    gold: Math.round(def.baseCost.gold * factor),
  };
}

export function getResearchTimeSec(
  researchId: ResearchId,
  targetLevel: number,
  academyLevel: number
): number {
  const def = RESEARCHES[researchId];
  const raw = def.baseTimeSec * Math.pow(1.38, Math.max(0, targetLevel - 1));
  const speedMult = 1 + academyLevel * 0.02;
  return Math.max(5, Math.round(raw / speedMult));
}

export function getBuildingArtwork(buildingId: BuildingId, era: EraId): string {
  if (buildingId === 'citadel') return ERAS[era].citadelImage;
  if (buildingId === 'wall') return ERAS[era].wallImage;
  return BUILDINGS[buildingId].image;
}
