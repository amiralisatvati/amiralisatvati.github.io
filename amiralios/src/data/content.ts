import {
  ApproachStep,
  CertificateCategory,
  Locale,
  ProjectCategory,
  ProjectItem,
  SkillNode,
  StoryMilestone,
} from '../types';

export const PROJECT_CATEGORIES: Array<{
  key: ProjectCategory;
  label: Record<Locale, string>;
}> = [
  { key: 'All', label: { en: 'All', fa: 'همه' } },
  { key: 'Data Analysis', label: { en: 'Data Analysis', fa: 'تحلیل داده' } },
  {
    key: 'Statistical Computing',
    label: { en: 'Statistical Computing', fa: 'محاسبات آماری' },
  },
  {
    key: 'Business Intelligence',
    label: { en: 'Business Intelligence', fa: 'هوش تجاری' },
  },
  { key: 'Machine Learning', label: { en: 'Machine Learning', fa: 'یادگیری ماشین' } },
  { key: 'Research', label: { en: 'Research', fa: 'پژوهش' } },
  {
    key: 'Creative Development',
    label: { en: 'Creative Development', fa: 'توسعه خلاقانه' },
  },
];

export const CERTIFICATE_CATEGORIES: Array<{
  key: CertificateCategory;
  label: Record<Locale, string>;
}> = [
  { key: 'All', label: { en: 'All', fa: 'همه' } },
  { key: 'Statistics', label: { en: 'Statistics', fa: 'آمار' } },
  { key: 'Data Analysis', label: { en: 'Data Analysis', fa: 'تحلیل داده' } },
  { key: 'Programming', label: { en: 'Programming', fa: 'برنامه‌نویسی' } },
  { key: 'Machine Learning', label: { en: 'Machine Learning', fa: 'یادگیری ماشین' } },
  {
    key: 'Artificial Intelligence',
    label: { en: 'Artificial Intelligence', fa: 'هوش مصنوعی' },
  },
  {
    key: 'Business Intelligence',
    label: { en: 'Business Intelligence', fa: 'هوش تجاری' },
  },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'rview',
    index: '01',
    category: 'Statistical Computing',
    categoryFa: 'محاسبات آماری',
    title: 'RView',
    titleFa: 'آر‌ویو (RView)',
    summary: 'A reporting package for R that creates structured HTML statistical reports.',
    summaryFa:
      'یک بسته گزارش‌سازی برای زبان R که گزارش‌های آماری HTML ساختارمند تولید می‌کند.',
    image: '/src/assets/images/project_rview_1798048562689.jpg',
    imageAlt:
      'Minimalist ivory statistical folio sheets and embossed teal geometric diagrams resting beside a brass ruler',
    visualType: 'image',
    accent: '#0F766E',
    technologies: ['R', 'HTML', 'CSS', 'Statistical Reporting'],
    technologiesFa: ['R', 'HTML', 'CSS', 'گزارش‌سازی آماری'],
    githubUrl: 'https://github.com/amiralisatvati/RView',
    liveUrl: '',
    problem:
      'Raw console output in R makes exploratory findings difficult to share clearly with non-technical readers or archive neatly.',
    problemFa:
      'خروجی خام کنسول در R باعث می‌شود یافته‌های اکتشافی به‌سختی برای مخاطبان غیرتخصصی ارائه یا به‌صورت منظم بایگانی شوند.',
    methodology:
      'Designed a structured reporting workflow in R that organizes descriptive summaries, diagnostic views, and visual sections into clean standalone HTML documents.',
    methodologyFa:
      'طراحی یک جریان کاری گزارش‌سازی ساختارمند در R که خلاصه‌های توصیفی، نماهای تشخیصی و بخش‌های بصری را در اسناد HTML مستقل و خوانا سازمان‌دهی می‌کند.',
    caseStudy: [
      'RView focuses on bridging statistical computation and clear presentation by transforming routine analytical outputs directly into readable HTML reports.',
      'Instead of copying tables between tools, the package structures output hierarchically so datasets, summaries, and observations stay cohesive in one shareable file.',
      'The project reflects an ongoing interest in reproducible workflows and thoughtful typographic presentation of statistical information.',
    ],
    caseStudyFa: [
      'پروژه RView بر پیوند میان محاسبات آماری و ارائه شفاف تمرکز دارد و خروجی‌های تحلیلی را مستقیماً به گزارش‌های HTML خوانا تبدیل می‌کند.',
      'به‌جای کپی کردن جداول بین ابزارهای مختلف، این بسته خروجی را به‌صورت سلسله‌مراتبی ساختاردهی می‌کند تا داده‌ها، خلاصه‌ها و مشاهدات در یک فایل منسجم باقی بمانند.',
      'این پروژه بازتاب علاقه مستمر به جریان‌های کاری تکرارپذیر و تایپوگرافی دقیق برای ارائه اطلاعات آماری است.',
    ],
    motif: 'distribution',
  },
  {
    id: 'filimo-analytics',
    index: '02',
    category: 'Business Intelligence',
    categoryFa: 'هوش تجاری',
    title: 'Filimo Analytics',
    titleFa: 'تحلیل فیلیمو',
    summary:
      'A Power BI dashboard exploring movies, ratings, genres, actors, and related data.',
    summaryFa:
      'داشبورد Power BI برای بررسی فیلم‌ها، امتیازها، ژانرها، بازیگران و داده‌های مرتبط.',
    image: '/src/assets/images/project_filimo_1798048563233.jpg',
    imageAlt:
      'Cascading translucent amber and teal acrylic frames suspended against deep charcoal',
    visualType: 'image',
    accent: '#F59E0B',
    technologies: ['Power BI', 'Data Modeling', 'DAX', 'Data Visualization'],
    technologiesFa: ['Power BI', 'مدل‌سازی داده', 'DAX', 'مصورسازی داده'],
    githubUrl: '',
    liveUrl: '',
    problem:
      'Entertainment catalogs contain overlapping genres, cast relationships, and audience ratings that are hard to compare without an integrated visual view.',
    problemFa:
      'کاتالوگ‌های فیلم و سریال شامل ژانرهای هم‌پوشان، ارتباط بازیگران و امتیازهای مخاطبان هستند که مقایسه آن‌ها بدون نمای بصری یکپارچه دشوار است.',
    methodology:
      'Cleaned and modeled tabular catalog records in Power BI, structuring relationships across titles, genres, and cast members for interactive slicing and visual storytelling.',
    methodologyFa:
      'پاک‌سازی و مدل‌سازی داده‌های جدولی کاتالوگ در Power BI و تعریف روابط میان آثار، ژانرها و عوامل برای کاوش تعاملی و داستان‌گویی بصری.',
    caseStudy: [
      'Built as a business intelligence exploration of streaming cinema metadata, connecting ratings, genre distributions, and recurring cast networks.',
      'The layout prioritizes visual hierarchy and effortless filtering so viewers can shift from broad catalog patterns down to individual titles and collaborators.',
      "Special attention was placed on reducing clutter and guiding the reader's eye with disciplined color pairing.",
    ],
    caseStudyFa: [
      'این پروژه به‌عنوان یک مطالعه هوش تجاری روی فراداده‌های سینمایی طراحی شده و امتیازها، توزیع ژانرها و شبکه عوامل را به هم متصل می‌کند.',
      'چیدمان گزارش بر سلسله‌مراتب بصری و فیلترینگ روان تأکید دارد تا کاربر بتواند از الگوهای کلان کاتالوگ به آثار و عوامل مشخص حرکت کند.',
      'توجه ویژه به حذف شلوغی بصری و هدایت نگاه مخاطب از طریق پالت رنگی هدفمند شده است.',
    ],
    motif: 'bars',
  },
  {
    id: 'hr-analytics',
    index: '03',
    category: 'Data Analysis',
    categoryFa: 'تحلیل داده',
    title: 'HR Analytics',
    titleFa: 'تحلیل منابع انسانی',
    summary:
      'A human resources analytics dashboard with visualizations and business insights.',
    summaryFa:
      'داشبورد تحلیل منابع انسانی با مصورسازی‌های هدفمند و بینش‌های کسب‌وکار.',
    image: '/src/assets/images/project_hr_analytics_1798048562848.jpg',
    imageAlt:
      'Translucent frosted glass blocks with teal and coral balance pins arranged on warm travertine stone',
    visualType: 'image',
    accent: '#E8795A',
    technologies: ['Power BI', 'Data Analysis', 'KPI Design', 'Storytelling'],
    technologiesFa: ['Power BI', 'تحلیل داده', 'طراحی شاخص‌ها', 'داستان‌گویی با داده'],
    githubUrl: '',
    liveUrl: '',
    problem:
      'People-related datasets often remain fragmented across departments, obscuring workforce patterns that support thoughtful organizational decisions.',
    problemFa:
      'داده‌های مرتبط با نیروی انسانی معمولاً در بخش‌های مختلف پراکنده‌اند و الگوهای سازمانی را برای تصمیم‌گیری دقیق پنهان نگه می‌دارند.',
    methodology:
      'Structured workforce records into cohesive visual summaries focused on composition, distribution across teams, and clear executive reading paths.',
    methodologyFa:
      'ساختاردهی داده‌های نیروی انسانی در قالب گزارش‌های بصری منسجم با تمرکز بر ترکیب تیم‌ها، توزیع ویژگی‌ها و مسیر خوانش شفاف برای مدیران.',
    caseStudy: [
      'Explores how human resources questions can be framed visually without overwhelming decision-makers with dense tables.',
      'Combines concise indicator views with comparative charts that invite follow-up questions about retention, workload balance, and team structure.',
      'Emphasizes calm, respectful visual design suited for people-centered analytics.',
    ],
    caseStudyFa: [
      'این پروژه بررسی می‌کند که چگونه می‌توان پرسش‌های منابع انسانی را بدون شلوغی جداول سنگین، به‌صورت بصری و قابل فهم مطرح کرد.',
      'نماهای شاخص خلاصه را با نمودارهای مقایسه‌ای ترکیب می‌کند تا پرسش‌های تکمیلی درباره ماندگاری، تعادل کاری و ساختار تیم‌ها شکل بگیرد.',
      'رویکرد طراحی بر آرامش بصری و خوانایی بالا در تحلیل‌های انسان‌محور استوار است.',
    ],
    motif: 'scatter',
  },
  {
    id: 'statistical-research',
    index: '04',
    category: 'Research',
    categoryFa: 'پژوهش',
    title: 'Statistical Research',
    titleFa: 'پژوهش آماری',
    summary:
      'Research involving antimicrobial biofilm inhibition, dose-response relationships, and statistical comparisons.',
    summaryFa:
      'پژوهش پیرامون مهار بیوفیلم ضدمیکروبی، روابط دوز-پاسخ و مقایسه‌های آماری.',
    image: '/src/assets/images/project_biofilm_research_1798048565039.jpg',
    imageAlt:
      'Overlapping optical glass lenses with delicate teal and muted coral diffusion halos on warm cotton paper',
    visualType: 'image',
    accent: '#0F766E',
    technologies: ['R', 'SPSS', 'Dose-Response', 'Hypothesis Testing'],
    technologiesFa: ['R', 'SPSS', 'روابط دوز-پاسخ', 'آزمون فرض'],
    githubUrl: '',
    liveUrl: '',
    problem:
      'Experimental measurements across varying concentrations require rigorous statistical comparison to distinguish genuine inhibition patterns from random variation.',
    problemFa:
      'اندازه‌گیری‌های آزمایشگاهی در غلظت‌های مختلف نیازمند مقایسه آماری دقیق هستند تا الگوهای واقعی مهار از نوسان تصادفی تفکیک شوند.',
    methodology:
      'Evaluated experimental groups using assumption checks, comparative statistical testing, and dose-response visualization to support careful interpretation.',
    methodologyFa:
      'بررسی گروه‌های آزمایشی با کنترل پیش‌فرض‌ها، آزمون‌های مقایسه‌ای آماری و ترسیم منحنی‌های دوز-پاسخ برای تفسیر دقیق و محتاطانه.',
    caseStudy: [
      'Academic statistical collaboration centered on antimicrobial biofilm inhibition experiments across multiple concentration levels.',
      'Focused on matching research questions to appropriate inferential procedures, checking distributional assumptions, and communicating uncertainty transparently.',
      'Demonstrates how formal statistical reasoning supports empirical scientific inquiry.',
    ],
    caseStudyFa: [
      'همکاری پژوهشی آماری با محوریت آزمایش‌های مهار بیوفیلم ضدمیکروبی در سطوح مختلف غلظت.',
      'تمرکز بر تطبیق پرسش پژوهش با روش‌های استنباطی مناسب، بررسی پیش‌فرض‌های توزیعی و بیان شفاف عدم قطعیت.',
      'نشان می‌دهد چگونه استدلال آماری دقیق از پژوهش علمی تجربی پشتیبانی می‌کند.',
    ],
    motif: 'curve',
  },
  {
    id: 'ml-practice',
    index: '05',
    category: 'Machine Learning',
    categoryFa: 'یادگیری ماشین',
    title: 'Machine Learning Practice',
    titleFa: 'تمرین‌های یادگیری ماشین',
    summary:
      'Python exercises and notebooks involving supervised learning, unsupervised learning, and model evaluation.',
    summaryFa:
      'تمرین‌ها و نوت‌بوک‌های پایتون شامل یادگیری با نظارت، بدون نظارت و ارزیابی مدل.',
    image: '',
    imageAlt:
      'Abstract geometric decision boundary and clustering illustration rendered in teal, amber, coral, and charcoal',
    visualType: 'svg-ml',
    accent: '#0F766E',
    technologies: ['Python', 'Supervised Learning', 'Unsupervised Learning', 'Evaluation'],
    technologiesFa: ['پایتون', 'یادگیری با نظارت', 'یادگیری بدون نظارت', 'ارزیابی مدل'],
    githubUrl: '',
    liveUrl: '',
    problem:
      'Moving from classical statistics toward predictive modeling requires hands-on practice with model pipelines, bias-variance trade-offs, and validation discipline.',
    problemFa:
      'گذار از آمار کلاسیک به مدل‌سازی پیش‌بینانه نیازمند تمرین عملی در طراحی پایپ‌لاین مدل، تعادل بایاس-واریانس و اعتبارسنجی دقیق است.',
    methodology:
      'Implemented exploratory notebooks in Python practicing classification, regression, clustering, feature preparation, and structured evaluation metrics.',
    methodologyFa:
      'پیاده‌سازی نوت‌بوک‌های آموزشی و اکتشافی در پایتون شامل طبقه‌بندی، رگرسیون، خوشه‌بندی، آماده‌سازی ویژگی و معیارهای ارزیابی مدل.',
    caseStudy: [
      'A living collection of Python study notebooks bridging statistical theory with practical machine learning workflows.',
      'Covers both supervised modeling and unsupervised pattern discovery, placing emphasis on clean train/validation separation and interpretability.',
      'Serves as a personal foundation for predictive modeling and applied data science.',
    ],
    caseStudyFa: [
      'مجموعه‌ای پویا از نوت‌بوک‌های مطالعاتی پایتون که نظریه آماری را به جریان‌های کاری عملی یادگیری ماشین پیوند می‌زند.',
      'شامل مدل‌سازی با نظارت و کشف الگو بدون نظارت با تأکید بر تفکیک صحیح آموزش و اعتبارسنجی و تفسیرپذیری مدل.',
      'زیربنایی شخصی برای مدل‌سازی پیش‌بینانه و علم داده کاربردی.',
    ],
    motif: 'cluster',
  },
  {
    id: 'noqte-maks',
    index: '06',
    category: 'Creative Development',
    categoryFa: 'توسعه خلاقانه',
    title: 'Noqte Maks',
    titleFa: 'نقطه مکث',
    summary: 'A creative Persian literature and poetry web project.',
    summaryFa: 'یک پروژه وب خلاقانه برای ادبیات و شعر فارسی.',
    image: '/src/assets/images/project_noqte_maks_1798048564273.jpg',
    imageAlt:
      'Handmade ivory cotton paper with a single minimalist black ink pause dot and antique brass nib on dark stone',
    visualType: 'image',
    accent: '#F59E0B',
    technologies: ['Web Design', 'Persian Typography', 'Creative Coding', 'Literature'],
    technologiesFa: ['طراحی وب', 'تایپوگرافی فارسی', 'کدنویسی خلاقانه', 'ادبیات'],
    githubUrl: 'https://github.com/amiralisatvati/noqte-maks',
    liveUrl: '',
    problem:
      'Reading Persian poetry online often happens inside cluttered feeds that strip away silence, pacing, and typographic warmth.',
    problemFa:
      'خواندن شعر فارسی در وب اغلب در میان صفحات شلوغ اتفاق می‌افتد و سکوت، مکث و گرمای تایپوگرافی را از بین می‌برد.',
    methodology:
      'Crafted a calm, RTL-first web space built around generous whitespace, Vazirmatn rhythm, and minimal distraction so every verse has room to breathe.',
    methodologyFa:
      'خلق فضایی آرام و راست‌به‌چپ با فضای خالی سخاوتمندانه، ریتم تایپوگرافی وزیرمتن و حداقل حواس‌پرتی تا هر بیت مجال تنفس داشته باشد.',
    caseStudy: [
      "Noqte Maks (literally 'The Point of Pause') explores how digital interfaces can slow down reading rather than accelerate scrolling.",
      'Balances personal love for Persian literature with front-end craft, attention to RTL composition, and minimalist visual storytelling.',
      'A reminder that analytical thinkers also build spaces for warmth, culture, and quiet reflection.',
    ],
    caseStudyFa: [
      '«نقطه مکث» بررسی می‌کند که چگونه رابط‌های دیجیتال می‌توانند به‌جای شتاب دادن به پیمایش، ریتم خواندن را آرام‌تر کنند.',
      'ترکیبی از علاقه شخصی به ادبیات فارسی و مهارت طراحی رابط کاربری، توجه دقیق به چیدمان راست‌به‌چپ و روایت‌گری بصری مینیمال.',
      'یادآوری اینکه ذهن‌های تحلیلی نیز می‌توانند فضاهایی برای لطافت، فرهنگ و تأمل خلق کنند.',
    ],
    motif: 'pause',
  },
];

