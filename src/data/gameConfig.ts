export { CAMPAIGNS } from './campaignsData';
export type { CampaignStage } from './campaignsData';

export type ResourceKey = 'food' | 'wood' | 'stone' | 'iron' | 'gold';

export type Resources = Record<ResourceKey, number>;

export type EraId = 1 | 2 | 3 | 4;

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export type TimeOfDay = 'day' | 'night';

export type GovernanceStyle = 'just' | 'strict';

export type TroopCategory = 'infantry' | 'archer' | 'cavalry' | 'siege';

export type BuildingZone = 'inner' | 'outer';

// 12 Inner Castle Fixed Slots (Armory removed) + 8 Outer Castle Fixed Slots = 20 Total Buildings
export type BuildingId =
  | 'citadel'
  | 'court'
  | 'academy'
  | 'warehouse'
  | 'granary'
  | 'market'
  | 'infirmary'
  | 'infantry_barracks'
  | 'archery_range'
  | 'stables'
  | 'siege_workshop'
  | 'wall'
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
  // Military Unit Unlocks (16)
  | 'tech_infantry_1' | 'tech_infantry_2' | 'tech_infantry_3' | 'tech_infantry_4'
  | 'tech_archer_1' | 'tech_archer_2' | 'tech_archer_3' | 'tech_archer_4'
  | 'tech_cavalry_1' | 'tech_cavalry_2' | 'tech_cavalry_3' | 'tech_cavalry_4'
  | 'tech_siege_1' | 'tech_siege_2' | 'tech_siege_3' | 'tech_siege_4'
  // Military Class Upgrades (4 separate)
  | 'tech_mil_infantry'
  | 'tech_mil_archer'
  | 'tech_mil_cavalry'
  | 'tech_mil_siege'
  // Economy Upgrades (5 separate: food, stone, iron, wood, storage)
  | 'tech_eco_food'
  | 'tech_eco_stone'
  | 'tech_eco_iron'
  | 'tech_eco_wood'
  | 'tech_eco_storage';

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
  image: string;
  description: string;
  passiveBuffLabel: string;
  baseCost: Resources;
  costMultiplier: number;
  baseTimeSec: number;
  timeMultiplier: number;
  produces?: ResourceKey;
  baseProductionPerHour?: number;
  foodSupplyPerLevel?: number;
  // Exact 1600x900 coordinates mapped onto the painted courtyard & valley plots
  villagePos: { x: number; y: number };
}

export interface TroopDefinition {
  id: TroopId;
  name: string;
  category: TroopCategory;
  barracksId: 'infantry_barracks' | 'archery_range' | 'stables' | 'siege_workshop';
  era: EraId;
  requiredResearch: ResearchId;
  trainCost: Resources;
  trainTimeSec: number;
  foodSupply: number;
  attack: number;
  defense: number;
  siegePower: number;
  image: string;
  description: string;
}

export interface ResearchDefinition {
  id: ResearchId;
  name: string;
  branch: 'military' | 'economy';
  subGroup: 'unit_unlock' | 'class_upgrade' | 'resource_upgrade';
  era: EraId;
  requiredAcademyLevel: number;
  maxLevel: number;
  baseCost: Resources;
  baseTimeSec: number;
  unlocksTroopId?: TroopId;
  targetCategory?: TroopCategory;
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
  dayMinutes: number;
  nightMinutes: number;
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
  subtitle?: string;
  goldAmount: number;
  priceToman: string;
  bonusLabel?: string;
  grantsRoyalSeal?: boolean;
}

export interface TutorialStepDefinition {
  id: string;
  order: number;
  title: string;
  knightMessage: string;
  actionHint: string;
  reward: Partial<Resources>;
  checkType:
    | 'acknowledge'
    | 'upgrade_citadel'
    | 'upgrade_food_slot'
    | 'start_research'
    | 'train_troop'
    | 'choose_governance'
    | 'play_campaign';
}

export interface EraOnboardingGuide {
  era: EraId;
  title: string;
  knightMessage: string;
  highlights: string[];
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  era: EraId;
  citadelLevel: number;
  prestige: number;
  power: number;
  isPlayer?: boolean;
}

// ===== CORE CONSTANTS =====
// Season rotates every 3 hours of ACTIVE in-game playtime (pauses when game is closed!)
export const SEASON_DURATION_MS = 3 * 60 * 60 * 1000;
export const SEASON_DURATION_SEC = 3 * 60 * 60;
// Full Day + Night cycle = 11 minutes (660s) of ACTIVE in-game playtime, smoothly interpolated across seasons!
export const DAY_NIGHT_CYCLE_SEC = 11 * 60;
export const MAX_CITADEL_LEVEL = 40;
export const MARKET_SELL_PENALTY = 0.35;
export const MAX_REWARDED_ADS_PER_DAY = 3;
export const REWARDED_AD_GOLD_REWARD = 18;
export const SECOND_BUILDER_GOLD_COST = 120;
export const RPS_COUNTER_BONUS = 0.4;
export const ROYAL_SEAL_STORAGE_BONUS = 0.1;

export const DAY_NIGHT_MODIFIERS = {
  day: {
    label: 'روز',
    miningAndBuildSpeedMult: 1.15,
    armyAttackMult: 1.1,
    farmAndMineProdMult: 1.0,
    wallDefenseMult: 1.0,
    effects: ['+۱۵٪ سرعت استخراج و ساخت‌وساز', '+۱۰٪ قدرت حمله ارتش'],
  },
  night: {
    label: 'شب',
    miningAndBuildSpeedMult: 1.0,
    armyAttackMult: 0.85,
    farmAndMineProdMult: 0.8,
    wallDefenseMult: 1.2,
    effects: ['+۲۰٪ دفاع دیوارها و کمین شبانه', '-۲۰٪ تولید مزارع و معادن', '-۱۵٪ قدرت حمله مهاجم'],
  },
};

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
    id: 1, name: 'عصر آغاز تمدن (ماد)', subtitle: 'سطوح ۱ تا ۱۰ ارگ',
    minCitadelLevel: 1, maxCitadelLevel: 10,
    kingName: 'دیاکو', kingTitle: 'بنیان‌گذار پادشاهی ماد',
    kingQuote: 'اتحاد قبایل زاگرس، نخستین سنگ بنای پادشاهی ایران است.',
    kingImage: './assets/kings/king_era1.png', kingAudio: './assets/audio/king_era_1.mp3',
    citadelImage: './assets/buildings/citadel_era1.png', wallImage: './assets/buildings/wall_era1.png',
    accentColor: '#D97706', environmentTint: 'rgba(180, 105, 45, 0.08)',
    unlockSummary: ['ارگ خشتی ماد و دیوار اولیه', '۱۰ چالش تاریخی علیه آشور', '۲۰ سردار تخصصی عصر ماد'],
  },
  2: {
    id: 2, name: 'عصر هخامنشی', subtitle: 'سطوح ۱۱ تا ۲۰ ارگ',
    minCitadelLevel: 11, maxCitadelLevel: 20,
    kingName: 'کوروش بزرگ / داریوش', kingTitle: 'شاهنشاه چهار گوشه جهان',
    kingQuote: 'با دادگری، راه‌های شاهی و گارد جاویدان، شکوه پارس را جاودان می‌سازیم.',
    kingImage: './assets/kings/king_era2.png', kingAudio: './assets/audio/king_era_2.mp3',
    citadelImage: './assets/buildings/citadel_era2.png', wallImage: './assets/buildings/wall_era2.png',
    accentColor: '#D4AF37', environmentTint: 'rgba(212, 175, 55, 0.10)',
    unlockSummary: ['معماری سنگی تخت‌جمشید', 'نیروهای تراز ۲ و ضرابخانه طلا', '۱۰ چالش جدید (لیدیه، بابل، مصر، یونان) و ۲۰ سردار هخامنشی'],
  },
  3: {
    id: 3, name: 'عصر اشکانی', subtitle: 'سطوح ۲۱ تا ۳۰ ارگ',
    minCitadelLevel: 21, maxCitadelLevel: 30,
    kingName: 'مهرداد / سورنا', kingTitle: 'شاهنشاه شکست‌ناپذیر پارت',
    kingQuote: 'تیراندازان سوارکار ما چون طوفان بیابان بر لژیون‌های آهنین فرود می‌آیند.',
    kingImage: './assets/kings/king_era3.png', kingAudio: './assets/audio/king_era_3.mp3',
    citadelImage: './assets/buildings/citadel_era3.png', wallImage: './assets/buildings/wall_era3.png',
    accentColor: '#EF4444', environmentTint: 'rgba(185, 28, 28, 0.09)',
    unlockSummary: ['معماری ایوان‌دار اشکانی', 'نیروهای تراز ۳ (کماندار سوارکار و منجنیق آتشین)', '۱۰ چالش برابر لژیون‌های روم و ۲۰ سردار اشکانی'],
  },
  4: {
    id: 4, name: 'عصر ساسانی', subtitle: 'سطوح ۳۱ تا ۴۰ ارگ',
    minCitadelLevel: 31, maxCitadelLevel: 40,
    kingName: 'انوشیروان دادگر', kingTitle: 'شاهنشاه ایران و انیران',
    kingQuote: 'زیر گنبد فیروزه‌ای تیسفون، اسواران زره‌پوش و فیل‌های جنگی مرزهای ایران را جاودان می‌کنند.',
    kingImage: './assets/kings/king_era4.png', kingAudio: './assets/audio/king_era_4.mp3',
    citadelImage: './assets/buildings/citadel_era4.png', wallImage: './assets/buildings/wall_era4.png',
    accentColor: '#38BDF8', environmentTint: 'rgba(27, 138, 156, 0.12)',
    unlockSummary: ['معماری گنبد فیروزه‌ای تیسفون', 'اسواران زره‌پوش و فیل جنگی ساسانی', '۱۰ چالش پایانی برابر بیزانس و هپتالیان + تاج‌گذاری مجدد در سطح ۴۰'],
  },
};

