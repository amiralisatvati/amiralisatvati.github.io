import { BUNDLED_IMAGES } from '../assets/assetUrls';

export interface MiniProject {
  id: string;
  index: string;
  title: string;
  titleFa: string;
  tag: string;
  tagFa: string;
  accent: string;
  stack: string;
  summary: string;
  summaryFa: string;
  problem: { en: string; fa: string };
  data: { en: string; fa: string };
  method: { en: string; fa: string };
  result: { en: string; fa: string };
  image?: string;
  github?: string;
  liveUrl?: string;
}

export interface SkillEvidence {
  tool: string;
  accent: string;
  evidenceEn: string;
  evidenceFa: string;
  courseNoteEn: string;
  courseNoteFa: string;
}

export interface BlogArticle {
  id: string;
  dateEn: string;
  dateFa: string;
  titleEn: string;
  titleFa: string;
  readTimeEn: string;
  readTimeFa: string;
  accent: string;
  summaryEn: string;
  summaryFa: string;
  paragraphsEn: string[];
  paragraphsFa: string[];
  code?: string;
}

/**
 * Evidence-backed toolkit — zero arbitrary percentage bars.
 */
export const SKILL_EVIDENCE: SkillEvidence[] = [
  {
    tool: 'R & RStudio',
    accent: '#0F766E',
    evidenceEn: 'Data-Analysis-Project, Simulation Lab, live R Shiny App, 40+ university R scripts',
    evidenceFa: 'مخزن تحلیل داده با R، آزمایشگاه شبیه‌سازی، اپلیکیشن زنده Shiny و بیش از ۴۰ اسکریپت دانشگاهی',
    courseNoteEn: 'Simulation (20/20) · Survival Analysis (20/20) · FUM R Workshop Certificate',
    courseNoteFa: 'شبیه‌سازی (۲۰) · تحلیل بقا (۲۰) · گواهی کارگاه R کالج دانشگاه فردوسی',
  },
  {
    tool: 'Python & ML',
    accent: '#F59E0B',
    evidenceEn: 'ml-course-maktabkhooneh notebooks, -python-R comparative analysis scripts',
    evidenceFa: 'نوت‌بوک‌های یادگیری ماشین (scikit-learn) و اسکریپت‌های مشترک پایتون و R',
    courseNoteEn: 'Data Mining (18.2/20) · Python for Data Science Certificate (12h)',
    courseNoteFa: 'داده‌کاوی (۱۸.۲) · گواهی پایتون برای علم داده (۱۲ ساعت)',
  },
  {
    tool: 'Power BI & DAX',
    accent: '#E8795A',
    evidenceEn: 'Live HR Management KPI Dashboard (Tahlilgary) & Filimo Content BI Dashboard',
    evidenceFa: 'داشبورد زنده منابع انسانی در تحلیل‌گری و داشبورد تحلیلی فیلیمو',
    courseNoteEn: '3rd Data Science Seminar Power BI Workshop (FUM)',
    courseNoteFa: 'کارگاه Power BI سومین سمینار تخصصی علم داده (دانشگاه فردوسی)',
  },
  {
    tool: 'SPSS & Research Stats',
    accent: '#2563EB',
    evidenceEn: 'Hypothesis testing, regression diagnostics, VIF checks, and academic survey analysis',
    evidenceFa: 'آزمون‌های فرض، رگرسیون و تشخیص هم‌خطی (VIF) و تحلیل داده‌های پژوهشی',
    courseNoteEn: 'Multivariate II (19.67/20) · Regression I (18.5/20) · Quality Control (18/20)',
    courseNoteFa: 'چندمتغیره پیوسته ۲ (۱۹.۶۷) · رگرسیون ۱ (۱۸.۵) · کنترل کیفیت آماری (۱۸)',
  },
];

/**
 * Three concise, practical bilingual statistical articles.
 */