export const STORY_MILESTONES: StoryMilestone[] = [
  {
    index: '01',
    kicker: { en: 'Foundation', fa: 'پایه آکادمیک' },
    title: {
      en: 'B.Sc. in Statistics, Ferdowsi University of Mashhad',
      fa: 'کارشناسی آمار، دانشگاه فردوسی مشهد',
    },
    body: {
      en: 'Trained in probability theory, inference, experimental design, and structured quantitative reasoning — learning to question assumptions before trusting a number.',
      fa: 'آشنایی عمیق با نظریه احتمال، استنباط آماری، طرح آزمایش و استدلال کمّی ساختارمند؛ جایی که یاد گرفتم پیش از اعتماد به اعداد، پیش‌فرض‌ها را بپرسم.',
    },
    accent: '#0F766E',
  },
  {
    index: '02',
    kicker: { en: 'Curiosity', fa: 'نگاه تحلیلی' },
    title: {
      en: 'Finding rhythm inside uncertainty',
      fa: 'کشف الگو در دل عدم قطعیت',
    },
    body: {
      en: 'Statistics drew me in because it embraces doubt honestly. Rather than claiming certainty, it gives us a disciplined language for weighing evidence and understanding variation.',
      fa: 'آمار برایم جذاب شد چون با تردید صادقانه روبه‌رو می‌شود. به‌جای ادعای قطعیت، زبانی دقیق برای سنجش شواهد و درک پراکندگی به ما می‌دهد.',
    },
    accent: '#F59E0B',
  },
  {
    index: '03',
    kicker: { en: 'Practice', fa: 'ابزارها و تجربه عملی' },
    title: {
      en: 'From formulas to working tools',
      fa: 'از فرمول‌ها تا ابزارهای کاربردی',
    },
    body: {
      en: 'Across R, Python, Power BI, and SPSS, my focus stays consistent: clean reproducible workflows, thoughtful visual framing, and reports that real people can read.',
      fa: 'در کار با R، پایتون، Power BI و SPSS، تمرکزم همیشه بر یک اصل است: جریان کاری تکرارپذیر، چیدمان بصری دقیق و گزارش‌هایی که برای انسان‌ها قابل فهم باشند.',
    },
    accent: '#E8795A',
  },
  {
    index: '04',
    kicker: { en: 'Direction', fa: 'مسیر پیش‌رو' },
    title: {
      en: 'Toward thoughtful data science & storytelling',
      fa: 'به سوی علم داده و داستان‌گویی اثرگذار',
    },
    body: {
      en: 'Growing toward applied data science and business intelligence — pairing statistical rigor with design sensibility and creative coding on the side.',
      fa: 'حرکت به سمت علم داده کاربردی و هوش تجاری؛ ترکیب دقت آماری با حساسیت طراحی و تجربه‌های خلاقانه وب.',
    },
    accent: '#0F766E',
  },
];