export function getEraForCitadelLevel(level: number): EraId {
  if (level >= 31) return 4;
  if (level >= 21) return 3;
  if (level >= 11) return 2;
  return 1;
}

export const BUILDINGS: Record<BuildingId, BuildingDefinition> = {
  // ===== 12 INNER CASTLE FIXED SLOTS (Symmetrically Seated on Painted Courtyard Plots) =====
  citadel: {
    id: 'citadel', name: 'ارگ مرکزی', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/citadel_era1.png',
    description: 'قلب فرماندهی امپراتوری؛ هر ۱۰ سطح وارد عصر جدیدی می‌شوید و برای هر سطح پیش‌نیاز منحصربه‌فردی دارد.',
    passiveBuffLabel: '+۲٪ سرعت ساخت‌وساز و +۵۰۰ ظرفیت خزانه منابع در هر سطح',
    baseCost: { food: 180, wood: 220, stone: 240, iron: 90, gold: 0 },
    costMultiplier: 1.38, baseTimeSec: 20, timeMultiplier: 1.32,
    villagePos: { x: 800, y: 218 },
  },
  court: {
    id: 'court', name: 'دیوان‌خانه', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/court_era1.png',
    description: 'کاخ باشکوه فرماندهی و دربار برای انتخاب شیوه حکمرانی، فرماندهی تالار ۸۰ سردار تخصصی و تصمیم‌گیری درباره رویدادها.',
    passiveBuffLabel: '+۱.۵٪ درآمد مالیاتی منابع و بهبود پاداش رویدادها در هر سطح',
    baseCost: { food: 120, wood: 140, stone: 160, iron: 60, gold: 0 },
    costMultiplier: 1.34, baseTimeSec: 18, timeMultiplier: 1.28,
    villagePos: { x: 678, y: 296 },
  },
  academy: {
    id: 'academy', name: 'دانش‌سرا', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/academy_era1.png',
    description: 'مرکز پژوهش با دو بخش مجزای نظامی (بازگشایی و ارتقای هر رده نیرو) و اقتصادی (افزایش تولید هر منبع و انبار).',
    passiveBuffLabel: '+۲٪ سرعت پژوهش فناوری‌ها در هر سطح',
    baseCost: { food: 130, wood: 150, stone: 140, iron: 80, gold: 0 },
    costMultiplier: 1.34, baseTimeSec: 18, timeMultiplier: 1.28,
    villagePos: { x: 922, y: 296 },
  },
  warehouse: {
    id: 'warehouse', name: 'انبار منابع', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/warehouse.png',
    description: 'نگهداری امن چوب، سنگ و آهن و بیمه کردن آن‌ها در برابر حملات غارتگران.',
    passiveBuffLabel: '+۱٪ بیمه ضدغارت منابع و +۲۵۰۰ سقف انبار در هر سطح',
    baseCost: { food: 90, wood: 150, stone: 130, iron: 50, gold: 0 },
    costMultiplier: 1.31, baseTimeSec: 14, timeMultiplier: 1.26,
    villagePos: { x: 540, y: 342 },
  },
  granary: {
    id: 'granary', name: 'انبار غله', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/granary_era1.png',
    description: 'سیلوی گندم و آذوقه سلطنتی برای حفظ غذای ارتش در زمستان‌ها و حملات غارتگران.',
    passiveBuffLabel: '+۱٪ بیمه ضدغارت غذا و +۳۰۰۰ سقف انبار غذا در هر سطح',
    baseCost: { food: 100, wood: 140, stone: 120, iron: 40, gold: 0 },
    costMultiplier: 1.31, baseTimeSec: 14, timeMultiplier: 1.26,
    villagePos: { x: 682, y: 424 },
  },
  market: {
    id: 'market', name: 'بازار بزرگ', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/market_era1.png',
    description: 'خرید و فروش منابع با طلای کمیاب؛ نرخ فروش همیشه ۳۵٪ ارزان‌تر از خرید است.',
    passiveBuffLabel: '+۱٪ تخفیف کارمزد خرید بازار در هر سطح (حداکثر ۲۵٪)',
    baseCost: { food: 100, wood: 160, stone: 110, iron: 55, gold: 0 },
    costMultiplier: 1.32, baseTimeSec: 16, timeMultiplier: 1.26,
    villagePos: { x: 918, y: 424 },
  },
  infirmary: {
    id: 'infirmary', name: 'طبیب‌خانه', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/infirmary.png',
    description: 'نجات سربازان مجروح جنگ تا سقف ظرفیت و درمان آن‌ها با یک‌سوم منابع و زمان آموزش.',
    passiveBuffLabel: '+۸۰ ظرفیت تخت مجروحین و +۲٪ سرعت درمان در هر سطح',
    baseCost: { food: 120, wood: 120, stone: 130, iron: 60, gold: 0 },
    costMultiplier: 1.32, baseTimeSec: 16, timeMultiplier: 1.26,
    villagePos: { x: 1060, y: 342 },
  },
  infantry_barracks: {
    id: 'infantry_barracks', name: 'پادگان پیاده‌نظام', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/infantry_barracks_era1.png',
    description: 'آموزش پیاده‌نظام پارسی (قوی در برابر سواره‌نظام با +۴۰٪ برتری تاکتیکی).',
    passiveBuffLabel: '+۲٪ سرعت آموزش و +۱٪ دفاع پیاده‌نظام در هر سطح',
    baseCost: { food: 120, wood: 130, stone: 120, iron: 90, gold: 0 },
    costMultiplier: 1.32, baseTimeSec: 16, timeMultiplier: 1.26,
    villagePos: { x: 554, y: 460 },
  },
  stables: {
    id: 'stables', name: 'اصطبل سواره‌نظام', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/stables_era1.png',
    description: 'آموزش سواره‌نظام و اسواران (قوی در برابر کمانداران با +۴۰٪ برتری تاکتیکی).',
    passiveBuffLabel: '+۲٪ سرعت آموزش و +۱٪ حمله سواره‌نظام در هر سطح',
    baseCost: { food: 160, wood: 140, stone: 110, iron: 90, gold: 0 },
    costMultiplier: 1.33, baseTimeSec: 18, timeMultiplier: 1.27,
    villagePos: { x: 690, y: 502 },
  },
  siege_workshop: {
    id: 'siege_workshop', name: 'کارگاه محاصره و فیل‌خانه', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/siege_workshop_era1.png',
    description: 'ساخت دژکوب، منجنیق آتشین و فیل جنگی برای شکستن دیوار دشمنان در نبردها.',
    passiveBuffLabel: '+۲٪ قدرت تخریب دیوار محاصره در هر سطح',
    baseCost: { food: 140, wood: 180, stone: 150, iron: 120, gold: 0 },
    costMultiplier: 1.34, baseTimeSec: 20, timeMultiplier: 1.28,
    villagePos: { x: 910, y: 502 },
  },
  archery_range: {
    id: 'archery_range', name: 'تیراندازخانه', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/archery_range.png',
    description: 'آموزش کمانداران ایرانی (قوی در برابر پیاده‌نظام با +۴۰٪ برتری تاکتیکی).',
    passiveBuffLabel: '+۲٪ سرعت آموزش و +۱٪ حمله کمانداران در هر سطح',
    baseCost: { food: 110, wood: 160, stone: 100, iron: 80, gold: 0 },
    costMultiplier: 1.32, baseTimeSec: 16, timeMultiplier: 1.26,
    villagePos: { x: 1046, y: 460 },
  },
  wall: {
    id: 'wall', name: 'دیوار دفاعی', zone: 'inner', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/wall_era1.png',
    description: 'حصار و دروازه مستحکم شهر در برابر حملات غارتگران؛ معماری آن با هر عصر متحول می‌شود.',
    passiveBuffLabel: '+۲٪ دفاع پادگان شهر در هر سطح (+۲۰٪ دفاع بیشتر در شب)',
    baseCost: { food: 80, wood: 130, stone: 220, iron: 90, gold: 0 },
    costMultiplier: 1.35, baseTimeSec: 18, timeMultiplier: 1.28,
    villagePos: { x: 800, y: 582 },
  },

  // ===== 8 OUTER CASTLE FIXED SLOTS =====
  hunting_lodge: {
    id: 'hunting_lodge', name: 'شکارگاه', zone: 'outer', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/hunting_lodge.png',
    description: 'تولید غذای مداوم و افزایش سقف جمعیت مجاز ارتش شما.',
    passiveBuffLabel: '+۴۵ غذا در ساعت و +۳۵ سقف جمعیت ارتش در هر سطح',
    baseCost: { food: 40, wood: 90, stone: 60, iron: 20, gold: 0 },
    costMultiplier: 1.29, baseTimeSec: 10, timeMultiplier: 1.24,
    produces: 'food', baseProductionPerHour: 115, foodSupplyPerLevel: 35,
    villagePos: { x: 368, y: 128 },
  },
  pasture: {
    id: 'pasture', name: 'دامداری', zone: 'outer', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/pasture.png',
    description: 'پرورش دام برای تأمین آذوقه شهر و بالا بردن سقف نیروی ارتش.',
    passiveBuffLabel: '+۵۵ غذا در ساعت و +۴۵ سقف جمعیت ارتش در هر سطح',
    baseCost: { food: 50, wood: 100, stone: 70, iron: 25, gold: 0 },
    costMultiplier: 1.29, baseTimeSec: 12, timeMultiplier: 1.24,
    produces: 'food', baseProductionPerHour: 130, foodSupplyPerLevel: 45,
    villagePos: { x: 258, y: 304 },
  },
  farm_north: {
    id: 'farm_north', name: 'مزرعه گندم شمالی', zone: 'outer', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/farm_north.png',
    description: 'مزرعه اصلی گندم که غذای ارتش و سقف جمعیت سپاه را تأمین می‌کند.',
    passiveBuffLabel: '+۶۵ غذا در ساعت و +۵۵ سقف جمعیت ارتش در هر سطح',
    baseCost: { food: 60, wood: 110, stone: 80, iron: 30, gold: 0 },
    costMultiplier: 1.3, baseTimeSec: 13, timeMultiplier: 1.25,
    produces: 'food', baseProductionPerHour: 150, foodSupplyPerLevel: 55,
    villagePos: { x: 252, y: 506 },
  },
  farm_south: {
    id: 'farm_south', name: 'باغستان جنوبی', zone: 'outer', maxLevel: 40, unlockCitadelLevel: 3,
    image: './assets/buildings/farm_south.png',
    description: 'باغ‌های پربار جنوب برای پشتیبانی از لشکرهای بزرگ در اعصار بالاتر.',
    passiveBuffLabel: '+۷۵ غذا در ساعت و +۶۵ سقف جمعیت ارتش در هر سطح',
    baseCost: { food: 80, wood: 130, stone: 95, iron: 35, gold: 0 },
    costMultiplier: 1.3, baseTimeSec: 15, timeMultiplier: 1.25,
    produces: 'food', baseProductionPerHour: 170, foodSupplyPerLevel: 65,
    villagePos: { x: 358, y: 824 },
  },
  lumber_mill: {
    id: 'lumber_mill', name: 'کارگاه چوب‌بری', zone: 'outer', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/lumber_mill.png',
    description: 'تولید چوب برای ساخت ساختمان‌ها، کمانداران و ادوات محاصره.',
    passiveBuffLabel: '+۶۰ چوب در ساعت در هر سطح (رشد تصاعدی)',
    baseCost: { food: 70, wood: 60, stone: 80, iron: 25, gold: 0 },
    costMultiplier: 1.29, baseTimeSec: 12, timeMultiplier: 1.24,
    produces: 'wood', baseProductionPerHour: 135,
    villagePos: { x: 1156, y: 152 },
  },
  quarry: {
    id: 'quarry', name: 'معدن سنگ', zone: 'outer', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/quarry.png',
    description: 'استخراج سنگ برای ارتقای ارگ، دیوارها و بناهای دفاعی قلعه.',
    passiveBuffLabel: '+۵۵ سنگ در ساعت در هر سطح (رشد تصاعدی)',
    baseCost: { food: 75, wood: 100, stone: 60, iron: 35, gold: 0 },
    costMultiplier: 1.3, baseTimeSec: 13, timeMultiplier: 1.25,
    produces: 'stone', baseProductionPerHour: 125,
    villagePos: { x: 1345, y: 286 },
  },
  iron_mine: {
    id: 'iron_mine', name: 'معدن آهن', zone: 'outer', maxLevel: 40, unlockCitadelLevel: 1,
    image: './assets/buildings/iron_mine.png',
    description: 'استخراج سنگ آهن برای آموزش سربازان، پژوهش‌ها و آزادسازی سرداران.',
    passiveBuffLabel: '+۴۵ آهن در ساعت در هر سطح (رشد تصاعدی)',
    baseCost: { food: 90, wood: 110, stone: 110, iron: 45, gold: 0 },
    costMultiplier: 1.31, baseTimeSec: 15, timeMultiplier: 1.25,
    produces: 'iron', baseProductionPerHour: 100,
    villagePos: { x: 1358, y: 434 },
  },
  gold_mint: {
    id: 'gold_mint', name: 'ضرابخانه طلا', zone: 'outer', maxLevel: 40, unlockCitadelLevel: 11,
    image: './assets/buildings/gold_mint.png',
    description: 'تولید اندک اما پایدار سکه طلای کمیاب؛ از عصر دوم (ارگ سطح ۱۱) باز می‌شود.',
    passiveBuffLabel: '+۱.۵ طلا در ساعت در هر سطح (بسیار کمیاب)',
    baseCost: { food: 650, wood: 900, stone: 1200, iron: 800, gold: 10 },
    costMultiplier: 1.42, baseTimeSec: 40, timeMultiplier: 1.32,
    produces: 'gold', baseProductionPerHour: 2.5,
    villagePos: { x: 1212, y: 558 },
  },
};

