import { EraId, Resources } from './gameConfig';

export interface CampaignStage {
  id: string;
  order: number; // 1..40 (10 stages per Era)
  era: EraId;
  stageInEra: number; // 1..10
  empireName: string;
  battleTitle: string;
  commanderName: string;
  commanderTitle: string;
  historicalContext: string;
  persianLetter: string;
  enemyLetter: string;
  enemyWallLevel: number;
  requiredSiegePower: number;
  enemyComposition: {
    infantryPct: number;
    archerPct: number;
    cavalryPct: number;
  };
  enemyPower: {
    attack: number;
    defense: number;
    totalUnits: number;
  };
  rewards: Resources;
}

interface RawStageSeed {
  empireName: string;
  battleTitle: string;
  commanderName: string;
  commanderTitle: string;
  historicalContext: string;
  persianLetter: string;
  enemyLetter: string;
  comp: { infantryPct: number; archerPct: number; cavalryPct: number };
}

const ERA_STAGES: Record<EraId, RawStageSeed[]> = {
  // ===== ERA 1: MEDIAN (10 Challenges against Assyria & Frontier Raiders) =====
  1: [
    {
      empireName: 'مرزداران آشور',
      battleTitle: 'پاسگاه دره الوند',
      commanderName: 'آشور-نیراری',
      commanderTitle: 'سرهنگ پیشقراول آشور',
      historicalContext: 'نخستین برجک دیده‌بانی آشور راه قبایل ماد به دشت‌های غرب را بسته است.',
      persianLetter: 'این دره خاک ماد است؛ پیش از آنکه سپیده بدمد پاسگاه را ترک کنید.',
      enemyLetter: 'قبایل پراکنده کوهستان هرگز یارای ایستادگی برابر نیزه‌های آشور را ندارند!',
      comp: { infantryPct: 60, archerPct: 25, cavalryPct: 15 },
    },
    {
      empireName: 'قبایل مانایی',
      battleTitle: 'گردنه سنگی زاگرس',
      commanderName: 'آزائو',
      commanderTitle: 'رئیس قبیله مانایی',
      historicalContext: 'متحدان آشور در گردنه کوهستانی کمین کرده‌اند و مسیر کاروان‌های شما را تهدید می‌کنند.',
      persianLetter: 'به جای خدمت به نینوا، با هگمتانه پیمان برادری ببندید یا آماده نبرد شوید.',
      enemyLetter: 'در این صخره‌ها هیچ لشکری بدون پرداخت باج عبور نخواهد کرد!',
      comp: { infantryPct: 35, archerPct: 50, cavalryPct: 15 },
    },
    {
      empireName: 'امپراتوری آشور',
      battleTitle: 'قلعه خشتی کار-شاروکین',
      commanderName: 'تگلات-پیلسر',
      commanderTitle: 'حاکم مرزی آشور',
      historicalContext: 'دژ خشتی آشور محل گردآوری مالیات‌های سنگین از روستاهای غرب ایران است.',
      persianLetter: 'دوران باج‌دهی به پایان رسیده است؛ دروازه‌های دژ را به روی سپاه ماد بگشایید.',
      enemyLetter: 'دیوارهای ما زیر پای دژکوب‌های چوبی شما نخواهد لرزید؛ عقب برگردید!',
      comp: { infantryPct: 50, archerPct: 30, cavalryPct: 20 },
    },
    {
      empireName: 'سواران سکاهای شمالی',
      battleTitle: 'دشت نیسا',
      commanderName: 'پارتاتوآ',
      commanderTitle: 'خان سواران دشت',
      historicalContext: 'سواران سریع سکا به چراگاه‌های اسب‌های نیسایی تاخته‌اند. پیاده‌نظام (+۴۰٪ در برابر سواره) کلید پیروزی است.',
      persianLetter: 'اسبان دشت نیسا سرمایه ایران‌اند؛ خاک ما را ترک کنید!',
      enemyLetter: 'سرعت اسبان ما چون باد است؛ سپاه پیاده‌تان به ما نخواهد رسید!',
      comp: { infantryPct: 15, archerPct: 25, cavalryPct: 60 },
    },
    {
      empireName: 'امپراتوری آشور',
      battleTitle: 'گذرگاه رود دیاله',
      commanderName: 'سناخریب جوان',
      commanderTitle: 'فرمانده گردونه‌های آشور',
      historicalContext: 'سپاه آشور پشت پل سنگی دیاله اردو زده و راه پیشروی به بین‌النهرین را بسته است.',
      persianLetter: 'امروز از پل دیاله عبور می‌کنیم؛ چه با صلح و چه با تیغ نیزه‌داران ماد.',
      enemyLetter: 'آب رودخانه از خون مهاجمان سرخ خواهد شد! پیش بیایید!',
      comp: { infantryPct: 45, archerPct: 35, cavalryPct: 20 },
    },
    {
      empireName: 'پادشاهی اورارتو',
      battleTitle: 'دژ کوهستانی وان',
      commanderName: 'روسای دوم',
      commanderTitle: 'پادشاه اورارتو',
      historicalContext: 'کمانداران کوهستان اورارتو از دیوارهای مرتفع دفاع می‌کنند. سواره‌نظام و ادوات محاصره برتری کامل دارند.',
      persianLetter: 'مرزهای شمال غربی باید در امنیت کامل باشند؛ تسلیم شوید.',
      enemyLetter: 'از فراز برج‌های وان، باران تیر بر سرتان خواهیم ریخت!',
      comp: { infantryPct: 25, archerPct: 60, cavalryPct: 15 },
    },
    {
      empireName: 'امپراتوری آشور',
      battleTitle: 'محاصره شهر آشور',
      commanderName: 'آشور-اتیل-ایلانی',
      commanderTitle: 'نگهبان پایتخت کهن',
      historicalContext: 'پایتخت مذهبی آشور در محاصره سپاه متحد ماد قرار گرفته است.',
      persianLetter: 'سقوط شهر آشور آغاز آزادی تمامی ملت‌های شرق خواهد بود.',
      enemyLetter: 'شهر خدایان آشور هرگز به دست کوه‌نشینان نخواهد افتاد!',
      comp: { infantryPct: 55, archerPct: 25, cavalryPct: 20 },
    },
    {
      empireName: 'امپراتوری آشور',
      battleTitle: 'اردوگاه تاربیسو',
      commanderName: 'شاماش-شوم',
      commanderTitle: 'سپهبد ارابه‌های سنگین',
      historicalContext: 'آخرین لشکر صحرایی آشور برای شکستن محاصره نینوا به سوی شما می‌تازد.',
      persianLetter: 'ارابه‌هایتان در برابر صف فشرده نیزه‌داران ماد درهم خواهند شکست.',
      enemyLetter: 'زیر چرخ‌های آهنین ارابه‌های آشور نابود خواهید شد!',
      comp: { infantryPct: 30, archerPct: 25, cavalryPct: 45 },
    },
    {
      empireName: 'امپراتوری آشور',
      battleTitle: 'دروازه شمالی نینوا',
      commanderName: 'نابو-شوم',
      commanderTitle: 'فرمانده گارد بارو',
      historicalContext: 'حصار بیرونی نینوا با برج‌های بلند دفاع می‌شود و نیازمند دژکوب‌های پرشمار است.',
      persianLetter: 'دروازه شمالی امروز فرو می‌ریزد؛ مقاومت بیهوده را کنار بگذارید.',
      enemyLetter: 'بدون ادوات محاصره کافی، پشت این باروها زمین‌گیر خواهید شد!',
      comp: { infantryPct: 40, archerPct: 40, cavalryPct: 20 },
    },
    {
      empireName: 'امپراتوری آشور',
      battleTitle: 'سقوط ارگ بزرگ نینوا (نبرد پایانی عصر ۱)',
      commanderName: 'سین‌شارایشکون',
      commanderTitle: 'پادشاه واپسین آشور',
      historicalContext: 'بزرگ‌ترین نبرد عصر ماد: فتح کامل پایتخت آشور و گشایش راه به سوی امپراتوری هخامنشی.',
      persianLetter: 'عصر ستم نینوا همین امروز پایان می‌یابد؛ پرچم ایران بر فراز این شهر برافراشته می‌شود.',
      enemyLetter: 'تا آخرین سنگ و آخرین سرباز از تاج‌وتخت آشور دفاع خواهم کرد!',
      comp: { infantryPct: 38, archerPct: 34, cavalryPct: 28 },
    },
  ],

  // ===== ERA 2: ACHAEMENID (10 Challenges against Lydia, Babylon, Egypt & Greece) =====
  2: [
    {
      empireName: 'پادشاهی لیدیه',
      battleTitle: 'نبرد پتریا در آناتولی',
      commanderName: 'کرزوس',
      commanderTitle: 'پادشاه ثروتمند لیدیه',
      historicalContext: 'سواره‌نظام مشهور لیدیه به مرزهای غربی امپراتوری هخامنشی یورش آورده است.',
      persianLetter: 'ای کرزوس! پیش از آنکه ثروت سارد را در قمار جنگ از دست بدهی بازگرد.',
      enemyLetter: 'گنجینه لیدیه و سواران زره‌پوش من، پارس را در یک روز درهم می‌کوبند!',
      comp: { infantryPct: 25, archerPct: 20, cavalryPct: 55 },
    },
    {
      empireName: 'پادشاهی لیدیه',
      battleTitle: 'محاصره ارگ سارد',
      commanderName: 'پکتیاس',
      commanderTitle: 'دژبان سارد',
      historicalContext: 'دژ صخره‌ای سارد روی تپه‌ای بلند بنا شده و نیازمند برج‌های محاصره هخامنشی است.',
      persianLetter: 'دروازه‌های سارد را بگشایید تا شهر و بازرگانانش در امان بمانند.',
      enemyLetter: 'هیچ سپاهی تاکنون از دیوارهای صخره‌ای سارد بالا نرفته است!',
      comp: { infantryPct: 45, archerPct: 40, cavalryPct: 15 },
    },
    {
      empireName: 'امپراتوری بابل نو',
      battleTitle: 'نبرد اوپیس کنار دجله',
      commanderName: 'بلشصر',
      commanderTitle: 'ولیعهد و سردار بابل',
      historicalContext: 'سپاه بابل در ساحل دجله صف‌آرایی کرده تا مانع رسیدن کوروش بزرگ به دروازه ایشتار شود.',
      persianLetter: 'مردم بابل خواستار صلح و دادگری‌اند؛ سلاح‌ها را زمین بگذارید.',
      enemyLetter: 'دژهای بابل تا ابد پایدارند؛ پارس پشت دیوارهای ما نابود می‌شود!',
      comp: { infantryPct: 55, archerPct: 30, cavalryPct: 15 },
    },
    {
      empireName: 'امپراتوری بابل نو',
      battleTitle: 'دروازه بزرگ ایشتار',
      commanderName: 'نبونید',
      commanderTitle: 'پادشاه بابل',
      historicalContext: 'دیوارهای دوگانه بابل آزمون واقعی قدرت برج‌های محاصره و گارد جاویدان شماست.',
      persianLetter: 'با صلح وارد بابل می‌شویم و معابد را در امان می‌داریم؛ تسلیم شوید.',
      enemyLetter: 'تا وقتی آب فرات جاری است، دروازه ایشتار گشوده نخواهد شد!',
      comp: { infantryPct: 40, archerPct: 40, cavalryPct: 20 },
    },
    {
      empireName: 'مصر باستان',
      battleTitle: 'نبرد پلوزیوم در دلتای نیل',
      commanderName: 'پسامتیک سوم',
      commanderTitle: 'فرعون مصر',
      historicalContext: 'دژ مرزی پلوزیوم کلید ورود به سرزمین مصر است و با کمانداران و ارابه‌ها محافظت می‌شود.',
      persianLetter: 'دروازه مصر را بگشایید تا در امنیت شاهنشاهی چهار گوشه جهان باشید.',
      enemyLetter: 'خدایان نیل و تیراندازان ما این شنزار را گورستان سپاه شما می‌کنند!',
      comp: { infantryPct: 35, archerPct: 45, cavalryPct: 20 },
    },
    {
      empireName: 'اتحادیه ایونیه',
      battleTitle: 'بندر مستحکم میلتوس',
      commanderName: 'آریستاگوراس',
      commanderTitle: 'حاکم شورشگر ایونیه',
      historicalContext: 'شهرهای ساحلی ایونیه با حمایت آتن سر به شورش برداشته‌اند.',
      persianLetter: 'پیمان صلح را شکستید؛ اکنون سپاه هخامنشی نظم را به سواحل بازمی‌گرداند.',
      enemyLetter: 'ناوگان و هوپلیت‌های یونان هرگز برابر فرمانروایی شرق خم نمی‌شوند!',
      comp: { infantryPct: 60, archerPct: 25, cavalryPct: 15 },
    },
    {
      empireName: 'اتحادیه یونان',
      battleTitle: 'دشت ماراتون',
      commanderName: 'میلتیادس',
      commanderTitle: 'سردار آتن',
      historicalContext: 'فالانکس پیاده‌نظام یونان در ساحل صف کشیده است. کمانداران پارسی (+۴۰٪ برابر پیاده) سرنوشت‌سازند.',
      persianLetter: 'آتن باید پاسخ آتش زدن سارد را بدهد؛ تسلیم شوید تا شهر سالم بماند.',
      enemyLetter: 'دیوار سپرهای برنزی ما هر هجومی را درهم خواهد شکست!',
      comp: { infantryPct: 70, archerPct: 20, cavalryPct: 10 },
    },
    {
      empireName: 'اتحادیه یونان',
      battleTitle: 'تنگه ترموپیل',
      commanderName: 'لئونیداس',
      commanderTitle: 'پادشاه اسپارت',
      historicalContext: 'نخبه‌ترین پیاده‌نظام یونان در تنگه صخره‌ای راه را بسته‌اند.',
      persianLetter: 'سلاح‌هایتان را بر زمین بگذارید تا با احترام در شاهنشاهی زیست کنید.',
      enemyLetter: 'بیا و آن‌ها را خودت بردار! هر قدم اینجا بهای سنگینی دارد!',
      comp: { infantryPct: 75, archerPct: 15, cavalryPct: 10 },
    },
    {
      empireName: 'اتحادیه یونان',
      battleTitle: 'محاصره آکروپولیس آتن',
      commanderName: 'تمیستوکلس',
      commanderTitle: 'استراتگوس آتن',
      historicalContext: 'مدافعان آتن پشت باروی سنگی آکروپولیس پناه گرفته‌اند و با رگبار تیر دفاع می‌کنند.',
      persianLetter: 'درفش هخامنشی امروز بر فراز آکروپولیس برافراشته خواهد شد.',
      enemyLetter: 'سنگ‌های آکروپولیس سپر ما هستند؛ پیروزی آسان نخواهید داشت!',
      comp: { infantryPct: 35, archerPct: 50, cavalryPct: 15 },
    },
    {
      empireName: 'اتحادیه یونان',
      battleTitle: 'نبرد بزرگ پلاته (نبرد پایانی عصر ۲)',
      commanderName: 'پائوسانیاس',
      commanderTitle: 'فرمانده کل اتحادیه یونان',
      historicalContext: 'تمام دولت‌شهرهای یونان در آخرین و بزرگ‌ترین نبرد عصر هخامنشی گرد هم آمده‌اند.',
      persianLetter: 'گارد جاویدان، گردونه‌رانان و کمانداران پارسی امروز سرنوشت اژه را رقم می‌زنند.',
      enemyLetter: 'امروز یا آزادی یونان تثبیت می‌شود یا همه با افتخار می‌جنگیم!',
      comp: { infantryPct: 45, archerPct: 30, cavalryPct: 25 },
    },
  ],

  // ===== ERA 3: PARTHIAN (10 Challenges against Seleucids & Roman Legions) =====
  3: [
    {
      empireName: 'دولت سلوکی',
      battleTitle: 'آزادسازی نسا و پارت',
      commanderName: 'آندراگوراس',
      commanderTitle: 'ساتراپ سلوکی',
      historicalContext: 'سواران اشکانی برای بیرون راندن آخرین پایگاه سلوکی در شرق ایران به پا خاسته‌اند.',
      persianLetter: 'زمان حاکمیت بیگانگان بر ایران به سر رسیده است؛ شهر نسا را واگذار کنید.',
      enemyLetter: 'فالانکس مقدونی ما شورش سواران صحرا را در نطفه خفه می‌کند!',
      comp: { infantryPct: 65, archerPct: 20, cavalryPct: 15 },
    },
    {
      empireName: 'دولت سلوکی',
      battleTitle: 'فتح هگمتانه و میان‌رودان',
      commanderName: 'آنتیوخوس هفتم',
      commanderTitle: 'پادشاه سلوکی',
      historicalContext: 'آخرین ارتش بزرگ سلوکی برای پس گرفتن شهرهای مرکزی ایران وارد میدان شده است.',
      persianLetter: 'تیرهای سواران پارت از هر سو محاصره‌تان کرده است؛ بازگردید.',
      enemyLetter: 'میراث اسکندر را به سواران پارت نخواهیم سپرد!',
      comp: { infantryPct: 50, archerPct: 30, cavalryPct: 20 },
    },
    {
      empireName: 'جمهوری روم',
      battleTitle: 'گذرگاه فرات در زوگما',
      commanderName: 'پوبلیوس کراسوس',
      commanderTitle: 'فرمانده سواران گال روم',
      historicalContext: 'پیشقراولان سواره‌نظام روم از رود فرات گذشته‌اند تا راه را برای لژیون‌های اصلی باز کنند.',
      persianLetter: 'پیمان مرزی فرات را شکستید؛ پاسخ آن را همین‌جا خواهید گرفت.',
      enemyLetter: 'سواران گال روم از هیچ کمانداری نمی‌هراسند؛ حمله کنید!',
      comp: { infantryPct: 25, archerPct: 20, cavalryPct: 55 },
    },
    {
      empireName: 'لژیون‌های روم',
      battleTitle: 'نبرد حماسی حران',
      commanderName: 'مارکوس کراسوس',
      commanderTitle: 'کنسول و سردار روم',
      historicalContext: 'هفت لژیون مجهز روم در دشت باز حران گرفتار تاکتیک تیراندازی پارتی سورنا شده‌اند.',
      persianLetter: 'ای کراسوس! طمع تو به طلای شرق، سرنوشت لژیون‌هایت را در ریگزار حران رقم می‌زند.',
      enemyLetter: 'عقاب‌های روم هرگز عقب نمی‌نشینند! با سپرهای لاک‌پشتی پیش بروید!',
      comp: { infantryPct: 65, archerPct: 15, cavalryPct: 20 },
    },
    {
      empireName: 'لژیون‌های روم',
      battleTitle: 'دژ کارهه در شام',
      commanderName: 'کاسیوس لونگینوس',
      commanderTitle: 'فرمانده بازمانده لژیون‌ها',
      historicalContext: 'بازماندگان سپاه روم پشت باروی سنگی کارهه سنگر گرفته‌اند. منجنیق آتشین کلید پیروزی است.',
      persianLetter: 'لژیون‌هایتان شکسته شده‌اند؛ دژ را تسلیم کنید تا جانتان در امان بماند.',
      enemyLetter: 'پشت دیوارهای کارهه تا رسیدن کمک از روم مقاومت خواهیم کرد!',
      comp: { infantryPct: 45, archerPct: 40, cavalryPct: 15 },
    },
    {
      empireName: 'لژیون‌های روم',
      battleTitle: 'پیشروی به انطاکیه',
      commanderName: 'ونتی‌دیوس',
      commanderTitle: 'لگاتوس سپاه شرق',
      historicalContext: 'روم برای جلوگیری از سقوط شام، کمانداران و منجنیق‌های خود را بر تپه‌ها مستقر کرده است.',
      persianLetter: 'سواران پاکور چون صاعقه از فرات گذشته‌اند؛ راه را باز کنید.',
      enemyLetter: 'این تپه‌ها پایان پیشروی اشکانیان خواهد بود!',
      comp: { infantryPct: 35, archerPct: 45, cavalryPct: 20 },
    },
    {
      empireName: 'لژیون‌های روم',
      battleTitle: 'محاصره فراسپا',
      commanderName: 'مارک آنتونی',
      commanderTitle: 'فرمانده کل شرق روم',
      historicalContext: 'مارک آنتونی با بزرگ‌ترین لشکرکشی روم به سوی آذربایجان ایران تاخته است.',
      persianLetter: 'قطار محاصره‌ات را نابود کردیم؛ پیش از رسیدن زمستان خاک ایران را ترک کن!',
      enemyLetter: 'با شانزده لژیون آمده‌ام تا انتقام حران را از پارت بگیرم!',
      comp: { infantryPct: 50, archerPct: 25, cavalryPct: 25 },
    },
    {
      empireName: 'لژیون‌های روم',
      battleTitle: 'دژ مرزی نصیبین',
      commanderName: 'کوربولو',
      commanderTitle: 'سردار منظم روم',
      historicalContext: 'قلعه مستحکم نصیبین کلید تسلط بر شمال میان‌رودان است.',
      persianLetter: 'آتش منجنیق‌های اشکانی باروهای نصیبین را درهم خواهد شکست.',
      enemyLetter: 'دژهای مرزی روم شکست‌ناپذیرند؛ سپاهتان را هدر ندهید!',
      comp: { infantryPct: 45, archerPct: 35, cavalryPct: 20 },
    },
    {
      empireName: 'امپراتوری روم',
      battleTitle: 'مقاومت حترا',
      commanderName: 'تراژان',
      commanderTitle: 'امپراتور فاتح روم',
      historicalContext: 'امپراتور روم شخصاً برای تسخیر دژ کویری حترا و تیسفون لشکر کشیده است.',
      persianLetter: 'بیابان‌های ایران و تیرهای پارت، غرور روم را در برابر حترا خواهند شکست.',
      enemyLetter: 'هیچ شهری در برابر امپراتور روم دوام نیاورده است!',
      comp: { infantryPct: 40, archerPct: 30, cavalryPct: 30 },
    },
    {
      empireName: 'امپراتوری روم',
      battleTitle: 'نبرد بزرگ نصیبین (نبرد پایانی عصر ۳)',
      commanderName: 'ماکرینوس',
      commanderTitle: 'امپراتور روم',
      historicalContext: 'سه‌روز نبرد خونین که در آن سواران زره‌پوش و کمانداران پارت، روم را به پرداخت غرامت سنگین وادار کردند.',
      persianLetter: 'امروز برتری سپاه اشکانی برای همیشه در تاریخ ثبت خواهد شد!',
      enemyLetter: 'تمام لژیون‌های شرق روم در این دشت برای افتخار امپراتوری می‌جنگند!',
      comp: { infantryPct: 38, archerPct: 32, cavalryPct: 30 },
    },
  ],

  // ===== ERA 4: SASANIAN (10 Challenges against Byzantium & Hephthalites) =====
  4: [
    {
      empireName: 'امپراتوری روم شرقی',
      battleTitle: 'نبرد میسیخه',
      commanderName: 'گوردیان سوم',
      commanderTitle: 'امپراتور جوان روم',
      historicalContext: 'نخستین آزمون بزرگ شاهنشاهی نوپای ساسانی در برابر لشکرکشی امپراتور روم به تیسفون.',
      persianLetter: 'دوره جدید ایرانشهر آغاز شده است؛ اسواران ساسانی پاسخ تجاوزتان را می‌دهند.',
      enemyLetter: 'روم راه تیسفون را می‌شناسد؛ هیچ پادشاه جدیدی سد راهمان نمی‌شود!',
      comp: { infantryPct: 55, archerPct: 25, cavalryPct: 20 },
    },
    {
      empireName: 'امپراتوری روم شرقی',
      battleTitle: 'نبرد ادسا و اسارت قیصر',
      commanderName: 'والرین',
      commanderTitle: 'امپراتور روم',
      historicalContext: 'لشکر هفتادهزار نفری والرین پشت دیوارهای ادسا به دام اسواران و فیل‌های جنگی افتاده است.',
      persianLetter: 'ای والرین! محاصره کامل شده است؛ برای حفظ جان سپاهت تسلیم شو.',
      enemyLetter: 'قیصر روم هرگز تسلیم نخواهد شد؛ صفوف را محکم کنید!',
      comp: { infantryPct: 50, archerPct: 30, cavalryPct: 20 },
    },
    {
      empireName: 'امپراتوری بیزانس',
      battleTitle: 'دژ مرزی آمیدا',
      commanderName: 'کنستانتیوس',
      commanderTitle: 'فرمانده باروی آمیدا',
      historicalContext: 'قلعه سیاه‌سنگ آمیدا یکی از مستحکم‌ترین دژهای تاریخ است و به فیل‌های جنگی نیاز دارد.',
      persianLetter: 'با فیل‌های جنگی و منجنیق‌های آتشین، حتی سنگ‌های سیاه آمیدا نیز فرو می‌ریزند.',
      enemyLetter: 'هفتاد روز است که پشت این دیوارها ایستاده‌ایم و تسلیم نمی‌شویم!',
      comp: { infantryPct: 40, archerPct: 45, cavalryPct: 15 },
    },
    {
      empireName: 'هپتالیان شرق',
      battleTitle: 'گذرگاه رود جیحون',
      commanderName: 'آخشونوار',
      commanderTitle: 'پادشاه سواران هپتالی',
      historicalContext: 'سواران چابک هپتالی به مرزهای خراسان تاخته‌اند. پیاده‌نظام سنگین ساسانی (+۴۰٪ برابر سواره) ضروری است.',
      persianLetter: 'خراسان مرز استوار ایرانشهر است؛ به آن سوی جیحون بازگردید.',
      enemyLetter: 'سواران استپ‌های شرق هیچ دیواری را به رسمیت نمی‌شناسند!',
      comp: { infantryPct: 15, archerPct: 25, cavalryPct: 60 },
    },
    {
      empireName: 'امپراتوری بیزانس',
      battleTitle: 'دژ استراتژیک دارا',
      commanderName: 'بلیزاریوس',
      commanderTitle: 'سردار بزرگ بیزانس',
      historicalContext: 'بیزانس برخلاف عهدنامه، دژ عظیم دارا را دقیقاً روبه‌روی مرز ایران ساخته است.',
      persianLetter: 'بنای دژ دارا نقض آشکار صلح بود؛ امروز آن را به تسخیر ایرانشهر درمی‌آوریم.',
      enemyLetter: 'خندق‌های مهندسی‌شده دارا اسواران زره‌پوش شما را متوقف خواهند کرد!',
      comp: { infantryPct: 35, archerPct: 30, cavalryPct: 35 },
    },
    {
      empireName: 'امپراتوری بیزانس',
      battleTitle: 'نبرد کالینیکوم کنار فرات',
      commanderName: 'سایتاس',
      commanderTitle: 'سردار سواره کاتافراکت بیزانس',
      historicalContext: 'نبرد سنگین سواره‌نظام دو ابرقدرت جهان در کرانه رود فرات.',
      persianLetter: 'اسواران ایرانشهر امروز برتری خود را در میدان باز ثابت می‌کنند.',
      enemyLetter: 'کاتافراکت‌های قسطنطنیه آماده درهم شکستن جناحین شما هستند!',
      comp: { infantryPct: 25, archerPct: 25, cavalryPct: 50 },
    },
    {
      empireName: 'امپراتوری بیزانس',
      battleTitle: 'فتح کلان‌شهر انطاکیه',
      commanderName: 'ژرمانوس',
      commanderTitle: 'والی انطاکیه',
      historicalContext: 'پایتخت شرقی بیزانس در برابر سپاه انوشیروان دادگر قرار گرفته است.',
      persianLetter: 'دروازه‌های انطاکیه را بگشایید تا شکوه شهر از آتش محاصره در امان بماند.',
      enemyLetter: 'باروهای سه‌گانه انطاکیه نگین بیزانس است و سقوط نخواهد کرد!',
      comp: { infantryPct: 40, archerPct: 40, cavalryPct: 20 },
    },
    {
      empireName: 'خاقانات و هپتالیان',
      battleTitle: 'دژ بلخ و سمرقند',
      commanderName: 'گاتفر',
      commanderTitle: 'فرمانده ائتلاف شرق',
      historicalContext: 'آخرین پایگاه مهاجمان شرقی در خراسان بزرگ باید برای همیشه پاکسازی شود.',
      persianLetter: 'امنیت جاده ابریشم تنها با پرچم ساسانی در بلخ تضمین می‌شود.',
      enemyLetter: 'در این کوهستان‌های بلند هرگز ما را شکست نخواهید داد!',
      comp: { infantryPct: 25, archerPct: 35, cavalryPct: 40 },
    },
    {
      empireName: 'امپراتوری بیزانس',
      battleTitle: 'تنگه بسفر و کالسدون',
      commanderName: 'هراکلیوس',
      commanderTitle: 'امپراتور بیزانس',
      historicalContext: 'سپاه شهربراز و شاهین به پشت دروازه‌های قسطنطنیه رسیده‌اند.',
      persianLetter: 'از سند تا بسفر در سایه درفش ایرانشهر است؛ صلح عادلانه را بپذیرید.',
      enemyLetter: 'تا آخرین کشتی و آخرین دیوار از پایتخت امپراتوری دفاع می‌کنیم!',
      comp: { infantryPct: 40, archerPct: 35, cavalryPct: 25 },
    },
    {
      empireName: 'ائتلاف بیزانس و هپتالیان',
      battleTitle: 'نبرد جاودانگی ایرانشهر (چالش ۴۰ - نهایی)',
      commanderName: 'ژوستینین و خاقان شرق',
      commanderTitle: 'ائتلاف بزرگ دو جبهه',
      historicalContext: 'بزرگ‌ترین آزمون نهایی بازی! پیروزی در چالش چهلم، نام شما را به عنوان بزرگ‌ترین شاهنشاه تاریخ جاودان می‌سازد.',
      persianLetter: 'تمام اسواران، کمانداران آتشین و فیل‌های جنگی ایرانشهر برای پیروزی نهایی به پیش!',
      enemyLetter: 'ائتلاف شرق و غرب امروز سرنوشت تاریخ را تعیین خواهد کرد!',
      comp: { infantryPct: 34, archerPct: 33, cavalryPct: 33 },
    },
  ],
};

