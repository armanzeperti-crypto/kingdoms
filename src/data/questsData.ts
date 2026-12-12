import { BuildingId, BUILDINGS, EraId, Resources } from './gameConfig';

export type MainQuestObjectiveType =
  | 'building_level'
  | 'research_total'
  | 'campaigns_cleared'
  | 'commanders_unlocked'
  | 'total_troops';

export interface MainQuestObjective {
  id: string;
  label: string;
  type: MainQuestObjectiveType;
  buildingId?: BuildingId;
  target: number;
}

export interface MainQuestChapter {
  chapter: number; // 1..40 (10 chapters per Era up to Citadel Level 40!)
  era: EraId;
  title: string;
  subtitle: string;
  objectives: MainQuestObjective[];
  rewards: {
    resources: Resources;
    commanderXpBooks: number;
    warEquipmentCrate: number; // Grants +1% or +2% permanent army equipment power
    equipmentName: string; // Authentic Persian weapon/armor crate name for this chapter
  };
}

const CHAPTER_TITLES: string[] = [
  // Era 1 (Chapters 1-10: Median Dawn)
  'بنیان ارگ ماد',
  'آذوقه و گندم‌زارهای زاگرس',
  'دیوارهای نخستین هگمتانه',
  'گشایش دانش‌سرای ماد',
  'آرایش نخستین سپاه پارس',
  'پیمان قبایل کوهستان',
  'بازار و کاروان‌های غرب',
  'نخستین سردار لشکر',
  'تدارکات نبرد نینوا',
  'تاج‌گذاری برای عصر هخامنشی',
  // Era 2 (Chapters 11-20: Achaemenid Glory)
  'شکوه تخت‌جمشید',
  'ضرابخانه دریک طلایی',
  'آموزش گارد جاویدان',
  'راه شاهی و بازرگانی بزرگ',
  'دیوارهای سنگی آپادانا',
  'فتح لیدیه و بابل',
  'تالار سرداران هخامنشی',
  'سپاه چهارگوشه جهان',
  'استحکامات پاسارگاد',
  'گذار به عصر اشکانی',
  // Era 3 (Chapters 21-30: Parthian Might)
  'برپایی دژهای ایوان‌دار پارت',
  'سواران کماندار بیابان',
  'دانش محاصره و منجنیق آتشین',
  'پاسداری از مرزهای فرات',
  'بازارهای جاده ابریشم',
  'درهم شکستن لژیون‌های روم',
  'استقرار سرداران اشکانی',
  'انبارهای نفوذناپذیر صددروازه',
  'سپاه بزرگ تیسفون اشکانی',
  'تاج‌گذاری برای عصر ساسانی',
  // Era 4 (Chapters 31-40: Sasanian Pinnacle)
  'برافراشتن گنبد فیروزه‌ای تیسفون',
  'اسواران زره‌پوش ساسانی',
  'فیل‌های جنگی شاهنشاهی',
  'دارالحکمه و دانشگاه گندی‌شاپور',
  'دژ شکست‌ناپذیر مرزهای غرب',
  'پیروزی بر سپاه بیزانس',
  'فرماندهان افسانه‌ای ایرانشهر',
  'خزانه و اقتصاد ابرقدرت پارس',
  'تکمیل تمام بناهای امپراتوری',
  'شاهنشاه جاودان (ارگ سطح ۴۰)',
];

const EQUIPMENT_BY_ERA: Record<EraId, string[]> = {
  1: [
    'خنجر برنزی زاگرس',
    'سپر چوبی-برنزی ماد',
    'نیزه بلند هگمتانه',
    'کلاهخود مفرغی کوهستان',
    'شمشیر آکیناکه ماد',
  ],
  2: [
    'سپر زرین گارد جاویدان',
    'نیزه سیب‌طلایی هخامنشی',
    'کمان کوتاه پارسی',
    'زره فلس‌دار آپادانا',
    'خنجر شاهی تخت‌جمشید',
  ],
  3: [
    'کمان مرکب تیراندازان پارت',
    'تیردان چرمی سواران حران',
    'شمشیر بلند اشکانی',
    'زره حلقه‌بافت صددروازه',
    'نیزه کاتافراکت پارتی',
  ],
  4: [
    'شمشیر پولادی تیسفون',
    'زره تمام‌فولاد اسواران',
    'کلاهخود جواهرنشان ساسانی',
    'عاج‌بند زرین فیل جنگی',
    'درفش کاویانی شاهنشاهی',
  ],
};

const ROTATING_BUILDINGS: BuildingId[] = [
  'wall',
  'farm_north',
  'academy',
  'granary',
  'infantry_barracks',
  'market',
  'court',
  'infirmary',
  'quarry',
  'stables',
  'warehouse',
  'archery_range',
  'iron_mine',
  'siege_workshop',
  'lumber_mill',
  'pasture',
];

function getEraForChapter(ch: number): EraId {
  if (ch >= 31) return 4;
  if (ch >= 21) return 3;
  if (ch >= 11) return 2;
  return 1;
}

/**
 * Generates all 40 chained Main Quest Chapters from Citadel Lv 1 up to Citadel Lv 40.
 * - Chapter 1 guides foundation objectives achievable right at Citadel Lv 1.
 * - Chapters 2..40 map cleanly 1-to-1 to Citadel Levels 2..40 with zero duplicate level gates.
 * - Every chapter reward (Resources, Gold, Historical Weapons/Equipment, Commander XP Books)
 *   is balanced precisely to the player's current Citadel Level & Era!
 */