export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'p-value',
    dateEn: 'Statistics Guide · 01',
    dateFa: 'مقاله آماری · ۰۱',
    titleEn: 'What p-value Actually Means (and Common Traps)',
    titleFa: 'تفسیر درست p-value و اشتباهات رایج آن',
    readTimeEn: '3 min read',
    readTimeFa: '۳ دقیقه مطالعه',
    accent: '#0F766E',
    summaryEn: 'A clear intuition for p-values without confusing them with the probability a hypothesis is true.',
    summaryFa: 'توضیح ساده و دقیق p-value بدون اشتباه گرفتن آن با احتمال درستی فرضیه صفر.',
    paragraphsEn: [
      'A p-value answers one specific question: assuming the null hypothesis (H₀) is true, how surprising is the observed test statistic or something even more extreme?',
      'It is NOT the probability that H₀ is true, and it is NOT a measure of effect size. With a huge sample size, a tiny meaningless difference can produce p < 0.001.',
      'Always report three items together: the point estimate (effect size), a 95% confidence interval, and the exact p-value — rather than treating 0.05 as a magic cliff.',
    ],
    paragraphsFa: [
      'مقدار p-value فقط به یک سؤال پاسخ می‌دهد: اگر فرضیه صفر (H₀) درست باشد، چقدر احتمال دارد آماری به اندازه مقدار مشاهده‌شده (یا حتی شدیدتر) رخ دهد؟',
      'پس p-value نه احتمالِ درست بودن H₀ است و نه اندازه اثر! در نمونه‌های بسیار بزرگ، حتی یک تفاوت بسیار کوچک و بی‌اهمیت هم ممکن است p < 0.001 بدهد.',
      'در گزارش‌های آماری همیشه سه عدد را کنار هم بنویسید: اندازه اثر، فاصله اطمینان ۹۵٪ و مقدار دقیق p-value — به‌جای اینکه عدد ۰.۰۵ را یک مرز جادویی ببینید.',
    ],
    code: 't.test(group_a, group_b, var.equal = FALSE)\n# Always inspect: estimate, 95% CI, and exact p-value',
  },
  {
    id: 'kmeans-r',
    dateEn: 'Statistics Guide · 02',
    dateFa: 'مقاله آماری · ۰۲',
    titleEn: 'K-Means Clustering in R: Choosing k & Scaling',
    titleFa: 'خوشه‌بندی K-Means در R: مقیاس‌سازی و انتخاب k',
    readTimeEn: '4 min read',
    readTimeFa: '۴ دقیقه مطالعه',
    accent: '#F59E0B',
    summaryEn: 'Why standardizing variables and checking silhouette width matter before interpreting clusters.',
    summaryFa: 'چرا استانداردسازی داده‌ها و بررسی معیار سیلوئت قبل از تفسیر خوشه‌ها حیاتی است.',
    paragraphsEn: [
      'K-Means minimizes squared Euclidean distance to centroids. If income is measured in millions and age in tens, income completely dominates the distance unless you scale first with scale().',
      'Never pick k by guessing once. Compare both the Elbow plot (within-cluster sum of squares) and average Silhouette width across k = 2..8, and always use nstart = 25 to avoid bad local optima.',
      'Try the interactive K-Means tab inside stats.ml right here on AMIRALI.OS to watch centroids move step by step.',
    ],
    paragraphsFa: [
      'الگوریتم K-Means مجموع مربعات فاصله اقلیدسی تا مراکز خوشه‌ها را کمینه می‌کند. اگر یک متغیر بر حسب میلیون و متغیر دیگر بر حسب ده باشد، بدون استانداردسازی با scale() نتیجه کاملاً به سمت متغیر بزرگ‌تر می‌رود.',
      'تعداد خوشه (k) را شانسی انتخاب نکنید: هم نمودار آرنج (WSS) و هم میانگین عرض سیلوئت را برای k = 2..8 بررسی کنید و همیشه nstart = 25 بگذارید تا در بهینه محلی گیر نکنید.',
      'در تب K-Means همین سیستم‌عامل (اپلیکیشن آمار و ML) می‌توانید با کلیک نقطه اضافه کنید و حرکت مراکز را زنده ببینید.',
    ],
    code: 'X_scaled <- scale(df[, c("x1", "x2", "x3")])\nset.seed(42)\nkm <- kmeans(X_scaled, centers = 3, nstart = 25)',
  },
  {
    id: 'pearson-spearman-kendall',
    dateEn: 'Statistics Guide · 03',
    dateFa: 'مقاله آماری · ۰۳',
    titleEn: 'Pearson vs Spearman vs Kendall: Which Correlation?',
    titleFa: 'پیرسون، اسپیرمن یا کندال؟ کدام همبستگی مناسب‌تر است؟',
    readTimeEn: '3 min read',
    readTimeFa: '۳ دقیقه مطالعه',
    accent: '#E8795A',
    summaryEn: 'A quick rulebook for choosing linear vs rank-based correlation metrics when outliers or ties appear.',
    summaryFa: 'راهنمای سریع انتخاب ضریب همبستگی خطی یا رتبه‌ای در حضور داده پرت یا مقادیر مساوی.',
    paragraphsEn: [
      'Pearson r measures strictly linear association between continuous variables and is sensitive to outliers. One extreme point can flip r from +0.8 to −0.2.',
      'Spearman ρ ranks the data first and measures monotonic association — great for skewed variables, ordinal scales, or curved-but-increasing relationships.',
      'Kendall τ compares concordant vs discordant pairs directly. It tends to be more robust in small samples and handles tied ranks gracefully.',
    ],
    paragraphsFa: [
      'ضریب پیرسون (r) فقط رابطه خطی بین متغیرهای پیوسته را می‌سنجد و به داده‌های پرت بسیار حساس است؛ گاهی فقط یک نقطه پرت کافی است تا r از مثبت به منفی بچرخد.',
      'ضریب اسپیرمن (ρ) ابتدا داده‌ها را رتبه‌بندی می‌کند و رابطه یکنواخت (صعودی یا نزولی) را می‌سنجد — عالی برای داده‌های چوله، ترتیبی یا غیرخطی یکنواخت.',
      'ضریب کندال (τ) زوج‌های هم‌جهت و ناهم‌جهت را مستقیم مقایسه می‌کند و در نمونه‌های کوچک یا داده‌های دارای رتبه تکراری پایداری بهتری دارد.',
    ],
    code: 'cor(x, y, method = "pearson")\ncor(x, y, method = "spearman")\ncor(x, y, method = "kendall")',
  },
];