export const SKILL_NODES: SkillNode[] = [
  {
    id: 'r',
    label: { en: 'R', fa: 'R' },
    kind: { en: 'Statistical Computing', fa: 'محاسبات آماری' },
    description: {
      en: 'Primary environment for statistical analysis, reproducible reporting, hypothesis testing, and building structured HTML outputs like RView.',
      fa: 'محیط اصلی من برای تحلیل آماری، گزارش‌سازی تکرارپذیر، آزمون فرض و ساخت خروجی‌های HTML ساختارمند مانند RView.',
    },
    x: 18,
    y: 28,
    color: '#0F766E',
    connections: ['stats', 'viz'],
    symbol: 'R',
  },
  {
    id: 'python',
    label: { en: 'Python', fa: 'Python' },
    kind: { en: 'Modeling & Automation', fa: 'مدل‌سازی و خودکارسازی' },
    description: {
      en: 'Used for data preparation, exploratory notebooks, supervised and unsupervised machine learning practice, and structured model evaluation.',
      fa: 'مورد استفاده در آماده‌سازی داده، نوت‌بوک‌های اکتشافی، تمرین یادگیری ماشین با نظارت و بدون نظارت و ارزیابی مدل.',
    },
    x: 82,
    y: 26,
    color: '#F59E0B',
    connections: ['ml', 'stats'],
    symbol: 'Py',
  },
  {
    id: 'stats',
    label: { en: 'Statistical Analysis', fa: 'تحلیل آماری' },
    kind: { en: 'Core Discipline', fa: 'رشته محوری' },
    description: {
      en: 'Inferential reasoning, comparative testing, dose-response inquiry, assumption checking, and translating uncertainty into clear conclusions.',
      fa: 'استدلال استنباطی، مقایسه‌های آماری، تحلیل دوز-پاسخ، بررسی پیش‌فرض‌ها و ترجمه عدم قطعیت به نتیجه‌گیری‌های شفاف.',
    },
    x: 50,
    y: 50,
    color: '#0F766E',
    connections: ['r', 'python', 'spss', 'powerbi', 'viz', 'ml'],
    symbol: 'μ',
  },
  {
    id: 'powerbi',
    label: { en: 'Power BI', fa: 'Power BI' },
    kind: { en: 'Business Intelligence', fa: 'هوش تجاری' },
    description: {
      en: 'Relational data modeling, visual hierarchy, and interactive dashboards tailored for exploring entertainment catalogs and workforce questions.',
      fa: 'مدل‌سازی رابطه‌ای داده‌ها، سلسله‌مراتب بصری و طراحی داشبوردهای تعاملی برای بررسی داده‌های سینمایی و منابع انسانی.',
    },
    x: 20,
    y: 74,
    color: '#F59E0B',
    connections: ['stats', 'viz'],
    symbol: 'BI',
  },
  {
    id: 'spss',
    label: { en: 'SPSS', fa: 'SPSS' },
    kind: { en: 'Applied Statistics', fa: 'آمار کاربردی' },
    description: {
      en: 'Structured statistical testing and academic research workflows supporting experimental comparisons and survey-based inquiry.',
      fa: 'آزمون‌های آماری ساختارمند و جریان‌های کاری پژوهشی برای مقایسه‌های آزمایشگاهی و تحلیل‌های دانشگاهی.',
    },
    x: 50,
    y: 84,
    color: '#E8795A',
    connections: ['stats'],
    symbol: '∑',
  },
  {
    id: 'viz',
    label: { en: 'Data Visualization', fa: 'مصورسازی داده' },
    kind: { en: 'Visual Storytelling', fa: 'داستان‌گویی بصری' },
    description: {
      en: 'Turning complex distributions and relationships into calm, editorial visual narratives that highlight signal over decoration.',
      fa: 'تبدیل توزیع‌ها و روابط پیچیده به روایت‌های بصری آرام و خوانا که معنا را برجسته می‌کنند.',
    },
    x: 34,
    y: 16,
    color: '#E8795A',
    connections: ['r', 'powerbi', 'stats'],
    symbol: 'ρ',
  },
  {
    id: 'ml',
    label: { en: 'Machine Learning', fa: 'یادگیری ماشین' },
    kind: { en: 'Predictive Modeling', fa: 'مدل‌سازی پیش‌بینانه' },
    description: {
      en: 'Bridging classical statistical intuition with supervised learning, clustering, validation discipline, and interpretable predictive thinking.',
      fa: 'پیوند شهود آمار کلاسیک با یادگیری با نظارت، خوشه‌بندی، اعتبارسنجی دقیق و نگاه تفسیرپذیر به پیش‌بینی.',
    },
    x: 78,
    y: 72,
    color: '#0F766E',
    connections: ['python', 'stats'],
    symbol: 'β',
  },
];