function buildAll40Campaigns(): CampaignStage[] {
  const list: CampaignStage[] = [];
  const eras: EraId[] = [1, 2, 3, 4];
  let order = 1;

  for (const era of eras) {
    const seeds = ERA_STAGES[era];
    seeds.forEach((seed, idx) => {
      const stageInEra = idx + 1;
      // Smooth exponential progression across all 40 stages (1..40)
      const prog = Math.pow(1.195, order - 1);
      const wallLevel = Math.min(40, order);
      const reqSiege = Math.round(65 * Math.pow(1.185, order - 1));
      const enemyAtk = Math.round(310 * prog);
      const enemyDef = Math.round(350 * prog);
      const totalUnits = Math.round(28 * Math.pow(1.12, order - 1));

      list.push({
        id: `camp_e${era}_${stageInEra}`,
        order,
        era,
        stageInEra,
        empireName: seed.empireName,
        battleTitle: seed.battleTitle,
        commanderName: seed.commanderName,
        commanderTitle: seed.commanderTitle,
        historicalContext: seed.historicalContext,
        persianLetter: seed.persianLetter,
        enemyLetter: seed.enemyLetter,
        enemyWallLevel: wallLevel,
        requiredSiegePower: reqSiege,
        enemyComposition: seed.comp,
        enemyPower: {
          attack: enemyAtk,
          defense: enemyDef,
          totalUnits,
        },
        rewards: {
          food: Math.round(420 * Math.pow(1.16, order - 1)),
          wood: Math.round(380 * Math.pow(1.16, order - 1)),
          stone: Math.round(380 * Math.pow(1.16, order - 1)),
          iron: Math.round(280 * Math.pow(1.16, order - 1)),
          gold: Math.round(10 + era * 6 + stageInEra * 2.5),
        },
      });
      order += 1;
    });
  }
  return list;
}

export const CAMPAIGNS: CampaignStage[] = buildAll40Campaigns();