/**
 * Real public GitHub repositories (github.com/amiralisatvati), CV projects, and live demos.
 * Zero fabricated metrics, stars, or placeholder projects.
 */
export const MINI_PROJECTS: MiniProject[] = [
  {
    id: 'data-analysis',
    index: '01',
    title: 'Data Analysis in R',
    titleFa: 'تحلیل داده با R',
    tag: 'GitHub · R',
    tagFa: 'گیت‌هاب · R',
    accent: '#0F766E',
    stack: 'R · magick · rvest · igraph',
    summary: 'Image processing & GIF pipelines (magick), Persian poetry web scraping, text & network analysis.',
    summaryFa: 'پردازش تصویر و ساخت GIF با magick، وب‌اسکریپینگ شعر فارسی و تحلیل متن و شبکه.',
    problem: {
      en: 'Combine messy unstructured sources (images and Persian web poetry) into reproducible R workflows.',
      fa: 'تبدیل منابع غیرساخت‌یافته (تصاویر و متون شعر فارسی) به جریان‌های تحلیل تکرارپذیر در R.',
    },
    data: {
      en: 'Image assets processed locally and Persian poetry pages scraped via rvest.',
      fa: 'تصاویر محلی و صفحات شعر فارسی جمع‌آوری‌شده با پکیج rvest.',
    },
    method: {
      en: 'Batch image manipulation & GIF generation with magick; text cleaning and co-occurrence graphs with igraph.',
      fa: 'پردازش دسته‌ای تصویر با magick، پاک‌سازی متن فارسی و ترسیم گراف روابط با igraph.',
    },
    result: {
      en: 'Published complete reproducible R scripts & pipelines openly on GitHub.',
      fa: 'انتشار کامل اسکریپت‌ها و پایپ‌لاین‌های تکرارپذیر R به‌صورت متن‌باز در گیت‌هاب.',
    },
    image: BUNDLED_IMAGES.projectRview,
    github: 'https://github.com/amiralisatvati/Data-Analysis-Project',
  },
  {
    id: 'ml',
    index: '02',
    title: 'ML Notebooks',
    titleFa: 'یادگیری ماشین (Python)',
    tag: 'GitHub · ML',
    tagFa: 'گیت‌هاب · ML',
    accent: '#F59E0B',
    stack: 'Python · scikit-learn · Jupyter',
    summary: 'Hands-on supervised & unsupervised ML exercises, model evaluation, and course notebooks.',
    summaryFa: 'نوت‌بوک‌های عملی یادگیری با نظارت و بدون نظارت، ارزیابی مدل و تمرین‌های scikit-learn.',
    problem: {
      en: 'Bridge statistical theory into clean end-to-end Python machine learning experiments.',
      fa: 'تبدیل مفاهیم تئوری آمار به آزمایش‌های کامل و قابل‌اجرا در یادگیری ماشین با پایتون.',
    },
    data: {
      en: 'Structured tabular classification, regression, and clustering practice datasets.',
      fa: 'دیتاست‌های ساختاریافته آموزشی برای رگرسیون، طبقه‌بندی و خوشه‌بندی.',
    },
    method: {
      en: 'Preprocessing pipelines, train/test splits, cross-validation, and evaluation with scikit-learn.',
      fa: 'پیش‌پردازش، تقسیم آموزش/آزمون، اعتبارسنجی متقاطع و ارزیابی مدل با scikit-learn.',
    },
    result: {
      en: 'Organized bilingual-friendly Jupyter notebooks hosted publicly on GitHub.',
      fa: 'مجموعه منظم نوت‌بوک‌های Jupyter منتشرشده به‌صورت عمومی در گیت‌هاب.',
    },
    image: BUNDLED_IMAGES.heroDataArt,
    github: 'https://github.com/amiralisatvati/ml-course-maktabkhooneh',
  },
  {
    id: 'hr',
    index: '03',
    title: 'HR Analytics',
    titleFa: 'داشبورد منابع انسانی',
    tag: 'Power BI · Live',
    tagFa: 'پاور بی‌آی · زنده',
    accent: '#E8795A',
    stack: 'Power BI · DAX · KPIs',
    summary: 'Interactive workforce analytics dashboard turning HR records into clear management KPIs.',
    summaryFa: 'داشبورد تعاملی تحلیل منابع انسانی و تبدیل داده‌های کارکنان به شاخص‌های مدیریتی شفاف.',
    problem: {
      en: 'Help managers read retention, department distribution, and HR indicators at a glance.',
      fa: 'کمک به مدیران برای پایش سریع وضعیت پرسنل، بخش‌ها و شاخص‌های کلیدی منابع انسانی.',
    },
    data: {
      en: 'Relational HR table records covering employee attributes, roles, and organizational status.',
      fa: 'جداول داده کارکنان شامل مشخصات شغلی، واحدهای سازمانی و وضعیت همکاری.',
    },
    method: {
      en: 'Data modeling, custom DAX KPI measures, interactive slicers, and executive layout hierarchy.',
      fa: 'مدل‌سازی داده، تعریف معیارهای DAX، فیلترهای تعاملی و طراحی سلسله‌مراتبی داشبورد.',
    },
    result: {
      en: 'Live interactive Power BI portfolio report published publicly on Tahlilgary.',
      fa: 'انتشار آنلاین داشبورد تعاملی پاور بی‌آی در پورتفولیوی عمومی تحلیل‌گری.',
    },
    image: BUNDLED_IMAGES.projectHr,
    liveUrl: 'https://www.tahlilgary.com/powerbi-portfolio/project/hr-management-amirali-satvati',
  },
  {
    id: 'simulation',
    index: '04',
    title: 'Simulation Lab',
    titleFa: 'شبیه‌سازی آماری',
    tag: 'GitHub · R',
    tagFa: 'گیت‌هاب · R',
    accent: '#2563EB',
    stack: 'R · Monte Carlo · Box-Muller',
    summary: 'University simulation coursework in R covering LCG/MCG generators, Box-Muller & Monte Carlo.',
    summaryFa: 'کدهای درس شبیه‌سازی در R شامل تولید اعداد شبه‌تصادفی (LCG/MCG)، باکس-مولر و مونت‌کارلو.',
    problem: {
      en: 'Implement core stochastic random-number generators and Monte Carlo estimators from scratch.',
      fa: 'پیاده‌سازی الگوریتم‌های تولید اعداد تصادفی و برآوردگرهای مونت‌کارلو از صفر در R.',
    },
    data: {
      en: 'Simulated uniform and standard normal random samples generated inside R.',
      fa: 'نمونه‌های شبیه‌سازی‌شده از توزیع یکنواخت و نرمال استاندارد در R.',
    },
    method: {
      en: 'Linear/Multiplicative Congruential Generators (LCG/MCG), Box-Muller transform, and Monte Carlo integration.',
      fa: 'مولدهای همنهشتی خطی و ضربی (LCG/MCG)، تبدیل باکس-مولر و انتگرال‌گیری مونت‌کارلو.',
    },
    result: {
      en: 'Earned 20/20 in Simulation coursework; complete R scripts available on GitHub.',
      fa: 'نمره ۲۰/۲۰ در درس شبیه‌سازی و انتشار کامل کدها در گیت‌هاب.',
    },
    image: BUNDLED_IMAGES.projectBiofilm,
    github: 'https://github.com/amiralisatvati/university-simulation-project',
  },
  {
    id: 'shiny',
    index: '05',
    title: 'R Shiny App',
    titleFa: 'اپلیکیشن تعاملی R',
    tag: 'Shiny · Live',
    tagFa: 'شایْنی · زنده',
    accent: '#14B8A6',
    stack: 'R · Shiny · HTML/CSS',
    summary: 'Deployed live interactive statistical web application built with R and Shiny.',
    summaryFa: 'وب‌اپلیکیشن آماری تعاملی ساخته‌شده با R و Shiny و منتشرشده به‌صورت آنلاین.',
    problem: {
      en: 'Move statistical analyses out of static scripts into a browser-accessible interactive tool.',
      fa: 'خارج کردن تحلیل‌های آماری از اسکریپت‌های ایستا و ارائه آن‌ها به‌شکل یک ابزار وب تعاملی.',
    },
    data: {
      en: 'Interactive user inputs and reactive tabular datasets explored inside the app.',
      fa: 'ورودی‌های تعاملی کاربر و داده‌های جدولی واکنش‌گرا داخل اپلیکیشن.',
    },
    method: {
      en: 'Reactive server logic in R Shiny paired with clean UI layout and deployment on shinyapps.io.',
      fa: 'منطق واکنش‌گرای R Shiny همراه با رابط کاربری تمیز و استقرار روی shinyapps.io.',
    },
    result: {
      en: 'Public live deployment accessible directly from the browser tab in AMIRALI.OS.',
      fa: 'نسخه زنده آنلاین که مستقیم از تب مرورگر داخل همین سیستم‌عامل هم قابل باز شدن است.',
    },
    image: BUNDLED_IMAGES.projectRview,
    liveUrl: 'https://7z3yh3-amirali-satvati.shinyapps.io/Desktop/',
  },
  {
    id: 'uni-codes',
    index: '06',
    title: 'University Codes',
    titleFa: 'مجموعه کدهای دانشگاهی',
    tag: 'GitHub · Stats',
    tagFa: 'گیت‌هاب · آمار',
    accent: '#7C3AED',
    stack: 'R · Regression · KNN · 40+ Scripts',
    summary: '40+ R scripts from Statistics courses: regression/VIF diagnostics, KNN, and medical datasets.',
    summaryFa: 'بیش از ۴۰ اسکریپت R از دروس آمار: رگرسیون و VIF، الگوریتم KNN و دیتاست‌های پزشکی.',
    problem: {
      en: 'Archive and document statistical coursework scripts for future reuse and peer learning.',
      fa: 'مستندسازی و نگهداری منظم کدهای دروس کارشناسی آمار برای استفاده مجدد و یادگیری.',
    },
    data: {
      en: 'Course lab datasets including regression sets and medical classification tables.',
      fa: 'مجموعه‌داده‌های آزمایشگاهی دانشگاه شامل داده‌های رگرسیون و طبقه‌بندی پزشکی.',
    },
    method: {
      en: 'OLS diagnostics, Variance Inflation Factor (VIF), KNN classification, and hypothesis tests in R.',
      fa: 'تشخیص خطای رگرسیون، محاسبه VIF، طبقه‌بندی KNN و آزمون‌های فرض در R.',
    },
    result: {
      en: '40+ clean R scripts maintained openly in a single structured GitHub repository.',
      fa: 'بیش از ۴۰ اسکریپت مرتب R در یک مخزن ساختاریافته در گیت‌هاب.',
    },
    image: BUNDLED_IMAGES.projectFilimo,
    github: 'https://github.com/amiralisatvati/-university-codes',
  },
  {
    id: 'python-r',
    index: '07',
    title: 'Python & R Scripts',
    titleFa: 'اسکریپت‌های Python و R',
    tag: 'GitHub · Dual',
    tagFa: 'گیت‌هاب · دوگانه',
    accent: '#F59E0B',
    stack: 'Python · R',
    summary: 'Side-by-side statistical analysis and programming implementations across Python and R.',
    summaryFa: 'پیاده‌سازی‌ها و تمرین‌های مشترک برنامه‌نویسی و تحلیل داده در پایتون و R.',
    problem: {
      en: 'Stay fluent translating analytical logic seamlessly between R and Python.',
      fa: 'تسلط هم‌زمان بر ترجمه منطق تحلیل داده میان دو زبان اصلی علم داده (R و پایتون).',
    },
    data: {
      en: 'Shared practice tables and numerical exercises run across both ecosystems.',
      fa: 'داده‌ها و تمرین‌های عددی مشترک پیاده‌سازی‌شده در هر دو محیط.',
    },
    method: {
      en: 'Equivalent data wrangling, visualization, and statistical functions written in both languages.',
      fa: 'بازنویسی هم‌ارز پاک‌سازی داده، بصری‌سازی و توابع آماری در هر دو زبان.',
    },
    result: {
      en: 'Cross-language reference library maintained openly on GitHub.',
      fa: 'کتابخانه مرجع دوزبانه (Python/R) در دسترس روی گیت‌هاب.',
    },
    image: BUNDLED_IMAGES.heroDataArt,
    github: 'https://github.com/amiralisatvati/-python-R',
  },
  {
    id: 'noqte',
    index: '08',
    title: 'Noqte Maks',
    titleFa: 'نقطه مکث',
    tag: 'Creative Web',
    tagFa: 'وب خلاقانه',
    accent: '#E8795A',
    stack: 'Web · Interactive · Persian',
    summary: 'Poetic interactive Persian web experiment built around stillness, breathing, and minimalism.',
    summaryFa: 'تجربه وب مینیمال و شاعرانه فارسی با محوریت مکث، تمرکز و تعامل ساده.',
    problem: {
      en: 'Explore how minimal typography and calm interaction can create an emotional Persian web moment.',
      fa: 'بررسی این‌که چگونه تایپوگرافی مینیمال و تعامل آرام می‌تواند حس درنگ و تمرکز بسازد.',
    },
    data: {
      en: 'Original Persian micro-copy and user-triggered interaction timing.',
      fa: 'متن‌های کوتاه فارسی و زمان‌بندی تعامل کاربر در صفحه.',
    },
    method: {
      en: 'Lightweight client-side web interactions centered on a single breathing focal dot.',
      fa: 'تعامل سبک سمت کلاینت حول یک نقطه کانونی ساده و آرام.',
    },
    result: {
      en: 'Published on GitHub with an interactive preview embedded inside AMIRALI.OS.',
      fa: 'انتشار در گیت‌هاب و پیش‌نمایش تعاملی داخل تب مرورگر AMIRALI.OS.',
    },
    image: BUNDLED_IMAGES.projectNoqte,
    github: 'https://github.com/amiralisatvati/noqte-maks',
  },
  {
    id: 'filimo',
    index: '09',
    title: 'Filimo BI',
    titleFa: 'داشبورد فیلیمو',
    tag: 'Power BI',
    tagFa: 'پاور بی‌آی',
    accent: '#D97706',
    stack: 'Power BI · DAX',
    summary: 'Analytical dashboard exploring content patterns and audience metrics using Power BI & DAX.',
    summaryFa: 'داشبورد تحلیلی برای کشف الگوهای محتوایی و رفتار مخاطبان با Power BI و DAX.',
    problem: {
      en: 'Compare catalog genres, release patterns, and viewing characteristics visually.',
      fa: 'مقایسه بصری ژانرها، الگوهای انتشار محتوا و شاخص‌های مخاطبان.',
    },
    data: {
      en: 'Structured media catalog dataset prepared for Power BI modeling.',
      fa: 'دیتاست ساختاریافته آرشیو محتوایی آماده‌سازی‌شده برای مدل‌سازی در Power BI.',
    },
    method: {
      en: 'DAX calculated columns and interactive cross-filtering visuals across genres and periods.',
      fa: 'فرمول‌های DAX و نمودارهای دارای فیلتر متقاطع بر اساس ژانر و بازه زمانی.',
    },
    result: {
      en: 'Portfolio BI case showcasing clean visual storytelling with media data.',
      fa: 'نمونه‌کار هوش تجاری با تمرکز بر داستان‌گویی بصری روی داده‌های رسانه‌ای.',
    },
    image: BUNDLED_IMAGES.projectFilimo,
  },
  {
    id: 'forage-cba',
    index: '10',
    title: 'Commonwealth Bank Sim',
    titleFa: 'شبیه‌سازی Commonwealth Bank',
    tag: 'Job Simulation',
    tagFa: 'شبیه‌سازی شغلی',
    accent: '#0F766E',
    stack: 'Data Aggregation · Anonymisation · Design',
    summary: 'Forage Data Science virtual experience (Feb 2025): aggregation, anonymisation & DB design.',
    summaryFa: 'تجربه مجازی علم داده (فوریه ۲۰۲۵): تجمیع داده، ناشناس‌سازی، طراحی تحلیل و پایگاه داده.',
    problem: {
      en: 'Complete realistic banking data science workflow tasks under privacy constraints.',
      fa: 'انجام مراحل واقعی یک پروژه علم داده بانکی با رعایت الزامات محرمانگی داده.',
    },
    data: {
      en: 'Simulated customer/transaction briefs provided in the Forage virtual program.',
      fa: 'سناریو و داده‌های آموزشی ارائه‌شده در برنامه مجازی Forage.',
    },
    method: {
      en: 'Data aggregation, privacy-preserving anonymisation, analytical framing, and schema design.',
      fa: 'تجمیع داده، ناشناس‌سازی اطلاعات حساس، طراحی رویکرد تحلیل و ساختار پایگاه داده.',
    },
    result: {
      en: 'Completed Forage virtual experience certificate (Feb 2025).',
      fa: 'دریافت گواهی تکمیل شبیه‌سازی مجازی Forage (فوریه ۲۰۲۵).',
    },
    image: BUNDLED_IMAGES.projectBiofilm,
  },
  {
    id: 'rview',
    index: '11',
    title: 'RView Package',
    titleFa: 'پکیج RView',
    tag: 'GitHub · R Pkg',
    tagFa: 'گیت‌هاب · پکیج R',
    accent: '#0F766E',
    stack: 'R · HTML/CSS · Package',
    summary: 'An R reporting package that turns statistical analysis outputs into clean, structured HTML reports.',
    summaryFa: 'یک پکیج گزارش‌سازی در زبان R برای تبدیل خروجی تحلیل‌های آماری به گزارش‌های HTML منظم و خوانا.',
    problem: {
      en: 'Raw R console output is difficult to share cleanly with non-technical readers or thesis reviewers.',
      fa: 'خروجی خام کنسول R برای ارائه و اشتراک‌گذاری با داوران یا مخاطبان غیرفنی خوانا و مرتب نیست.',
    },
    data: {
      en: 'Data frames, summary statistics tables, model diagnostics, and plots generated inside R.',
      fa: 'دیتافریم‌ها، جداول آمار توصیفی، خروجی مدل‌ها و نمودارهای تولیدشده در محیط R.',
    },
    method: {
      en: 'Packaged R helper functions that format statistical results into structured, self-contained HTML reports.',
      fa: 'طراحی توابع بسته‌بندی‌شده در R برای قالب‌بندی خروجی‌های آماری به گزارش‌های HTML ساختاریافته.',
    },
    result: {
      en: 'Published as an open-source R package repository on GitHub (amiralisatvati/RView).',
      fa: 'انتشار به‌عنوان مخزن متن‌باز پکیج R در گیت‌هاب (amiralisatvati/RView).',
    },
    image: BUNDLED_IMAGES.projectRview,
    github: 'https://github.com/amiralisatvati/RView',
  },
];