export const APPROACH_STEPS: ApproachStep[] = [
  {
    index: '01',
    title: { en: 'Ask', fa: 'پرسیدن' },
    subtitle: { en: 'Frame the question', fa: 'صورت‌بندی مسئله' },
    description: {
      en: 'Understand the real-world problem before touching a dataset.',
      fa: 'درک مسئله واقعی پیش از لمس کردن حتی یک ردیف داده.',
    },
    accent: '#0F766E',
  },
  {
    index: '02',
    title: { en: 'Explore', fa: 'کاوش' },
    subtitle: { en: 'Read the shape', fa: 'شناخت ساختار داده' },
    description: {
      en: 'Understand the data, missing patterns, and underlying structure.',
      fa: 'شناخت داده‌ها، پراکندگی‌ها و ساختار پنهان در پس اعداد.',
    },
    accent: '#F59E0B',
  },
  {
    index: '03',
    title: { en: 'Analyze', fa: 'تحلیل' },
    subtitle: { en: 'Test thoughtfully', fa: 'آزمون دقیق' },
    description: {
      en: 'Apply appropriate analytical and statistical methods.',
      fa: 'به‌کارگیری روش‌های تحلیلی و آماری متناسب با پرسش.',
    },
    accent: '#E8795A',
  },
  {
    index: '04',
    title: { en: 'Model', fa: 'مدل‌سازی' },
    subtitle: { en: 'Keep it purposeful', fa: 'هدفمند و ساده' },
    description: {
      en: 'Develop models only when the problem genuinely requires them.',
      fa: 'توسعه مدل زمانی که مسئله واقعاً به پیش‌بینی یا ساختار نیاز دارد.',
    },
    accent: '#0F766E',
  },
  {
    index: '05',
    title: { en: 'Validate', fa: 'اعتبارسنجی' },
    subtitle: { en: 'Check assumptions', fa: 'بررسی پیش‌فرض‌ها' },
    description: {
      en: 'Evaluate assumptions, stability, and limitations honestly.',
      fa: 'ارزیابی صادقانه پیش‌فرض‌ها، پایداری و محدودیت‌های نتیجه.',
    },
    accent: '#F59E0B',
  },
  {
    index: '06',
    title: { en: 'Communicate', fa: 'ارائه' },
    subtitle: { en: 'Tell the story', fa: 'خلق روایت بصری' },
    description: {
      en: 'Turn findings into meaningful, human-readable visual stories.',
      fa: 'تبدیل یافته‌ها به داستان‌های بصری شفاف و اثرگذار.',
    },
    accent: '#E8795A',
  },
];