export const INNER_BUILDING_IDS: BuildingId[] = Object.values(BUILDINGS)
  .filter((b) => b.zone === 'inner')
  .map((b) => b.id);

export const OUTER_BUILDING_IDS: BuildingId[] = Object.values(BUILDINGS)
  .filter((b) => b.zone === 'outer')
  .map((b) => b.id);

export const ALL_NON_CITADEL_IDS: BuildingId[] = (Object.keys(BUILDINGS) as BuildingId[]).filter(
  (id) => id !== 'citadel'
);

export const FOOD_SLOT_IDS: BuildingId[] = ['hunting_lodge', 'pasture', 'farm_north', 'farm_south'];

// ===== DIVERSE, NON-REPETITIVE CITADEL PREREQUISITES (Lv 2..40) =====
const CITADEL_PREREQ_ROTATION: BuildingId[][] = [
  ['wall'], // Lv 2: Wall max (1)
  ['granary', 'farm_north'], // Lv 3: Granary & Wheat Farm max (2)
  ['academy', 'warehouse'], // Lv 4: Academy & Warehouse max (3)
  ['infirmary', 'infantry_barracks'], // Lv 5: Infirmary & Infantry Barracks max (4)
  ['market', 'quarry'], // Lv 6: Market & Quarry max (5)
  ['court', 'archery_range'], // Lv 7: Royal Court & Archery max (6)
  ['stables', 'iron_mine'], // Lv 8: Stables & Iron Mine max (7)
  ['siege_workshop', 'lumber_mill'], // Lv 9: Siege Workshop & Lumber Mill max (8)
  ['wall', 'academy', 'infirmary'], // Lv 10: Fortification & Wisdom push (9)
  ['wall', 'court', 'granary'], // Lv 11 (Era 2 Gate): Max 10
];

export function getCitadelPrerequisites(targetLevel: number): { buildingId: BuildingId; level: number }[] {
  if (targetLevel <= 1) return [];
  const maxAllowed = targetLevel - 1;

  // FINAL LEVEL 40 REQUIREMENT: ALL 19 other inner & outer buildings MUST be at Max Level (39)!
  if (targetLevel === MAX_CITADEL_LEVEL) {
    return ALL_NON_CITADEL_IDS.map((buildingId) => ({ buildingId, level: maxAllowed }));
  }

  // Diverse rotating challenges for levels 2..39
  const patternIndex = (targetLevel - 2) % CITADEL_PREREQ_ROTATION.length;
  const chosen = [...CITADEL_PREREQ_ROTATION[patternIndex]];

  // On Era milestones (21, 31) also include Gold Mint + Royal Court for true empire readiness
  if (targetLevel === 21 || targetLevel === 31) {
    if (!chosen.includes('court')) chosen.push('court');
    if (!chosen.includes('gold_mint')) chosen.push('gold_mint');
  } else if (targetLevel >= 14 && targetLevel % 5 === 0) {
    chosen.push('farm_south');
  }

  return chosen
    .filter((id) => maxAllowed >= BUILDINGS[id].unlockCitadelLevel)
    .map((buildingId) => ({ buildingId, level: maxAllowed }));
}

