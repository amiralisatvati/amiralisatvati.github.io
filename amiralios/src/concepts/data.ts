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
  image?: string;
  github?: string;
  liveUrl?: string;
}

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
    image: '/src/assets/images/project_rview_1798048562689.jpg',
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
    image: '/src/assets/images/hero_data_art_1798048562145.jpg',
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
    image: '/src/assets/images/project_hr_analytics_1798048562848.jpg',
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
    image: '/src/assets/images/project_biofilm_research_1798048565039.jpg',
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
    image: '/src/assets/images/project_rview_1798048562689.jpg',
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
    image: '/src/assets/images/project_filimo_1798048563233.jpg',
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
    image: '/src/assets/images/hero_data_art_1798048562145.jpg',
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
    image: '/src/assets/images/project_noqte_maks_1798048564273.jpg',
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
    image: '/src/assets/images/project_filimo_1798048563233.jpg',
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
    image: '/src/assets/images/project_biofilm_research_1798048565039.jpg',
  },
];

export const RESUME_SUMMARY = {
  en: {
    name: 'Amirali',
    degree: 'B.Sc. in Statistics (8th Semester) · Ferdowsi University of Mashhad',
    metrics: '120 Credits · GPA 15.32/20 · Last Term 18.29/20',
    bio: 'Final-year Statistics student combining statistical rigor with Python, R, Power BI, and playful interactive web design. Sensitive personal data (ID, phone, email, certificate serials) is intentionally excluded from this public site.',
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
