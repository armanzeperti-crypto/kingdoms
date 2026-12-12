import { EraId, Resources, TroopCategory } from './gameConfig';

// Every commander specializes strictly in ONE troop class (all 20 per Era are strictly equal in overall power!)
export type CommanderSpecialty = TroopCategory; // 'infantry' | 'archer' | 'cavalry' | 'siege'

export type CommanderMissionType =
  | 'citadel_level'
  | 'wall_level'
  | 'academy_level'
  | 'campaigns_cleared'
  | 'total_troops'
  | 'research_count'
  | 'barracks_level';

export interface CommanderMission {
  type: CommanderMissionType;
  target: number;
  label: string;
}

export interface CommanderBonus {
  targetCategory: TroopCategory;
  attackPct: number;
  defensePct: number;
  siegePct?: number; // Only for siege specialists (keeps total value equal!)
}

export interface CommanderDefinition {
  id: string;
  name: string;
  title: string;
  era: EraId;
  specialty: CommanderSpecialty;
  portrait: string;
  bio: string;
  mission: CommanderMission;
  unlockCost: Partial<Resources>;
  bonuses: CommanderBonus;
  bonusSummary: string;
}

export const SPECIALTY_META: Record<
  CommanderSpecialty,
  { name: string; color: string; bg: string }
> = {
  infantry: { name: 'متخصص پیاده‌نظام', color: '#F87171', bg: 'rgba(220, 38, 38, 0.16)' },
  archer: { name: 'متخصص کمانداران', color: '#38BDF8', bg: 'rgba(14, 165, 233, 0.16)' },
  cavalry: { name: 'متخصص سواره‌نظام', color: '#F5DF98', bg: 'rgba(212, 175, 55, 0.16)' },
  siege: { name: 'متخصص محاصره و فیل', color: '#FB923C', bg: 'rgba(234, 88, 12, 0.16)' },
};

interface RawCommanderSeed {
  name: string;
  title: string;
  specialty: CommanderSpecialty;
  bio: string;
  variant: number; // 0..4 within specialty — shifts Atk/Def split while keeping TOTAL power 100% EQUAL!
}

const ERA_PORTRAITS: Record<EraId, Record<CommanderSpecialty, string>> = {
  1: {
    infantry: './assets/troops/infantry_1.png',
    archer: './assets/troops/archer_1.png',
    cavalry: './assets/troops/cavalry_1.png',
    siege: './assets/troops/siege_1.png',
  },
  2: {
    infantry: './assets/troops/infantry_2.png',
    archer: './assets/troops/archer_2.png',
    cavalry: './assets/troops/cavalry_2.png',
    siege: './assets/troops/siege_2.png',
  },
  3: {
    infantry: './assets/troops/infantry_3.png',
    archer: './assets/troops/archer_3.png',
    cavalry: './assets/troops/cavalry_3.png',
    siege: './assets/troops/siege_3.png',
  },
  4: {
    infantry: './assets/troops/infantry_4.png',
    archer: './assets/troops/archer_4.png',
    cavalry: './assets/troops/cavalry_4.png',
    siege: './assets/troops/siege_4.png',
  },
};