// ===== 16 TROOPS (Trained ONLY with Main Resources + Academy Research; Gold for High-Tier Era 3/4 Elites!) =====
export const TROOPS: Record<TroopId, TroopDefinition> = {
  infantry_1: {
    id: 'infantry_1', name: 'نیزه‌دار مادی', category: 'infantry', barracksId: 'infantry_barracks', era: 1,
    requiredResearch: 'tech_infantry_1',
    trainCost: { food: 26, wood: 18, stone: 0, iron: 12, gold: 0 }, trainTimeSec: 5,
    foodSupply: 1, attack: 12, defense: 16, siegePower: 1, image: './assets/troops/infantry_1.png',
    description: 'پیاده‌نظام خط مقدم ماد؛ +۴۰٪ قدرت بیشتر در برابر سواره‌نظام دشمن.',
  },
  infantry_2: {
    id: 'infantry_2', name: 'گارد جاویدان', category: 'infantry', barracksId: 'infantry_barracks', era: 2,
    requiredResearch: 'tech_infantry_2',
    trainCost: { food: 65, wood: 35, stone: 0, iron: 42, gold: 0 }, trainTimeSec: 11,
    foodSupply: 2, attack: 30, defense: 38, siegePower: 2, image: './assets/troops/infantry_2.png',
    description: 'سپاه نخبه هخامنشی با استقامت بالا و برتری +۴۰٪ در برابر سواره‌نظام.',
  },
  infantry_3: {
    id: 'infantry_3', name: 'شمشیرزن اشکانی', category: 'infantry', barracksId: 'infantry_barracks', era: 3,
    requiredResearch: 'tech_infantry_3',
    trainCost: { food: 130, wood: 55, stone: 0, iron: 95, gold: 0.2 }, trainTimeSec: 18,
    foodSupply: 2, attack: 64, defense: 72, siegePower: 3, image: './assets/troops/infantry_3.png',
    description: 'جنگجویان نزدیک‌رزم پارت؛ شکارچی سواره‌نظام و ستون دفاعی شهر.',
  },
  infantry_4: {
    id: 'infantry_4', name: 'پیاده‌نظام سنگین ساسانی', category: 'infantry', barracksId: 'infantry_barracks', era: 4,
    requiredResearch: 'tech_infantry_4',
    trainCost: { food: 250, wood: 80, stone: 0, iron: 175, gold: 0.5 }, trainTimeSec: 28,
    foodSupply: 3, attack: 125, defense: 150, siegePower: 5, image: './assets/troops/infantry_4.png',
    description: 'سنگین‌اسلحه‌های شکست‌ناپذیر تیسفون با زره فولادی کامل.',
  },
  archer_1: {
    id: 'archer_1', name: 'کماندار کوهستان', category: 'archer', barracksId: 'archery_range', era: 1,
    requiredResearch: 'tech_archer_1',
    trainCost: { food: 24, wood: 26, stone: 0, iron: 10, gold: 0 }, trainTimeSec: 5,
    foodSupply: 1, attack: 17, defense: 9, siegePower: 1, image: './assets/troops/archer_1.png',
    description: 'تیراندازان تیزبین؛ +۴۰٪ قدرت بیشتر در برابر پیاده‌نظام دشمن.',
  },
  archer_2: {
    id: 'archer_2', name: 'کماندار پارسی', category: 'archer', barracksId: 'archery_range', era: 2,
    requiredResearch: 'tech_archer_2',
    trainCost: { food: 56, wood: 58, stone: 0, iron: 32, gold: 0 }, trainTimeSec: 10,
    foodSupply: 1, attack: 39, defense: 20, siegePower: 2, image: './assets/troops/archer_2.png',
    description: 'رگبار بی‌امان تیرهای پارسی؛ کابوس صفوف پیاده‌نظام دشمن.',
  },
  archer_3: {
    id: 'archer_3', name: 'تیرانداز کمان‌دار اشکانی', category: 'archer', barracksId: 'archery_range', era: 3,
    requiredResearch: 'tech_archer_3',
    trainCost: { food: 115, wood: 110, stone: 0, iron: 72, gold: 0.2 }, trainTimeSec: 17,
    foodSupply: 2, attack: 82, defense: 42, siegePower: 3, image: './assets/troops/archer_3.png',
    description: 'تیراندازان زره‌شکاف برای درهم کوبیدن سپرهای پیاده‌نظام سنگین.',
  },
  archer_4: {
    id: 'archer_4', name: 'کماندار نخبه ساسانی', category: 'archer', barracksId: 'archery_range', era: 4,
    requiredResearch: 'tech_archer_4',
    trainCost: { food: 220, wood: 185, stone: 0, iron: 130, gold: 0.5 }, trainTimeSec: 26,
    foodSupply: 2, attack: 168, defense: 84, siegePower: 6, image: './assets/troops/archer_4.png',
    description: 'نخبگان کماندار دربار انوشیروان با تیرهای آتش‌زا و دقت مرگبار.',
  },
  cavalry_1: {
    id: 'cavalry_1', name: 'سوارکار چابک مادی', category: 'cavalry', barracksId: 'stables', era: 1,
    requiredResearch: 'tech_cavalry_1',
    trainCost: { food: 54, wood: 30, stone: 0, iron: 26, gold: 0 }, trainTimeSec: 8,
    foodSupply: 2, attack: 26, defense: 19, siegePower: 2, image: './assets/troops/cavalry_1.png',
    description: 'سواران سریع دشت نیسا؛ +۴۰٪ قدرت بیشتر در برابر کمانداران دشمن.',
  },
  cavalry_2: {
    id: 'cavalry_2', name: 'گردونه‌ران هخامنشی', category: 'cavalry', barracksId: 'stables', era: 2,
    requiredResearch: 'tech_cavalry_2',
    trainCost: { food: 135, wood: 90, stone: 0, iron: 72, gold: 0 }, trainTimeSec: 16,
    foodSupply: 3, attack: 62, defense: 46, siegePower: 4, image: './assets/troops/cavalry_2.png',
    description: 'ارابه‌های جنگی داس‌دار با +۴۰٪ برتری در برابر کمانداران دشمن.',
  },
  cavalry_3: {
    id: 'cavalry_3', name: 'کماندار سوارکار اشکانی', category: 'cavalry', barracksId: 'stables', era: 3,
    requiredResearch: 'tech_cavalry_3',
    trainCost: { food: 225, wood: 135, stone: 0, iron: 120, gold: 0.3 }, trainTimeSec: 24,
    foodSupply: 3, attack: 128, defense: 92, siegePower: 6, image: './assets/troops/cavalry_3.png',
    description: 'استادان تاکتیک تیراندازی پارتی؛ مرگبار در برابر کمانداران و جناحین.',
  },
  cavalry_4: {
    id: 'cavalry_4', name: 'اسواران زره‌پوش ساسانی', category: 'cavalry', barracksId: 'stables', era: 4,
    requiredResearch: 'tech_cavalry_4',
    trainCost: { food: 390, wood: 160, stone: 0, iron: 265, gold: 0.8 }, trainTimeSec: 36,
    foodSupply: 4, attack: 255, defense: 210, siegePower: 10, image: './assets/troops/cavalry_4.png',
    description: 'شوالیه‌های آهنین ایران باستان؛ قدرتمندترین سواره‌نظام تاریخ.',
  },
  siege_1: {
    id: 'siege_1', name: 'دژکوب چوبی', category: 'siege', barracksId: 'siege_workshop', era: 1,
    requiredResearch: 'tech_siege_1',
    trainCost: { food: 65, wood: 110, stone: 35, iron: 42, gold: 0 }, trainTimeSec: 14,
    foodSupply: 3, attack: 24, defense: 28, siegePower: 38, image: './assets/troops/siege_1.png',
    description: 'ضروری برای شکستن دروازه و خنثی کردن باف +۵۰٪ دیوار دشمن.',
  },
  siege_2: {
    id: 'siege_2', name: 'برج محاصره هخامنشی', category: 'siege', barracksId: 'siege_workshop', era: 2,
    requiredResearch: 'tech_siege_2',
    trainCost: { food: 145, wood: 210, stone: 75, iron: 95, gold: 0 }, trainTimeSec: 24,
    foodSupply: 4, attack: 58, defense: 75, siegePower: 95, image: './assets/troops/siege_2.png',
    description: 'برج متحرک زره‌پوش برای فتح دژهای سنگی مستحکم.',
  },
  siege_3: {
    id: 'siege_3', name: 'منجنیق آتشین', category: 'siege', barracksId: 'siege_workshop', era: 3,
    requiredResearch: 'tech_siege_3',
    trainCost: { food: 240, wood: 350, stone: 170, iron: 170, gold: 0.5 }, trainTimeSec: 34,
    foodSupply: 5, attack: 145, defense: 90, siegePower: 220, image: './assets/troops/siege_3.png',
    description: 'پرتاب گوی‌های آتشین نفتی برای ویران کردن برج و باروی دشمن.',
  },
  siege_4: {
    id: 'siege_4', name: 'فیل جنگی ساسانی', category: 'siege', barracksId: 'siege_workshop', era: 4,
    requiredResearch: 'tech_siege_4',
    trainCost: { food: 540, wood: 410, stone: 180, iron: 360, gold: 1.2 }, trainTimeSec: 50,
    foodSupply: 6, attack: 340, defense: 360, siegePower: 460, image: './assets/troops/siege_4.png',
    description: 'غول‌های زره‌پوش ارتش ساسانی با بالاترین قدرت تخریب دیوار و صفوف.',
  },
};