export const RESUME_SUMMARY = {
  en: {
    name: 'Amirali',
    degree: 'B.Sc. in Statistics (8th Semester) · Ferdowsi University of Mashhad',
    metrics: '120 Credits · GPA 15.32/20 · Last Term 18.29/20',
    cta: 'Available for thesis data analysis, Power BI dashboards, and R/Python analytics.',
    bio: 'Final-year Statistics student combining statistical rigor with Python, R, Power BI, and crisp interactive web design. Sensitive personal data (ID, phone, email, certificate serials) is intentionally excluded from this public site.',
    topCourses: [
      { label: 'Survival Analysis', grade: '20' },
      { label: 'Simulation', grade: '20' },
      { label: 'Multivariate II', grade: '19.67' },
      { label: 'Regression I', grade: '18.5' },
      { label: 'Data Mining', grade: '18.2' },
      { label: 'Quality Control', grade: '18' },
    ],
    skills: [
      'R (RStudio · Shiny · R Markdown · magick · igraph · rvest)',
      'Python (Jupyter · scikit-learn)',
      'Power BI (DAX · KPI Dashboards)',
      'SPSS · Excel · Git/GitHub · Photoshop',
    ],
    activities: [
      'Active Member — Statistics Student Association, FUM (2023–2024)',
      'Executive Committee — 3rd Seminar on Data Science (Dec 2024)',
      'Photoshop Workshop Instructor (8 sessions)',
    ],
  },
  fa: {
    name: 'امیرعلی',
    degree: 'کارشناسی آمار (ترم ۸) · دانشگاه فردوسی مشهد',
    metrics: '۱۲۰ واحد گذرانده · معدل کل ۱۵.۳۲ · معدل ترم آخر ۱۸.۲۹',
    cta: 'آماده همکاری در تحلیل داده پایان‌نامه، طراحی داشبورد Power BI و پروژه‌های R و Python.',
    bio: 'دانشجوی سال آخر آمار؛ ترکیب دقت آماری با R، پایتون، Power BI و طراحی وب خلاقانه. برای حفظ حریم خصوصی، اطلاعات حساس (کد ملی، شماره تماس، ایمیل، کد رهگیری و تصاویر اسکن مدارک) در سایت قرار داده نشده است.',
    topCourses: [
      { label: 'تحلیل بقا', grade: '۲۰' },
      { label: 'شبیه‌سازی', grade: '۲۰' },
      { label: 'چندمتغیره پیوسته ۲', grade: '۱۹.۶۷' },
      { label: 'رگرسیون ۱', grade: '۱۸.۵' },
      { label: 'داده‌کاوی', grade: '۱۸.۲' },
      { label: 'کنترل کیفیت آماری', grade: '۱۸' },
    ],
    skills: [
      'R (RStudio · Shiny · R Markdown · magick · igraph · rvest)',
      'Python (Jupyter · scikit-learn)',
      'Power BI (داشبوردها · DAX · KPI)',
      'SPSS · Excel · Git/GitHub · Photoshop',
    ],
    activities: [
      'عضو فعال انجمن علمی آمار دانشگاه فردوسی مشهد (۱۴۰۲–۱۴۰۳)',
      'کادر اجرایی سومین سمینار تخصصی علم داده (آذر ۱۴۰۳)',
      'مدرس کارگاه فتوشاپ (۸ جلسه)',
    ],
  },
};