// All 80 Historical Persian Commanders (20 per Era = 5 per Troop Class)
const RAW_BY_ERA: Record<EraId, RawCommanderSeed[]> = {
  1: [
    // 5 Infantry Specialists
    { name: 'فرورتیش', title: 'نیزه‌دار اول زاگرس', specialty: 'infantry', bio: 'صف نیزه‌داران ماد را در برابر یورش سواران دشمن نفوذناپذیر می‌کند.', variant: 0 },
    { name: 'مازارس', title: 'شیر خط مقدم', specialty: 'infantry', bio: 'قدرت تهاجمی پیاده‌نظام را در درگیری‌های نزدیک بالا می‌برد.', variant: 1 },
    { name: 'بگابوخش مادی', title: 'سپر هگمتانه', specialty: 'infantry', bio: 'استقامت و دفاع پیاده‌نظام را هنگام دفاع از شهر تقویت می‌کند.', variant: 2 },
    { name: 'کشتریتی', title: 'فرمانده سپرداران', specialty: 'infantry', bio: 'تعادل کامل میان حمله و دفاع پیاده‌نظام ماد ایجاد می‌کند.', variant: 3 },
    { name: 'ماداپارت', title: 'شکننده آرایش', specialty: 'infantry', bio: 'نیزه‌داران را برای شکافتن خط اول دشمن آموزش می‌دهد.', variant: 4 },
    // 5 Archer Specialists
    { name: 'آرتامس', title: 'فرمانده برجک‌های ماد', specialty: 'archer', bio: 'تیراندازان را روی دیوار و میدان باز دقیق‌تر و مرگبارتر می‌سازد.', variant: 0 },
    { name: 'زرتشت‌یار', title: 'کماندار کوهستان', specialty: 'archer', bio: 'دقت و برد کمانداران را در نبردهای طولانی افزایش می‌دهد.', variant: 1 },
    { name: 'فرناد', title: 'دیده‌بان زاگرس', specialty: 'archer', bio: 'قدرت دفاعی کمانداران را در کمین‌ها بالا می‌برد.', variant: 2 },
    { name: 'ماندانا بانو', title: 'مشاور تیراندازان', specialty: 'archer', bio: 'هماهنگی رگبار تیرها را در برابر پیاده‌نظام دشمن بهینه می‌کند.', variant: 3 },
    { name: 'سپیتاک', title: 'کمین‌گذار گردنه‌ها', specialty: 'archer', bio: 'ضربات آغازین کمانداران را سنگین‌تر و مؤثرتر می‌کند.', variant: 4 },
    // 5 Cavalry Specialists
    { name: 'رخش‌سوار', title: 'تازنده دشت نیسا', specialty: 'cavalry', bio: 'سواران سبک نیسایی را در حمله به کمانداران دشمن هدایت می‌کند.', variant: 0 },
    { name: 'پارسوند', title: 'سوارکار کوهپایه', specialty: 'cavalry', bio: 'قدرت یورش ناگهانی سواره‌نظام را تقویت می‌سازد.', variant: 1 },
    { name: 'ایشتوویگو', title: 'فرمانده گارد سواره', specialty: 'cavalry', bio: 'بقا و زره سواره‌نظام را در درگیری‌های سخت بالا می‌برد.', variant: 2 },
    { name: 'خشایار مادی', title: 'سردار اسبان نیسایی', specialty: 'cavalry', bio: 'تعادل حمله و دفاع سوارکاران چابک را تضمین می‌کند.', variant: 3 },
    { name: 'مهرگان', title: 'پیک برق‌آسا', specialty: 'cavalry', bio: 'سرعت و ضربه جناحی سواره‌نظام را بهبود می‌بخشد.', variant: 4 },
    // 5 Siege Specialists
    { name: 'هارپاگ', title: 'سردار محاصره‌گر ماد', specialty: 'siege', bio: 'استاد هدایت دژکوب‌های چوبی برای شکستن باروی آشور.', variant: 0 },
    { name: 'هووخشتره جوان', title: 'فاتح دژهای غرب', specialty: 'siege', bio: 'قدرت تخریب دیوار و حمله ادوات محاصره را بالا می‌برد.', variant: 1 },
    { name: 'دیاکوداد', title: 'مهندس دژکوب', specialty: 'siege', bio: 'سازه و مقاومت ادوات محاصره را زیر تیرباران دشمن حفظ می‌کند.', variant: 2 },
    { name: 'آذرپناه', title: 'استاد چوب و آهن', specialty: 'siege', bio: 'کارایی دژکوب‌ها را در شکستن دروازه‌ها دوچندان می‌کند.', variant: 3 },
    { name: 'آرتاباز مادی', title: 'فرمانده کارگاه محاصره', specialty: 'siege', bio: 'پوشش دفاعی و قدرت ضربه ادوات محاصره را هم‌زمان تقویت می‌کند.', variant: 4 },
  ],

  2: [
    // 5 Infantry Specialists (Immortals)
    { name: 'هیدرنس', title: 'فرمانده گارد جاویدان', specialty: 'infantry', bio: 'رهبر افسانه‌ای ده‌هزار سرباز نخبه پیاده‌نظام هخامنشی.', variant: 0 },
    { name: 'مردونیه', title: 'سپهبد پیاده غرب', specialty: 'infantry', bio: 'قدرت یورش گارد جاویدان و پیاده‌نظام را در کارزارها بالا می‌برد.', variant: 1 },
    { name: 'آریوبرزن', title: 'سپر دربند پارس', specialty: 'infantry', bio: 'دفاع پیاده‌نظام را در نبردهای نابرابر شکست‌ناپذیر می‌سازد.', variant: 2 },
    { name: 'یوتاب', title: 'بانوی دلاور پیاده‌نظام', specialty: 'infantry', bio: 'دوشادوش پیاده‌نظام پارس، تعادل حمله و دفاع را به اوج می‌رساند.', variant: 3 },
    { name: 'مگابیز', title: 'نگهبان شاهنشاهی', specialty: 'infantry', bio: 'انضباط و توان رزمی پیاده‌نظام را در تمام نبردها ارتقا می‌دهد.', variant: 4 },
    // 5 Archer Specialists
    { name: 'داتیس', title: 'فرمانده کمانداران شاهی', specialty: 'archer', bio: 'باران تیر کمانداران پارسی را روی صفوف پیاده دشمن هماهنگ می‌کند.', variant: 0 },
    { name: 'آرتمیس', title: 'سردار تیزبین هخامنشی', specialty: 'archer', bio: 'قدرت تهاجمی و دقت تیراندازان را در نبردها بالا می‌برد.', variant: 1 },
    { name: 'آتوسا', title: 'شهبانوی تدبیر', specialty: 'archer', bio: 'حفاظت و دفاع کمانداران را در میانه کارزار تقویت می‌کند.', variant: 2 },
    { name: 'تیریداد پارسی', title: 'کماندار تخت‌جمشید', specialty: 'archer', bio: 'پیکان‌های مفرغی کمانداران را مؤثرتر و کشنده‌تر می‌سازد.', variant: 3 },
    { name: 'پانته‌آ', title: 'بانوی کمان‌داران', specialty: 'archer', bio: 'استقامت و قدرت آتش کمانداران پارسی را متوازن نگه می‌دارد.', variant: 4 },
    // 5 Cavalry Specialists
    { name: 'بغابیش', title: 'سردار گردونه‌رانان', specialty: 'cavalry', bio: 'گردونه‌های داس‌دار هخامنشی را برای درهم کوبیدن دشمن هدایت می‌کند.', variant: 0 },
    { name: 'فارناباز', title: 'سوارکار چابک آناتولی', specialty: 'cavalry', bio: 'قدرت ضربه سواره‌نظام را در تعقیب کمانداران دشمن بالا می‌برد.', variant: 1 },
    { name: 'اسپیتامن', title: 'فرمانده سواران شرق', specialty: 'cavalry', bio: 'مانورپذیری و دفاع سواره‌نظام را به‌شدت تقویت می‌کند.', variant: 2 },
    { name: 'تیسافرن', title: 'سردار جناحین سواره', specialty: 'cavalry', bio: 'حملات جناحی سواره‌نظام و گردونه‌ها را بهینه‌سازی می‌کند.', variant: 3 },
    { name: 'خشایارپناه', title: 'فرمانده اسطبل شاهی', specialty: 'cavalry', bio: 'زره و توان تهاجمی سواره‌نظام هخامنشی را ارتقا می‌دهد.', variant: 4 },
    // 5 Siege Specialists
    { name: 'گئوبروو', title: 'فاتح باروی بابل', specialty: 'siege', bio: 'استاد استفاده از برج‌های محاصره برای فتح شهرهای بزرگ.', variant: 0 },
    { name: 'آرتاخه', title: 'مهندس برج محاصره', specialty: 'siege', bio: 'قدرت تخریب دیوار برج‌های محاصره را به حداکثر می‌رساند.', variant: 1 },
    { name: 'آرشام', title: 'معمار ادوات سنگین', specialty: 'siege', bio: 'مقاومت برج‌های محاصره را در برابر آتش مدافعان بالا می‌برد.', variant: 2 },
    { name: 'بغ‌داد', title: 'تدارکات‌چی محاصره', specialty: 'siege', bio: 'توان رزمی و محاصره کارگاه را در نبردهای طولانی پایدار می‌کند.', variant: 3 },
    { name: 'میترادات', title: 'شکننده دروازه‌های سنگی', specialty: 'siege', bio: 'ضربات ادوات محاصره را در برابر دیوارهای سنگی مرگبار می‌سازد.', variant: 4 },
  ],

  3: [
    // 5 Infantry Specialists
    { name: 'مونائسس', title: 'فرمانده شمشیرزنان پارت', specialty: 'infantry', bio: 'شمشیرزنان اشکانی را برای درهم شکستن سواران دشمن هدایت می‌کند.', variant: 0 },
    { name: 'اردوان دلیر', title: 'لژیون‌شکن فرات', specialty: 'infantry', bio: 'حمله پیاده‌نظام اشکانی را در نبرد تن‌به‌تن تقویت می‌کند.', variant: 1 },
    { name: 'فرهاد نگهبان', title: 'دژبان نسا و تیسفون', specialty: 'infantry', bio: 'مقاومت پیاده‌نظام را در دفاع از قلعه به‌شدت بالا می‌برد.', variant: 2 },
    { name: 'سیناتروک', title: 'پیر کارآزموده پیاده', specialty: 'infantry', bio: 'تجربه نبردهای فراوان را در استحکام خط پیاده‌نظام به کار می‌گیرد.', variant: 3 },
    { name: 'کارن پارتی', title: 'بزرگ‌خاندان شمشیرزن', specialty: 'infantry', bio: 'زره لایه‌ای و شمشیرزنی پیاده‌نظام را متعادل و مرگبار می‌کند.', variant: 4 },
    // 5 Archer Specialists
    { name: 'روزبه تیرانداز', title: 'فرمانده تیرهای زره‌شکاف', specialty: 'archer', bio: 'تأمین بی‌وقفه پیکان‌های زره‌شکاف برای شکافتن سپرهای رومی.', variant: 0 },
    { name: 'بلاش کمان‌دار', title: 'تیرانداز باروهای ایوانی', specialty: 'archer', bio: 'قدرت شلیک کمانداران اشکانی را افزایش می‌دهد.', variant: 1 },
    { name: 'آرشک‌یار', title: 'سپر کمانداران شمال', specialty: 'archer', bio: 'دفاع و حفظ جان کمانداران را در نبردهای سخت تضمین می‌کند.', variant: 2 },
    { name: 'فرزانه اشکانی', title: 'استاد کمان شاخ‌دار', specialty: 'archer', bio: 'دقت تیراندازان را برابر پیاده‌نظام سنگین بالا می‌برد.', variant: 3 },
    { name: 'تیرداد کمان‌کش', title: 'نگهبان جاده ابریشم', specialty: 'archer', bio: 'تعادل حمله و دفاع کمانداران اشکانی را به حداکثر می‌رساند.', variant: 4 },
    // 5 Cavalry Specialists
    { name: 'سورنا', title: 'سپهبد شکست‌ناپذیر حران', specialty: 'cavalry', bio: 'استاد بی‌همتای کمانداران سوارکار پارت و فاتح نبرد حران.', variant: 0 },
    { name: 'پاکور اشکانی', title: 'شاهزاده سوارکار', specialty: 'cavalry', bio: 'قدرت هجوم برق‌آسای سواره‌نظام اشکانی را دوچندان می‌کند.', variant: 1 },
    { name: 'سیلاک', title: 'استاد تیراندازی پارتی', specialty: 'cavalry', bio: 'مانور عقب‌نشینی و بقا و دفاع سواران را ارتقا می‌دهد.', variant: 2 },
    { name: 'مهران اشکانی', title: 'شکارچی لژیون', specialty: 'cavalry', bio: 'سواره‌نظام را در درهم کوبیدن کمانداران دشمن متخصص می‌کند.', variant: 3 },
    { name: 'ویشتاسب پارتی', title: 'سردار دشت‌های باز', specialty: 'cavalry', bio: 'هماهنگی و قدرت رزمی سواران اشکانی را به اوج می‌رساند.', variant: 4 },
    // 5 Siege Specialists
    { name: 'گودرز پهلوان', title: 'سردار منجنیق‌های آتشین', specialty: 'siege', bio: 'گوی‌های آتشین نفتی را دقیقاً بر فراز باروهای دشمن فرود می‌آورد.', variant: 0 },
    { name: 'بهمن آهنگر', title: 'سازنده منجنیق', specialty: 'siege', bio: 'قدرت تخریب دیوار منجنیق‌های اشکانی را افزایش می‌دهد.', variant: 1 },
    { name: 'اسپهبد سورن', title: 'فرمانده محاصره حترا', specialty: 'siege', bio: 'استقامت و دفاع ادوات محاصره را در میدان نبرد تقویت می‌کند.', variant: 2 },
    { name: 'آذرگشسب', title: 'کیمیاگر آتش پارتی', specialty: 'siege', bio: 'آسیب آتشین ادوات محاصره را برابر دژها بالا می‌برد.', variant: 3 },
    { name: 'شیدوش', title: 'مهندس محاصره فرات', specialty: 'siege', bio: 'توان حمله و دیوارشکنی منجنیق‌ها را متوازن ارتقا می‌دهد.', variant: 4 },
  ],

  4: [
    // 5 Infantry Specialists
    { name: 'شاهین بهمن‌زادگان', title: 'سپهبد پیاده‌نظام سنگین', specialty: 'infantry', bio: 'سنگین‌اسلحه‌های فولادی ساسانی را در جبهه غرب رهبری می‌کند.', variant: 0 },
    { name: 'رستم فرخزاد', title: 'سپهبد کل پیاده‌نظام', specialty: 'infantry', bio: 'روحیه و قدرت ضربه پیاده‌نظام ایرانشهر را به اوج می‌رساند.', variant: 1 },
    { name: 'هرمزان', title: 'مدافع دژ شوشتر', specialty: 'infantry', bio: 'صف پیاده‌نظام سنگین را در دفاع از شهر نفوذناپذیر می‌سازد.', variant: 2 },
    { name: 'پیروز خسرو', title: 'نگهبان ایوان مدائن', specialty: 'infantry', bio: 'جوشن فولادی و دفاع پیاده‌نظام را تقویت می‌کند.', variant: 3 },
    { name: 'بابک دیوان‌سالار', title: 'فرمانده گارد تیسفون', specialty: 'infantry', bio: 'انضباط و کارایی پیاده‌نظام ساسانی را در نبرد تضمین می‌کند.', variant: 4 },
    // 5 Archer Specialists
    { name: 'سیاوش ساسانی', title: 'فرمانده کمانداران آتشین', specialty: 'archer', bio: 'رگبار تیرهای آتشین کمانداران نخبه ساسانی را هدایت می‌کند.', variant: 0 },
    { name: 'پوراندخت', title: 'شهبانوی خردمند', specialty: 'archer', bio: 'دقت و هماهنگی کمانداران شاهی را افزایش می‌دهد.', variant: 1 },
    { name: 'آذرمی‌دخت', title: 'بانوی تدبیر و تیر', specialty: 'archer', bio: 'استقامت و دفاع کمانداران را در نبردهای سنگین تقویت می‌کند.', variant: 2 },
    { name: 'مهران ستاد', title: 'پیر تاکتیک‌دان تیرانداز', specialty: 'archer', bio: 'ضربه کمانداران نخبه را برابر پیاده‌نظام دشمن مرگبارتر می‌سازد.', variant: 3 },
    { name: 'بزرگمهر بختگان', title: 'وزیر دانای انوشیروان', specialty: 'archer', bio: 'آرایش علمی و توازن حمله و دفاع کمانداران را بهینه می‌کند.', variant: 4 },
    // 5 Cavalry Specialists (Aswaran)
    { name: 'بهرام چوبین', title: 'شیر اسواران زره‌پوش', specialty: 'cavalry', bio: 'فرمانده اسطوره‌ای اسواران سنگین‌اسلحه ساسانی در شرق و غرب.', variant: 0 },
    { name: 'شاپور ذوالاکتاف', title: 'شاهنشاه اسواران', specialty: 'cavalry', bio: 'یورش نیزه‌داران زره‌پوش ساسانی را توقف‌ناپذیر می‌سازد.', variant: 1 },
    { name: 'آذرماهان', title: 'سپر اسواران مرزی', specialty: 'cavalry', bio: 'زره برگستوان و دفاع اسواران را در میدان نبرد تقویت می‌کند.', variant: 2 },
    { name: 'گشنسپ‌داد', title: 'سردار دو جبهه', specialty: 'cavalry', bio: 'سواران ساسانی را در نبردهای طولانی پایدار نگه می‌دارد.', variant: 3 },
    { name: 'خسروپناه', title: 'فرمانده گارد سواره شاهی', specialty: 'cavalry', bio: 'قدرت تهاجمی و دفاعی اسواران را به شکل هم‌تراز ارتقا می‌دهد.', variant: 4 },
    // 5 Siege & War Elephant Specialists
    { name: 'شهربراز', title: 'فاتح انطاکیه و شام', specialty: 'siege', bio: 'استاد به‌کارگیری فیل‌های جنگی و منجنیق در فتح کلان‌شهرها.', variant: 0 },
    { name: 'بهمن جادویه', title: 'سردار پیل‌سواران شاهی', specialty: 'siege', bio: 'قدرت کوبنده فیل‌های جنگی ساسانی را در شکستن صفوف بالا می‌برد.', variant: 1 },
    { name: 'مهرنرسه', title: 'فرمانده زره فیل‌ها', specialty: 'siege', bio: 'بقا و مقاومت فیل‌های جنگی را در برابر تیرباران دشمن افزایش می‌دهد.', variant: 2 },
    { name: 'رامین معمار', title: 'مهندس طاق و دژکوب', specialty: 'siege', bio: 'قدرت تخریب دیوار ادوات محاصره را به حداکثر می‌رساند.', variant: 3 },
    { name: 'برزویه حکیم', title: 'مربی پیل‌خانه شاهنشاهی', specialty: 'siege', bio: 'سلامت، دفاع و کارایی رزمی فیل‌های جنگی را هم‌زمان تقویت می‌کند.', variant: 4 },
  ],
};