export const TROOP_IDS: TroopId[] = Object.keys(TROOPS) as TroopId[];

// ===== REDESIGNED ACADEMY RESEARCH TREE (2 CLEAR BRANCHES: MILITARY & ECONOMY) =====
export const RESEARCHES: Record<ResearchId, ResearchDefinition> = {
  // === MILITARY BRANCH: 4 Separate Troop-Class Upgrade Researches ===
  tech_mil_infantry: {
    id: 'tech_mil_infantry', name: 'ارتقای تخصصی پیاده‌نظام', branch: 'military', subGroup: 'class_upgrade',
    era: 1, requiredAcademyLevel: 1, maxLevel: 10, targetCategory: 'infantry',
    baseCost: { food: 180, wood: 140, stone: 100, iron: 160, gold: 0 }, baseTimeSec: 22,
    effectDescription: '+۵٪ قدرت حمله و دفاع پیاده‌نظام در هر سطح', bonusPerLevel: 0.05,
  },
  tech_mil_archer: {
    id: 'tech_mil_archer', name: 'ارتقای تخصصی کمانداران', branch: 'military', subGroup: 'class_upgrade',
    era: 1, requiredAcademyLevel: 1, maxLevel: 10, targetCategory: 'archer',
    baseCost: { food: 160, wood: 210, stone: 90, iron: 130, gold: 0 }, baseTimeSec: 22,
    effectDescription: '+۵٪ قدرت حمله و دفاع کمانداران در هر سطح', bonusPerLevel: 0.05,
  },
  tech_mil_cavalry: {
    id: 'tech_mil_cavalry', name: 'ارتقای تخصصی سواره‌نظام', branch: 'military', subGroup: 'class_upgrade',
    era: 1, requiredAcademyLevel: 2, maxLevel: 10, targetCategory: 'cavalry',
    baseCost: { food: 230, wood: 160, stone: 100, iron: 180, gold: 0 }, baseTimeSec: 26,
    effectDescription: '+۵٪ قدرت حمله و دفاع سواره‌نظام در هر سطح', bonusPerLevel: 0.05,
  },
  tech_mil_siege: {
    id: 'tech_mil_siege', name: 'ارتقای تجهیزات محاصره و فیل', branch: 'military', subGroup: 'class_upgrade',
    era: 1, requiredAcademyLevel: 2, maxLevel: 10, targetCategory: 'siege',
    baseCost: { food: 200, wood: 240, stone: 190, iron: 190, gold: 0 }, baseTimeSec: 28,
    effectDescription: '+۶٪ قدرت محاصره و تخریب دیوار تجهیزات محاصره در هر سطح', bonusPerLevel: 0.06,
  },

  // === MILITARY BRANCH: 16 Unit Unlocks ===
  tech_infantry_1: { id: 'tech_infantry_1', name: 'بازگشایی نیزه‌دار مادی', branch: 'military', subGroup: 'unit_unlock', era: 1, requiredAcademyLevel: 1, maxLevel: 1, baseCost: { food: 80, wood: 80, stone: 50, iron: 40, gold: 0 }, baseTimeSec: 10, unlocksTroopId: 'infantry_1', effectDescription: 'باز کردن آموزش نیزه‌دار مادی در پادگان پیاده‌نظام' },
  tech_archer_1: { id: 'tech_archer_1', name: 'بازگشایی کماندار کوهستان', branch: 'military', subGroup: 'unit_unlock', era: 1, requiredAcademyLevel: 1, maxLevel: 1, baseCost: { food: 90, wood: 110, stone: 50, iron: 40, gold: 0 }, baseTimeSec: 12, unlocksTroopId: 'archer_1', effectDescription: 'باز کردن آموزش کماندار کوهستان در تیراندازخانه' },
  tech_cavalry_1: { id: 'tech_cavalry_1', name: 'بازگشایی سوارکار چابک مادی', branch: 'military', subGroup: 'unit_unlock', era: 1, requiredAcademyLevel: 1, maxLevel: 1, baseCost: { food: 140, wood: 110, stone: 70, iron: 65, gold: 0 }, baseTimeSec: 15, unlocksTroopId: 'cavalry_1', effectDescription: 'باز کردن آموزش سوارکار چابک در اصطبل' },
  tech_siege_1: { id: 'tech_siege_1', name: 'بازگشایی دژکوب چوبی', branch: 'military', subGroup: 'unit_unlock', era: 1, requiredAcademyLevel: 2, maxLevel: 1, baseCost: { food: 160, wood: 190, stone: 120, iron: 85, gold: 0 }, baseTimeSec: 20, unlocksTroopId: 'siege_1', effectDescription: 'باز کردن ساخت دژکوب چوبی برای شکستن دیوار دشمن' },
  tech_infantry_2: { id: 'tech_infantry_2', name: 'بازگشایی گارد جاویدان', branch: 'military', subGroup: 'unit_unlock', era: 2, requiredAcademyLevel: 10, maxLevel: 1, baseCost: { food: 900, wood: 800, stone: 600, iron: 700, gold: 0 }, baseTimeSec: 60, unlocksTroopId: 'infantry_2', effectDescription: 'باز کردن آموزش گارد جاویدان هخامنشی' },
  tech_archer_2: { id: 'tech_archer_2', name: 'بازگشایی کماندار پارسی', branch: 'military', subGroup: 'unit_unlock', era: 2, requiredAcademyLevel: 11, maxLevel: 1, baseCost: { food: 950, wood: 1100, stone: 600, iron: 650, gold: 0 }, baseTimeSec: 65, unlocksTroopId: 'archer_2', effectDescription: 'باز کردن آموزش کماندار پارسی' },
  tech_cavalry_2: { id: 'tech_cavalry_2', name: 'بازگشایی گردونه‌ران هخامنشی', branch: 'military', subGroup: 'unit_unlock', era: 2, requiredAcademyLevel: 12, maxLevel: 1, baseCost: { food: 1200, wood: 1300, stone: 750, iron: 900, gold: 0 }, baseTimeSec: 80, unlocksTroopId: 'cavalry_2', effectDescription: 'باز کردن آموزش گردونه‌ران داس‌دار' },
  tech_siege_2: { id: 'tech_siege_2', name: 'بازگشایی برج محاصره', branch: 'military', subGroup: 'unit_unlock', era: 2, requiredAcademyLevel: 13, maxLevel: 1, baseCost: { food: 1350, wood: 1650, stone: 1000, iron: 1050, gold: 0 }, baseTimeSec: 95, unlocksTroopId: 'siege_2', effectDescription: 'باز کردن آموزش برج محاصره هخامنشی' },
  tech_infantry_3: { id: 'tech_infantry_3', name: 'بازگشایی شمشیرزن اشکانی', branch: 'military', subGroup: 'unit_unlock', era: 3, requiredAcademyLevel: 19, maxLevel: 1, baseCost: { food: 4200, wood: 3600, stone: 2800, iron: 4100, gold: 0 }, baseTimeSec: 180, unlocksTroopId: 'infantry_3', effectDescription: 'باز کردن آموزش شمشیرزن اشکانی' },
  tech_archer_3: { id: 'tech_archer_3', name: 'بازگشایی تیرانداز اشکانی', branch: 'military', subGroup: 'unit_unlock', era: 3, requiredAcademyLevel: 20, maxLevel: 1, baseCost: { food: 4500, wood: 4800, stone: 2800, iron: 3900, gold: 0 }, baseTimeSec: 195, unlocksTroopId: 'archer_3', effectDescription: 'باز کردن آموزش تیرانداز کمان‌دار اشکانی' },
  tech_cavalry_3: { id: 'tech_cavalry_3', name: 'بازگشایی کماندار سوارکار', branch: 'military', subGroup: 'unit_unlock', era: 3, requiredAcademyLevel: 21, maxLevel: 1, baseCost: { food: 5500, wood: 5200, stone: 3400, iron: 4900, gold: 0 }, baseTimeSec: 220, unlocksTroopId: 'cavalry_3', effectDescription: 'باز کردن آموزش کماندار سوارکار اشکانی' },
  tech_siege_3: { id: 'tech_siege_3', name: 'بازگشایی منجنیق آتشین', branch: 'military', subGroup: 'unit_unlock', era: 3, requiredAcademyLevel: 22, maxLevel: 1, baseCost: { food: 6000, wood: 6800, stone: 4500, iron: 5400, gold: 0 }, baseTimeSec: 260, unlocksTroopId: 'siege_3', effectDescription: 'باز کردن آموزش منجنیق آتشین' },
  tech_infantry_4: { id: 'tech_infantry_4', name: 'بازگشایی پیاده سنگین ساسانی', branch: 'military', subGroup: 'unit_unlock', era: 4, requiredAcademyLevel: 28, maxLevel: 1, baseCost: { food: 16000, wood: 14000, stone: 12000, iron: 18500, gold: 0 }, baseTimeSec: 420, unlocksTroopId: 'infantry_4', effectDescription: 'باز کردن آموزش پیاده‌نظام سنگین ساسانی' },
  tech_archer_4: { id: 'tech_archer_4', name: 'بازگشایی کماندار نخبه ساسانی', branch: 'military', subGroup: 'unit_unlock', era: 4, requiredAcademyLevel: 29, maxLevel: 1, baseCost: { food: 17000, wood: 18000, stone: 12000, iron: 17500, gold: 0 }, baseTimeSec: 450, unlocksTroopId: 'archer_4', effectDescription: 'باز کردن آموزش کماندار نخبه ساسانی' },
  tech_cavalry_4: { id: 'tech_cavalry_4', name: 'بازگشایی اسواران زره‌پوش', branch: 'military', subGroup: 'unit_unlock', era: 4, requiredAcademyLevel: 30, maxLevel: 1, baseCost: { food: 22000, wood: 19000, stone: 14000, iron: 24000, gold: 0 }, baseTimeSec: 520, unlocksTroopId: 'cavalry_4', effectDescription: 'باز کردن آموزش اسواران زره‌پوش ساسانی' },
  tech_siege_4: { id: 'tech_siege_4', name: 'بازگشایی فیل جنگی ساسانی', branch: 'military', subGroup: 'unit_unlock', era: 4, requiredAcademyLevel: 31, maxLevel: 1, baseCost: { food: 28000, wood: 24000, stone: 18000, iron: 26000, gold: 0 }, baseTimeSec: 600, unlocksTroopId: 'siege_4', effectDescription: 'باز کردن آموزش فیل جنگی ساسانی' },

  // === ECONOMY BRANCH: 5 Separate Dedicated Resource & Storage Researches ===
  tech_eco_food: {
    id: 'tech_eco_food', name: 'افزایش تولید غذا و قنات', branch: 'economy', subGroup: 'resource_upgrade',
    era: 1, requiredAcademyLevel: 1, maxLevel: 10,
    baseCost: { food: 140, wood: 130, stone: 110, iron: 50, gold: 0 }, baseTimeSec: 18,
    effectDescription: '+۶٪ تولید غذا در مزارع، دامداری و شکارگاه در هر سطح', bonusPerLevel: 0.06,
  },
  tech_eco_stone: {
    id: 'tech_eco_stone', name: 'افزایش استخراج سنگ', branch: 'economy', subGroup: 'resource_upgrade',
    era: 1, requiredAcademyLevel: 1, maxLevel: 10,
    baseCost: { food: 130, wood: 160, stone: 150, iron: 65, gold: 0 }, baseTimeSec: 20,
    effectDescription: '+۶٪ تولید معدن سنگ در هر سطح', bonusPerLevel: 0.06,
  },
  tech_eco_iron: {
    id: 'tech_eco_iron', name: 'افزایش استخراج آهن', branch: 'economy', subGroup: 'resource_upgrade',
    era: 1, requiredAcademyLevel: 1, maxLevel: 10,
    baseCost: { food: 150, wood: 140, stone: 140, iron: 130, gold: 0 }, baseTimeSec: 22,
    effectDescription: '+۶٪ تولید معدن آهن در هر سطح', bonusPerLevel: 0.06,
  },
  tech_eco_wood: {
    id: 'tech_eco_wood', name: 'افزایش برش چوب و جنگل‌بانی', branch: 'economy', subGroup: 'resource_upgrade',
    era: 1, requiredAcademyLevel: 1, maxLevel: 10,
    baseCost: { food: 130, wood: 120, stone: 130, iron: 60, gold: 0 }, baseTimeSec: 18,
    effectDescription: '+۶٪ تولید کارگاه چوب‌بری در هر سطح', bonusPerLevel: 0.06,
  },
  tech_eco_storage: {
    id: 'tech_eco_storage', name: 'افزایش ظرفیت انبارها', branch: 'economy', subGroup: 'resource_upgrade',
    era: 1, requiredAcademyLevel: 2, maxLevel: 10,
    baseCost: { food: 180, wood: 210, stone: 210, iron: 90, gold: 0 }, baseTimeSec: 24,
    effectDescription: '+۸٪ ظرفیت سقف انبار منابع و انبار غله در هر سطح', bonusPerLevel: 0.08,
  },
};