export interface ConceptMeta {
  id: number;
  code: string;
  name: string;
  fa: string;
  bg: string;
  fg: string;
  accent: string;
  hint: string;
}

export const CONCEPTS: ConceptMeta[] = [
  { id: 1, code: '01', name: 'Canvas Zero', fa: 'بوم بی‌نهایت و استیکر', bg: '#F4F1EA', fg: '#111318', accent: '#0F766E', hint: 'DRAG CARDS & STICKERS' },
  { id: 2, code: '02', name: 'Noqte World', fa: 'جهانِ یک نقطه سیاه', bg: '#F7F5F0', fg: '#111318', accent: '#E8795A', hint: 'CLICK THE DOT' },
  { id: 3, code: '03', name: 'Metro Atlas', fa: 'نقشه متروی مدرن', bg: '#F3F0E8', fg: '#111318', accent: '#0F766E', hint: 'CLICK STATIONS' },
  { id: 4, code: '04', name: 'Playful OS', fa: 'سیستم‌عامل شخصی', bg: '#E6E2D8', fg: '#111318', accent: '#F59E0B', hint: 'DRAG WINDOWS' },
  { id: 5, code: '05', name: 'Risograph Zine', fa: 'مجله چاپ ریسوگراف', bg: '#F4EFE4', fg: '#111318', accent: '#E8795A', hint: 'HOVER & SCROLL' },
  { id: 6, code: '06', name: 'Darkroom 35mm', fa: 'نگاتیو و تاریک‌خانه', bg: '#0D0E11', fg: '#F3F0E8', accent: '#E8795A', hint: 'MOVE ENLARGER LIGHT' },
  { id: 7, code: '07', name: 'Tape Deck', fa: 'قفسه نوارکاست‌ها', bg: '#18181B', fg: '#F3F0E8', accent: '#F59E0B', hint: 'PICK & PLAY TAPE' },
  { id: 8, code: '08', name: 'Topographic Index', fa: 'ایندکس و کانتور زنده', bg: '#F2F1ED', fg: '#111318', accent: '#0F766E', hint: 'MOVE & HOVER ROWS' },
  { id: 9, code: '09', name: 'Pinboard Studio', fa: 'پین‌بورد با نخ‌های زنده', bg: '#E7E1D4', fg: '#111318', accent: '#D64933', hint: 'DRAG POLAROIDS' },
  { id: 10, code: '10', name: 'Kinetic Split', fa: 'دوگانه و هولوگرافیک', bg: '#111318', fg: '#F3F0E8', accent: '#F59E0B', hint: 'TILT FOIL CARDS' },
];