export const UI_COPY = {
  brand: { en: 'Amirali', fa: 'امیرعلی' },
  nav: {
    story: { en: 'Story', fa: 'درباره من' },
    work: { en: 'Work', fa: 'پروژه‌ها' },
    toolbox: { en: 'Toolbox', fa: 'ابزارها' },
    archive: { en: 'Credentials', fa: 'گواهینامه‌ها' },
    contact: { en: 'Contact', fa: 'تماس' },
  },
  hero: {
    kicker: {
      en: 'Statistics · Data Analysis · Business Intelligence',
      fa: 'آمار · تحلیل داده · هوش تجاری',
    },
    headline: {
      en: 'I turn data into meaningful insights.',
      fa: 'داده را به بینش‌های معنادار تبدیل می‌کنم.',
    },
    support: {
      en: 'Statistics student exploring the intersection of data, technology, and human decisions.',
      fa: 'دانشجوی آمار در جست‌وجوی پیوند میان داده، فناوری و تصمیم‌های انسانی.',
    },
    primaryCta: { en: 'Explore My Work', fa: 'مشاهده پروژه‌ها' },
    secondaryCta: { en: 'Get in Touch', fa: 'گفت‌وگو و تماس' },
    caption: {
      en: 'B.Sc. Statistics · Ferdowsi University of Mashhad',
      fa: 'کارشناسی آمار · دانشگاه فردوسی مشهد',
    },
    figureLabel: {
      en: 'Visual motif · Probability wave & scatter field',
      fa: 'الگوی بصری · موج احتمال و نقاط پراکندگی',
    },
  },
  marquee: {
    items: {
      en: [
        'Statistical Analysis',
        'Data Visualization',
        'Business Intelligence',
        'Machine Learning',
        'Predictive Modeling',
        'Data Storytelling',
      ],
      fa: [
        'تحلیل آماری',
        'مصورسازی داده',
        'هوش تجاری',
        'یادگیری ماشین',
        'مدل‌سازی پیش‌بینانه',
        'داستان‌گویی با داده',
      ],
    },
  },
  story: {
    kicker: { en: 'About Me · My Story', fa: 'درباره من · داستان مسیر' },
    quote: {
      en: "I don't just work with data. I enjoy discovering the stories hidden inside it.",
      fa: 'من فقط با داده کار نمی‌کنم؛ از کشف داستان‌هایی که در دل آن پنهان است لذت می‌برم.',
    },
    lead: {
      en: 'As an undergraduate in Statistics at Ferdowsi University of Mashhad, I sit comfortably between formal quantitative reasoning and creative visual craft — curious about how carefully analyzed information helps people make clearer decisions.',
      fa: 'به‌عنوان دانشجوی کارشناسی آمار در دانشگاه فردوسی مشهد، در مرز میان استدلال دقیق کمّی و طراحی بصری خلاقانه حرکت می‌کنم؛ کنجکاو از اینکه چگونه تحلیل درست داده می‌تواند تصمیم‌های شفاف‌تری بسازد.',
    },
    interestsLabel: { en: 'Areas of interest', fa: 'حوزه‌های علاقه' },
    interests: {
      en: [
        'Statistical Analysis',
        'Data Visualization',
        'Machine Learning',
        'Predictive Modeling',
        'Business Intelligence',
        'Data Storytelling',
      ],
      fa: [
        'تحلیل آماری',
        'مصورسازی داده',
        'یادگیری ماشین',
        'مدل‌سازی پیش‌بینانه',
        'هوش تجاری',
        'داستان‌گویی با داده',
      ],
    },
  },
  work: {
    kicker: { en: 'The Work Archive', fa: 'آرشیو پروژه‌ها' },
    heading: {
      en: 'Selected analyses, tools, and visual stories.',
      fa: 'گزیده‌ای از تحلیل‌ها، ابزارها و روایت‌های بصری.',
    },
    sub: {
      en: 'Browse across statistical computing, business intelligence, research, and creative web experiments.',
      fa: 'مرور پروژه‌ها در حوزه‌های محاسبات آماری، هوش تجاری، پژوهش و تجربه‌های خلاقانه وب.',
    },
    viewShowcase: { en: 'Showcase', fa: 'نمایشی' },
    viewGrid: { en: 'Grid', fa: 'شبکه‌ای' },
    openCaseStudy: { en: 'Read Case Study', fa: 'مطالعه پروژه' },
    empty: {
      en: 'No projects in this category yet.',
      fa: 'هنوز پروژه‌ای در این دسته‌بندی ثبت نشده است.',
    },
    modal: {
      problem: { en: 'Problem Statement', fa: 'بیان مسئله' },
      methodology: { en: 'Methodology', fa: 'روش‌شناسی' },
      notes: { en: 'Project Notes', fa: 'یادداشت‌های پروژه' },
      stack: { en: 'Technologies & Methods', fa: 'فناوری‌ها و روش‌ها' },
      github: { en: 'View on GitHub', fa: 'مشاهده در گیت‌هاب' },
      live: { en: 'Live Demo', fa: 'نسخه آنلاین' },
      noLinks: {
        en: 'Public repository and live link are not published for this project yet.',
        fa: 'لینک مخزن یا نسخه آنلاین این پروژه هنوز منتشر نشده است.',
      },
      close: { en: 'Close', fa: 'بستن' },
    },
  },
  toolbox: {
    kicker: { en: 'Skills · My Toolbox', fa: 'مهارت‌ها · جعبه‌ابزار' },
    heading: {
      en: 'A connected ecosystem of methods and tools.',
      fa: 'اکوسیستمی به‌هم‌پیوسته از روش‌ها و ابزارها.',
    },
    sub: {
      en: 'No arbitrary percentage bars. Select any node to see how each tool connects to the rest of my analytical workflow.',
      fa: 'بدون نوارهای درصدی ساختگی. هر گره را انتخاب کنید تا نقش آن را در زنجیره تحلیلی ببینید.',
    },
    connectedLabel: { en: 'Connected with', fa: 'در ارتباط با' },
  },
  approach: {
    kicker: { en: 'My Approach', fa: 'رویکرد من' },
    heading: {
      en: 'From question to insight.',
      fa: 'از پرسش تا بینش.',
    },
    sub: {
      en: 'A calm six-stage rhythm that keeps analysis honest, reproducible, and useful.',
      fa: 'ریتمی شش‌مرحله‌ای برای تحلیل دقیق، تکرارپذیر و کاربردی.',
    },
  },
  credentials: {
    kicker: { en: 'The Credential Archive', fa: 'آرشیو گواهینامه‌ها' },
    heading: {
      en: 'Curated certificates & verified learning records.',
      fa: 'مجموعه گواهینامه‌ها و سوابق آموزشی معتبر.',
    },
    sub: {
      en: 'Every entry in this archive is loaded from data/certificates.json. No placeholder or fabricated credentials are ever displayed.',
      fa: 'تمام موارد این بخش از فایل data/certificates.json بارگذاری می‌شوند و هیچ گواهینامه ساختگی نمایش داده نمی‌شود.',
    },
    emptyTitle: {
      en: 'Archive ready for real credentials',
      fa: 'آرشیو آماده برای افزودن گواهینامه‌های واقعی',
    },
    emptyBody: {
      en: 'Drop certificate images or PDFs into assets/certificates/ and register them in data/certificates.json to populate this gallery with full lightbox viewing.',
      fa: 'فایل تصویر یا PDF گواهینامه‌ها را در پوشه assets/certificates/ قرار دهید و در data/certificates.json ثبت کنید تا در این گالری نمایش داده شوند.',
    },
    previewLocalBtn: {
      en: 'Preview a Local Certificate',
      fa: 'پیش‌نمایش یک فایل گواهینامه',
    },
    clearLocalBtn: {
      en: 'Clear Local Previews',
      fa: 'پاک‌کردن پیش‌نمایش‌ها',
    },
    localTag: { en: 'Local preview only', fa: 'فقط پیش‌نمایش محلی' },
    viewCredential: { en: 'Open Credential', fa: 'مشاهده مدرک' },
    inspectFolio: { en: 'Inspect Folio', fa: 'مشاهده جزئیات' },
    slotReady: { en: 'Archive slot ready', fa: 'اسلات آماده ثبت' },
  },
  creative: {
    kicker: { en: 'Creative Corner', fa: 'گوشه خلاقانه' },
    heading: {
      en: 'Between equations and Persian poetry.',
      fa: 'میان معادلات و شعر فارسی.',
    },
    body: {
      en: 'Beyond statistical analysis and dashboards, I enjoy building quiet creative web experiments where typography, pacing, and literature take center stage.',
      fa: 'فراتر از تحلیل آماری و داشبوردها، از ساخت تجربه‌های آرام و خلاقانه وب لذت می‌برم؛ جایی که تایپوگرافی، مکث و ادبیات محور اصلی هستند.',
    },
    featuredLabel: { en: 'Featured Experiment', fa: 'تجربه برگزیده' },
    noqteTitle: { en: 'Noqte Maks', fa: 'نقطه مکث' },
    noqteDesc: {
      en: 'A contemplative web space dedicated to Persian poetry and literature — designed around whitespace, reading rhythm, and minimalist RTL typography.',
      fa: 'فضایی آرام و تأمل‌برانگیز برای شعر و ادبیات فارسی؛ طراحی‌شده بر پایه فضای سفید، ریتم خواندن و تایپوگرافی مینیمال راست‌به‌چپ.',
    },
    pauseCaption: {
      en: 'Click the ink point to pause and shift the editorial mood.',
      fa: 'روی نقطه مرکب کلیک کنید تا چیدمان و حس بصری تغییر کند.',
    },
    repoCta: { en: 'Explore Noqte Maks on GitHub', fa: 'مشاهده نقطه مکث در گیت‌هاب' },
  },
  contact: {
    kicker: { en: 'Contact', fa: 'تماس' },
    headline: {
      en: 'Have a question worth exploring?',
      fa: 'پرسشی دارید که ارزش کاوش داشته باشد؟',
    },
    support: {
      en: "Let's turn ideas, questions, and data into something meaningful.",
      fa: 'بیایید ایده‌ها، پرسش‌ها و داده‌ها را به چیزی معنادار تبدیل کنیم.',
    },
    linkedinLabel: { en: 'LinkedIn', fa: 'لینکدین' },
    linkedinSub: { en: 'Connect professionally', fa: 'ارتباط حرفه‌ای' },
    githubLabel: { en: 'GitHub', fa: 'گیت‌هاب' },
    githubSub: { en: 'Code & open projects', fa: 'کدها و پروژه‌های باز' },
    portfolioLabel: { en: 'Portfolio', fa: 'وب‌سایت شخصی' },
    portfolioSub: { en: 'amiralisatvati.github.io', fa: 'amiralisatvati.github.io' },
  },
  footer: {
    copyright: {
      en: '© 2026 Amirali',
      fa: '© ۲۰۲۶ امیرعلی',
    },
    note: {
      en: 'B.Sc. Statistics · Ferdowsi University of Mashhad',
      fa: 'کارشناسی آمار · دانشگاه فردوسی مشهد',
    },
  },
};