export const RESEARCH_IDS: ResearchId[] = Object.keys(RESEARCHES) as ResearchId[];

export const SEASONS: Record<SeasonId, SeasonDefinition> = {
  spring: {
    id: 'spring', name: 'بهار', durationHours: 3, badgeColor: '#22C55E',
    skyOverlay: 'radial-gradient(circle at 50% 0%, rgba(34, 197, 94, 0.10), transparent 62%)',
    summary: 'گذار تدریجی به روزهای بلند (~۷ دقیقه روز / ۴ دقیقه شب)؛ +۲۵٪ غذا و +۱۰٪ هزینه ساخت‌وساز.',
    dayMinutes: 7, nightMinutes: 4,
    modifiers: { foodProdMult: 1.25, buildCostMult: 1.1, miningAndBuildSpeedMult: 1.0, troopFoodUpkeepMult: 1.0, marketValueMult: 1.0, siegePowerMult: 1.0, wallDefenseMult: 1.0, cavalryAttackMult: 1.0 },
    effectsList: [{ label: '+۲۵٪ تولید غذا', positive: true }, { label: '+۱۰٪ هزینه ساخت‌وساز', positive: false }, { label: 'چرخه ۱۱ دقیقه‌ای: ~۷ دقیقه روز / ۴ دقیقه شب', positive: true }],
  },
  summer: {
    id: 'summer', name: 'تابستان', durationHours: 3, badgeColor: '#F59E0B',
    skyOverlay: 'radial-gradient(circle at 50% 0%, rgba(245, 158, 11, 0.12), transparent 62%)',
    summary: 'اوج تابستان (۸ دقیقه روز / ۳ دقیقه شب)؛ شتاب +۲۰٪ معادن و ساخت‌وساز، +۱۵٪ مصرف غذای سپاه.',
    dayMinutes: 8, nightMinutes: 3,
    modifiers: { foodProdMult: 1.0, buildCostMult: 1.0, miningAndBuildSpeedMult: 1.2, troopFoodUpkeepMult: 1.15, marketValueMult: 1.0, siegePowerMult: 1.0, wallDefenseMult: 1.0, cavalryAttackMult: 1.0 },
    effectsList: [{ label: '+۲۰٪ سرعت معدن و ساخت', positive: true }, { label: '+۱۵٪ مصرف غذای ارتش', positive: false }, { label: 'اوج روشنایی: ۸ دقیقه روز / ۳ دقیقه شب', positive: true }],
  },
  autumn: {
    id: 'autumn', name: 'پاییز', durationHours: 3, badgeColor: '#EA580C',
    skyOverlay: 'radial-gradient(circle at 50% 0%, rgba(234, 88, 12, 0.12), transparent 62%)',
    summary: 'گذار تدریجی به شب‌های بلندتر (~۷ دقیقه روز / ۴ دقیقه شب)؛ +۲۰٪ سود بازار و -۱۵٪ قدرت محاصره.',
    dayMinutes: 7, nightMinutes: 4,
    modifiers: { foodProdMult: 1.0, buildCostMult: 1.0, miningAndBuildSpeedMult: 1.0, troopFoodUpkeepMult: 1.0, marketValueMult: 1.2, siegePowerMult: 0.85, wallDefenseMult: 1.0, cavalryAttackMult: 1.0 },
    effectsList: [{ label: '+۲۰٪ سود معاملات بازار', positive: true }, { label: '-۱۵٪ قدرت محاصره', positive: false }, { label: 'چرخه ۱۱ دقیقه‌ای: ~۷ دقیقه روز / ۴ دقیقه شب', positive: false }],
  },
  winter: {
    id: 'winter', name: 'زمستان', durationHours: 3, badgeColor: '#38BDF8',
    skyOverlay: 'radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.18), transparent 62%)',
    summary: 'اوج زمستان (۶ دقیقه روز / ۵ دقیقه شب)؛ دیوارهای استوارتر و کاهش تولید غذا و حمله سواره.',
    dayMinutes: 6, nightMinutes: 5,
    modifiers: { foodProdMult: 0.7, buildCostMult: 1.0, miningAndBuildSpeedMult: 1.0, troopFoodUpkeepMult: 1.0, marketValueMult: 1.0, siegePowerMult: 1.0, wallDefenseMult: 1.2, cavalryAttackMult: 0.75 },
    effectsList: [{ label: 'اوج زمستان: ۶ دقیقه روز / ۵ دقیقه شب', positive: false }, { label: '+۲۰٪ دفاع دیوارها', positive: true }, { label: '-۲۵٪ حمله سواره', positive: false }, { label: '-۳۰٪ تولید غذا', positive: false }],
  },
};