export const MAIN_QUEST_CHAPTERS: MainQuestChapter[] = CHAPTER_TITLES.map((title, idx) => {
  const chapter = idx + 1;
  const era = getEraForChapter(chapter);
  const eraEquipPool = EQUIPMENT_BY_ERA[era];
  const equipmentName = eraEquipPool[idx % eraEquipPool.length];

  let objectives: MainQuestObjective[];

  if (chapter === 1) {
    // Chapter 1: Immediate starter foundation on Citadel Lv 1!
    objectives = [
      {
        id: 'q1_res',
        label: 'مجموع ۳ سطح پژوهش در دانش‌سرا تکمیل کنید',
        type: 'research_total',
        target: 3,
      },
      {
        id: 'q1_army',
        label: 'ارتش فعال خود را به ۶۰ سرباز برسانید',
        type: 'total_troops',
        target: 60,
      },
      {
        id: 'q1_camp',
        label: 'نخستین چالش از ۴۰ چالش تاریخی را فتح کنید',
        type: 'campaigns_cleared',
        target: 1,
      },
    ];
  } else if (chapter === 40) {
    // Chapter 40: Grand Finale — Citadel Level 40 + 40/40 Historical Campaigns + 25 Commanders!
    objectives = [
      {
        id: 'q40_citadel',
        label: 'ارگ مرکزی را به سطح نهایی ۴۰ برسانید',
        type: 'building_level',
        buildingId: 'citadel',
        target: 40,
      },
      {
        id: 'q40_camp',
        label: 'هر ۴۰ چالش تاریخی امپراتوری پارس را فتح کنید',
        type: 'campaigns_cleared',
        target: 40,
      },
      {
        id: 'q40_cmd',
        label: 'حداقل ۲۵ سردار تاریخی را در دیوان‌خانه آزاد کنید',
        type: 'commanders_unlocked',
        target: 25,
      },
    ];
  } else {
    const targetCitadel = chapter; // 2..39
    const sideBuilding = ROTATING_BUILDINGS[idx % ROTATING_BUILDINGS.length];
    const sideTarget = Math.min(39, Math.max(2, Math.floor(targetCitadel * 0.85)));

    objectives = [
      {
        id: `q${chapter}_citadel`,
        label: `ارگ مرکزی را به سطح ${targetCitadel.toLocaleString('fa-IR')} برسانید`,
        type: 'building_level',
        buildingId: 'citadel',
        target: targetCitadel,
      },
      {
        id: `q${chapter}_bld`,
        label: `${BUILDINGS[sideBuilding].name} را به سطح ${sideTarget.toLocaleString('fa-IR')} ارتقا دهید`,
        type: 'building_level',
        buildingId: sideBuilding,
        target: sideTarget,
      },
    ];

    // Rotate third objective across 40 Historical Campaigns, Academy Research, 80 Commanders, and Army Strength
    const mod = chapter % 4;
    if (mod === 0) {
      const campTarget = Math.min(40, chapter);
      objectives.push({
        id: `q${chapter}_camp`,
        label: `${campTarget.toLocaleString('fa-IR')} چالش از ۴۰ چالش تاریخی را فتح کنید`,
        type: 'campaigns_cleared',
        target: campTarget,
      });
    } else if (mod === 1) {
      const resTarget = Math.max(4, Math.round(chapter * 1.45));
      objectives.push({
        id: `q${chapter}_res`,
        label: `مجموع ${resTarget.toLocaleString('fa-IR')} سطح پژوهش در دانش‌سرا تکمیل کنید`,
        type: 'research_total',
        target: resTarget,
      });
    } else if (mod === 2) {
      const cmdTarget = Math.max(1, Math.min(24, Math.ceil(chapter * 0.55)));
      objectives.push({
        id: `q${chapter}_cmd`,
        label: `حداقل ${cmdTarget.toLocaleString('fa-IR')} سردار تاریخی را در دیوان‌خانه آزاد کنید`,
        type: 'commanders_unlocked',
        target: cmdTarget,
      });
    } else {
      const troopTarget = Math.round(65 * Math.pow(1.125, chapter - 1));
      objectives.push({
        id: `q${chapter}_army`,
        label: `ارتش فعال خود را به ${troopTarget.toLocaleString('fa-IR')} سرباز برسانید`,
        type: 'total_troops',
        target: troopTarget,
      });
    }
  }

  // Precisely balanced Era & Citadel-Level scaled rewards (Resources, Gold, XP Books & War Equipment)
  const scale = Math.pow(1.21, chapter - 1) * (1 + (era - 1) * 0.12);
  const isMilestone = chapter % 5 === 0 || chapter === 40;
  const milestoneBoost = chapter === 40 ? 1.8 : isMilestone ? 1.25 : 1.0;

  const resources: Resources = {
    food: Math.round(850 * scale * milestoneBoost),
    wood: Math.round(740 * scale * milestoneBoost),
    stone: Math.round(720 * scale * milestoneBoost),
    iron: Math.round(560 * scale * milestoneBoost),
    gold: Math.round((15 + chapter * 3.8 + era * 10) * (chapter === 40 ? 2 : isMilestone ? 1.3 : 1)),
  };

  return {
    chapter,
    era,
    title,
    subtitle: `فصل ${chapter.toLocaleString('fa-IR')} از ۴۰ · عصر ${era.toLocaleString('fa-IR')}`,
    objectives,
    rewards: {
      resources,
      commanderXpBooks: Math.max(2, Math.round((1.5 + chapter * 0.65 + era) * (isMilestone ? 1.35 : 1))),
      warEquipmentCrate: chapter === 40 ? 3 : chapter % 5 === 0 ? 2 : 1,
      equipmentName,
    },
  };
});