function buildBalancedCommanders(): CommanderDefinition[] {
  const result: CommanderDefinition[] = [];
  const eras: EraId[] = [1, 2, 3, 4];

  // STRICT EQUAL POWER BUDGET PER ERA (No commander is strictly stronger than another in the same Era!)
  // Era 1 total = 20%, Era 2 total = 28%, Era 3 total = 36%, Era 4 total = 44%
  const ERA_POWER_BUDGET: Record<EraId, number> = { 1: 20, 2: 28, 3: 36, 4: 44 };
  // 5 equal-sum tactical splits (all sum to 100% of budget): balanced, atk-leaning, def-leaning, assault, fortress
  const SPLITS: [number, number][] = [
    [0.5, 0.5],
    [0.65, 0.35],
    [0.35, 0.65],
    [0.6, 0.4],
    [0.4, 0.6],
  ];

  for (const era of eras) {
    const seeds = RAW_BY_ERA[era];
    const eraBaseCitadel = (era - 1) * 10 + 1;
    const costScale = Math.pow(3.0, era - 1);
    const totalBudget = ERA_POWER_BUDGET[era];

    // Equalized resource cost across all 20 commanders of the same Era
    const equalUnlockCost: Partial<Resources> = {
      food: Math.round(450 * costScale),
      iron: Math.round(320 * costScale),
      gold: era >= 2 ? (era - 1) * 8 : 0,
    };

    seeds.forEach((seed, idx) => {
      const id = `cmd_e${era}_${idx + 1}`;
      const [atkRatio, defRatio] = SPLITS[seed.variant % SPLITS.length];
      const attackPct = Math.round(totalBudget * atkRatio);
      const defensePct = totalBudget - attackPct;
      const siegePct = seed.specialty === 'siege' ? Math.round(totalBudget * 0.45) : undefined;

      // Varied, fair unlock missions scaled to the Era
      let mission: CommanderMission;
      const v = seed.variant;
      if (v === 0) {
        const cTarget = (era - 1) * 10 + 2;
        mission = { type: 'campaigns_cleared', target: cTarget, label: `پیروزی در ${cTarget.toLocaleString('fa-IR')} چالش تاریخی` };
      } else if (v === 1) {
        const lvTarget = Math.min(40, eraBaseCitadel + 2);
        mission = { type: 'citadel_level', target: lvTarget, label: `رسیدن ارگ مرکزی به سطح ${lvTarget.toLocaleString('fa-IR')}` };
      } else if (v === 2) {
        const wallTarget = Math.min(40, eraBaseCitadel + 2);
        mission = { type: 'wall_level', target: wallTarget, label: `رسیدن دیوار دفاعی به سطح ${wallTarget.toLocaleString('fa-IR')}` };
      } else if (v === 3) {
        const resTarget = (era - 1) * 5 + 3;
        mission = { type: 'research_count', target: resTarget, label: `تکمیل ${resTarget.toLocaleString('fa-IR')} پژوهش در دانش‌سرا` };
      } else {
        const trpTarget = 30 * era;
        mission = { type: 'total_troops', target: trpTarget, label: `داشتن ${trpTarget.toLocaleString('fa-IR')} سرباز فعال در ارتش` };
      }

      const classNameFa =
        seed.specialty === 'infantry'
          ? 'پیاده‌نظام'
          : seed.specialty === 'archer'
            ? 'کمانداران'
            : seed.specialty === 'cavalry'
              ? 'سواره‌نظام'
              : 'محاصره و فیل جنگی';

      const bonusSummary = siegePct
        ? `فقط ${classNameFa}: +${attackPct.toLocaleString('fa-IR')}٪ حمله · +${defensePct.toLocaleString('fa-IR')}٪ دفاع · +${siegePct.toLocaleString('fa-IR')}٪ تخریب دیوار`
        : `فقط ${classNameFa}: +${attackPct.toLocaleString('fa-IR')}٪ حمله · +${defensePct.toLocaleString('fa-IR')}٪ دفاع`;

      result.push({
        id,
        name: seed.name,
        title: seed.title,
        era,
        specialty: seed.specialty,
        portrait: ERA_PORTRAITS[era][seed.specialty],
        bio: seed.bio,
        mission,
        unlockCost: equalUnlockCost,
        bonuses: {
          targetCategory: seed.specialty,
          attackPct,
          defensePct,
          siegePct,
        },
        bonusSummary,
      });
    });
  }

  return result;
}

export const COMMANDERS: CommanderDefinition[] = buildBalancedCommanders();

export const COMMANDERS_BY_ID: Record<string, CommanderDefinition> = COMMANDERS.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<string, CommanderDefinition>
);