export const SEASON_ORDER: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];

export const GOVERNANCE_STYLES: Record<GovernanceStyle, GovernanceDefinition> = {
  just: {
    id: 'just', name: 'پادشاه دادگر', subtitle: 'تمرکز بر قدرت رزمی ارتش و روحیه بالای سربازان',
    troopCombatMult: 1.15, resourceProdMult: 0.85, trainingSpeedMult: 1.0,
    pros: ['+۱۵٪ قدرت حمله و دفاع تمامی نیروها'], cons: ['-۱۵٪ سرعت تولید منابع'],
  },
  strict: {
    id: 'strict', name: 'پادشاه سخت‌گیر', subtitle: 'تمرکز حداکثری بر مالیات، مزارع و معادن',
    troopCombatMult: 0.85, resourceProdMult: 1.2, trainingSpeedMult: 0.85,
    pros: ['+۲۰٪ تولید تمامی منابع قلعه'], cons: ['-۱۵٪ قدرت رزمی نیروها و کاهش سرعت آموزش'],
  },
};

export const ECONOMIC_DILEMMAS: EconomicDilemma[] = [
  {
    id: 'silk_caravan', title: 'کاروان ابریشم جاده شاهی', sender: 'وزیر خزانه‌داری',
    description: 'کاروانی بزرگ از بازرگانان به دروازه شهر رسیده است. می‌توانیم مصالح بگیریم یا با اهدای غذا، سکه طلا به دست آوریم.',
    options: [
      { id: 'tax', label: 'دریافت عوارض مصالح (+۴۲۰ سنگ و +۳۲۰ آهن)', outcomeText: 'کاروان عوارض خود را با شمش آهن و سنگ پرداخت کرد.', resourceDelta: { stone: 420, iron: 320 } },
      { id: 'trade_gold', label: 'معامله غذا در برابر طلا (-۴۰۰ غذا، +۱۴ طلا)', outcomeText: 'بازرگانان ۱۴ سکه طلای ناب به خزانه تقدیم کردند.', resourceDelta: { food: -400, gold: 14 } },
    ],
  },
  {
    id: 'qanat_repair', title: 'ترمیم قنات‌های دشت', sender: 'معمار باشی',
    description: 'بخشی از قنات‌های آبیاری مزارع ریزش کرده است. با خرج چوب و سنگ می‌توانید برداشت غذای شهر را دوچندان کنید.',
    options: [
      { id: 'repair', label: 'ترمیم فوری قنات (-۲۵۰ چوب و -۲۵۰ سنگ، +۹۵۰ غذا)', outcomeText: 'آب به مزارع بازگشت و انبار غله پر از گندم شد.', resourceDelta: { wood: -250, stone: -250, food: 950 } },
      { id: 'ration', label: 'صرفه‌جویی و جمع‌آوری الوار (+۳۲۰ چوب)', outcomeText: 'کارگران الوار تازه‌ای به انبار آوردند.', resourceDelta: { wood: 320 } },
    ],
  },
  {
    id: 'miners_guild', title: 'پیشنهاد صنف معدن‌کاران', sender: 'سرپرست معادن',
    description: 'رگه غنی سنگ آهن در زاگرس پیدا شده است؛ می‌توانید خوراک کارگران را بدهید یا امتیاز استخراج را به طلا بفروشید.',
    options: [
      { id: 'fund', label: 'تأمین خوراک معدن‌کاران (-۳۵۰ غذا، +۵۸۰ آهن)', outcomeText: 'انبار منابع پر از شمش آهن ناب شد.', resourceDelta: { food: -350, iron: 580 } },
      { id: 'decline', label: 'فروش امتیاز موقت به تجار (+۱۰ طلا)', outcomeText: 'تجار ۱۰ سکه طلا به خزانه واریز کردند.', resourceDelta: { gold: 10 } },
    ],
  },
];

export const GOLD_PACKS: GoldPack[] = [
  { id: 'pack_50', sku: 'gold_50', title: 'کیسه ۵۰ سکه طلا', goldAmount: 50, priceToman: '۲۹,۰۰۰ تومان' },
  { id: 'pack_180', sku: 'gold_180', title: 'صندوقچه ۱۸۰ سکه طلا', goldAmount: 180, priceToman: '۷۹,۰۰۰ تومان', bonusLabel: 'به‌صرفه' },
  {
    id: 'pack_royal_seal', sku: 'royal_seal_bundle', title: 'مهر سلطنتی (حذف تبلیغات + ۱۰۰ طلا)',
    subtitle: 'حذف دائمی تبلیغات + ۱۰۰ طلا + ۱۰٪ افزایش ظرفیت انبارها',
    goldAmount: 100, priceToman: '۹۹,۰۰۰ تومان', bonusLabel: 'پیشنهاد ویژه', grantsRoyalSeal: true,
  },
  { id: 'pack_500', sku: 'gold_500', title: 'خزانه ۵۰۰ سکه طلا', goldAmount: 500, priceToman: '۱۹۹,۰۰۰ تومان', bonusLabel: 'محبوب' },
  { id: 'pack_1500', sku: 'gold_1500', title: 'گنجینه ۱,۵۰۰ سکه طلا', goldAmount: 1500, priceToman: '۴۹۰,۰۰۰ تومان', bonusLabel: 'بهترین ارزش' },
];

// ===== GUIDED ROYAL KNIGHT TUTORIAL (7 Crisp Steps — No Armory / No Wall Traps) =====
export const TUTORIAL_STEPS: TutorialStepDefinition[] = [
  {
    id: 'tut_welcome', order: 1, title: 'درود فرمانروا! به امپراتوری پارس خوش آمدید',
    knightMessage:
      'من شوالیه راهنمای سلطنتی شما هستم. می‌توانید با اسکرول یا پینچ دو انگشتی به هر نقطه از نقشه زوم کنید و با درگ آزادانه در کل قلعه، مزارع غرب و معادن شرق بچرخید. روی هر ساختمان کلیک کنید تا وارد فضای داخلی آن شوید!',
    actionHint: 'دکمه «دریافت پاداش» را بزنید تا هدیه آغاز سلطنت را بگیرید.',
    reward: { food: 300, wood: 300, stone: 250, gold: 12 },
    checkType: 'acknowledge',
  },
  {
    id: 'tut_citadel', order: 2, title: 'گام اول: ارتقای ارگ مرکزی (پیش‌نیازهای متنوع)',
    knightMessage:
      'ارگ مرکزی تا سطح ۴۰ پیش می‌رود و هر سطح آن چالش و پیش‌نیاز متفاوتی دارد (برای سطح ۴۰ باید تمام بناها حداکثر شوند). هم‌اکنون ۱ کارگر دارید و می‌توانید کارگر دوم را با طلا آزاد کنید. حالا ارگ مرکزی را به سطح ۲ ارتقا دهید!',
    actionHint: 'روی «ارگ مرکزی» کلیک کرده و ارتقا به سطح ۲ را شروع کنید.',
    reward: { wood: 380, stone: 380, iron: 220, gold: 12 },
    checkType: 'upgrade_citadel',
  },
  {
    id: 'tut_farm', order: 3, title: 'گام دوم: گسترش مزارع و سقف جمعیت ارتش',
    knightMessage:
      'آفرین! مزارع، دامداری و شکارگاه بیرون قلعه علاوه بر تولید غذا، سقف جمعیت کل ارتش شما را تعیین می‌کنند. روی یکی از مزارع یا شکارگاه غرب قلعه کلیک کنید و آن را به سطح ۲ ارتقا دهید.',
    actionHint: 'یکی از ۴ بنای غذایی بیرون قلعه را به سطح ۲ ارتقا دهید.',
    reward: { food: 400, wood: 320, iron: 180, gold: 10 },
    checkType: 'upgrade_food_slot',
  },
  {
    id: 'tut_academy', order: 4, title: 'گام سوم: دانش‌سرا (تحقیقات نظامی و اقتصادی)',
    knightMessage:
      'در «دانش‌سرا» دو بخش مجزا دارید: بخش نظامی (بازگشایی و ارتقای مجزای پیاده، کماندار، سواره و محاصره) و بخش اقتصادی (افزایش تولید مجزای غذا، سنگ، آهن، چوب و انبار). وارد دانش‌سرا شوید و یک پژوهش شروع کنید!',
    actionHint: 'روی ساختمان دانش‌سرا کلیک کرده و یک تحقیق نظامی یا اقتصادی آغاز کنید.',
    reward: { food: 350, wood: 350, iron: 280, gold: 12 },
    checkType: 'start_research',
  },
  {
    id: 'tut_barracks', order: 5, title: 'گام چهارم: آموزش ارتش و تضاد تاکتیکی +۴۰٪',
    knightMessage:
      'هر زمان پادگانی بیکار باشد علامت آماده آموزش بالای آن می‌بینید. سربازان مستقیماً با منابع اصلی آموزش می‌بینند! به یاد داشته باشید: سواره‌نظام > کماندار > پیاده‌نظام > سواره‌نظام (+۴۰٪ برتری). حالا در یکی از پادگان‌ها سرباز آموزش دهید!',
    actionHint: 'وارد یکی از پادگان‌ها شوید و چند سرباز در صف آموزش بگذارید.',
    reward: { food: 500, iron: 320, gold: 14 },
    checkType: 'train_troop',
  },
  {
    id: 'tut_court', order: 6, title: 'گام پنجم: دیوان‌خانه و ۸۰ سردار تخصصی',
    knightMessage:
      'روی ساختمان باشکوه «دیوان‌خانه» کلیک کنید تا شیوه حکمرانی (دادگر یا سخت‌گیر) را انتخاب کنید و از تالار ۸۰ سردار هم‌تراز، سرداران متخصص پیاده، کماندار، سواره یا محاصره را برای حمله و دفاع منصوب کنید!',
    actionHint: 'وارد دیوان‌خانه شوید و شیوه حکمرانی این عصر را تأیید کنید.',
    reward: { food: 450, stone: 450, gold: 16 },
    checkType: 'choose_governance',
  },
  {
    id: 'tut_campaign', order: 7, title: 'گام پایانی: ۴۰ چالش تاریخی و غارتگران پرغنیمت',
    knightMessage:
      'اکنون آماده فتح ۴۰ چالش تاریخی (۱۰ نبرد در هر عصر) و مقابله با غارتگران آنلاین هستید! پیروزی در دفاع از شهر غنیمت فراوانی از منابع و طلا به شما می‌دهد. وارد بخش «نبردها» شوید و نخستین چالش تاریخی را آغاز کنید!',
    actionHint: 'از نوار پایین وارد «نبردها» شوید و چالش اول را اجرا کنید.',
    reward: { food: 700, wood: 600, stone: 600, iron: 500, gold: 30 },
    checkType: 'play_campaign',
  },
];

export const ERA_ONBOARDING_GUIDES: Record<2 | 3 | 4, EraOnboardingGuide> = {
  2: {
    era: 2, title: 'خوش‌آمدید به عصر هخامنشی! (ارگ سطح ۱۱)',
    knightMessage: 'تبریک فرمانروا! معماری ارگ، دیوارها و نقشه به عصر طلایی کوروش و داریوش متحول شد:',
    highlights: [
      'ضرابخانه طلا در شرق دشت آزاد شد.',
      'نیروهای تراز ۲ (گارد جاویدان، کماندار پارسی، گردونه‌ران، برج محاصره) در دانش‌سرا باز شدند.',
      '۲۰ سردار تخصصی و هم‌تراز عصر هخامنشی در دیوان‌خانه آزاد شدند.',
      '۱۰ چالش تاریخی جدید (لیدیه، بابل، مصر و یونان) در بخش نبردها باز شدند.',
    ],
  },
  3: {
    era: 3, title: 'خوش‌آمدید به عصر اشکانی! (ارگ سطح ۲۱)',
    knightMessage: 'دژهای ایوان‌دار اشکانی برافراشته شدند! اکنون آماده مقابله با لژیون‌های روم هستید:',
    highlights: [
      'نیروهای تراز ۳ (شمشیرزن، کماندار سوارکار اشکانی و منجنیق آتشین) در دانش‌سرا باز شدند.',
      '۲۰ سردار تخصصی عصر اشکانی از جمله سورنا و پاکور اضافه شدند.',
      '۱۰ چالش تاریخی عصر ۳ در برابر سلوکیان و لژیون‌های روم فعال شدند.',
    ],
  },
  4: {
    era: 4, title: 'خوش‌آمدید به اوج تاریخ: عصر ساسانی! (ارگ سطح ۳۱)',
    knightMessage: 'گنبد فیروزه‌ای تیسفون بر فراز امپراتوری شما می‌درخشد:',
    highlights: [
      'نیروهای نهایی تراز ۴: اسواران زره‌پوش ساسانی و فیل جنگی ساسانی آزاد شدند.',
      '۲۰ سردار افسانه‌ای ساسانی (بهرام چوبین، رستم فرخزاد، شهربراز و...) آماده خدمتند.',
      '۱۰ چالش نهایی در برابر بیزانس و هپتالیان + امکان تاج‌گذاری مجدد (Prestige) پس از سطح ۴۰.',
    ],
  },
};

const LEADERBOARD_NAMES = [
  'آرش کمانگیر', 'کیخسرو پارسی', 'شاپور تیسفون', 'آریوبرزن دلیر', 'سورنا حران',
  'داریوش بزرگ', 'رستم زابل', 'بهرام چوبین', 'آرتمیس دریا', 'مهرداد پارت',
  'کورش پاسارگاد', 'خسرو انوشیروان', 'یوتاب زاگرس', 'فرهاد اشکانی', 'بزرگمهر حکیم',
  'کاوه آهنگر', 'فریدون شاه', 'تهمینه سمنگان', 'سیاوش پاک', 'گودرز پهلوان',
  'گیو جنگجو', 'بیژن دلیر', 'پاکور شاهزاده', 'آتوسا شهبانو', 'پوراندخت ایران',
  'شهربراز فاتح', 'مگابیز پارسی', 'بگابوخش ماد', 'هووخشتره کبیر', 'دیاکو زاگرس',
  'سپیتامن سغدی', 'تیرداد ارمنی', 'بلاش دژساز', 'هرمزان شوشتر', 'برزویه طبیب',
  'آرشام معمار', 'فرورتیش ماد', 'مردونیه سردار', 'گئوبروو بابل', 'داتیس کماندار',
  'اسپهبد سورن', 'شاهین غربی', 'مهرنرسه وزیر', 'خشایار کبیر', 'اردشیر بابکان',
  'نرسی ساسانی', 'یزدگرد پارس', 'قباد یکم', 'فریبرز پهلوان', 'اشکان جوان',
];

export const NATIONAL_LEADERBOARD_BASE: LeaderboardEntry[] = LEADERBOARD_NAMES.map((name, i) => {
  const rank = i + 1;
  const power = Math.round(185000 * Math.pow(0.885, i) + 320);
  const citadelLevel = Math.max(2, Math.min(40, Math.round(40 - i * 0.78)));
  const era = getEraForCitadelLevel(citadelLevel);
  const prestige = i < 4 ? 2 : i < 12 ? 1 : 0;
  return { rank, name, era, citadelLevel, prestige, power };
});

export const WEEKLY_LEADERBOARD_PRIZES = [
  { rangeLabel: 'رتبه ۱ تا ۳ کشور', gold: 250, minRank: 1, maxRank: 3 },
  { rangeLabel: 'رتبه ۴ تا ۱۰ کشور', gold: 120, minRank: 4, maxRank: 10 },
  { rangeLabel: 'رتبه ۱۱ تا ۲۵ کشور', gold: 60, minRank: 11, maxRank: 25 },
  { rangeLabel: 'رتبه ۲۶ تا ۵۰ کشور', gold: 25, minRank: 26, maxRank: 50 },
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

const ERA_EVOLVING_BUILDINGS = new Set<BuildingId>([
  'citadel',
  'wall',
  'court',
  'academy',
  'market',
  'granary',
  'warehouse',
  'infirmary',
  'infantry_barracks',
  'archery_range',
  'stables',
  'siege_workshop',
]);

export function getBuildingArtwork(buildingId: BuildingId, era: EraId): string {
  if (buildingId === 'citadel') return ERAS[era].citadelImage;
  if (buildingId === 'wall') return ERAS[era].wallImage;
  if (ERA_EVOLVING_BUILDINGS.has(buildingId)) {
    return `./assets/buildings/${buildingId}_era${era}.png`;
  }
  return BUILDINGS[buildingId].image;
}
