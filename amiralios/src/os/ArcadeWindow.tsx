import {
  Activity,
  Coins,
  Crosshair,
  Grid,
  HelpCircle,
  Play,
  RotateCcw,
  ScatterChart,
  Sparkles,
  TrendingDown,
  Trophy,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { osAudio } from './audioEngine';

type GameTab = 'ols' | 'corr' | 'corrlab' | 'whichtest' | 'lln' | 'gd' | 'kmeans' | 'memory';

interface Pt {
  x: number;
  y: number;
}

const SYMBOLS = ['μ', 'σ', '∑', 'ρ', 'β', '∫'];
const CLUSTER_COLORS = ['#0F766E', '#F59E0B', '#E8795A', '#3B82F6'];

/* --- Pure Statistical Helpers --- */
function randNormal(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function makeRegressionPoints(): Pt[] {
  const trueM = (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.55);
  const trueB = 0.5 - trueM * 0.5 + (Math.random() - 0.5) * 0.16;
  return Array.from({ length: 18 }, () => {
    const x = 0.08 + Math.random() * 0.84;
    const y = Math.max(0.06, Math.min(0.94, trueM * x + trueB + randNormal() * 0.095));
    return { x, y };
  });
}

function computeOLS(pts: Pt[]) {
  const n = pts.length || 1;
  const mx = pts.reduce((a, p) => a + p.x, 0) / n;
  const my = pts.reduce((a, p) => a + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of pts) {
    num += (p.x - mx) * (p.y - my);
    den += (p.x - mx) ** 2;
  }
  const m = den === 0 ? 0 : num / den;
  const b = my - m * mx;
  return { m, b };
}

function computeR2(pts: Pt[], m: number, b: number) {
  const n = pts.length || 1;
  const my = pts.reduce((a, p) => a + p.y, 0) / n;
  let ssRes = 0;
  let ssTot = 0;
  for (const p of pts) {
    const yhat = m * p.x + b;
    ssRes += (p.y - yhat) ** 2;
    ssTot += (p.y - my) ** 2;
  }
  const mse = ssRes / n;
  const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;
  return { r2, mse };
}

function makeCorrPoints(): { pts: Pt[]; trueR: number } {
  const targetR = Number(((Math.random() * 1.84) - 0.92).toFixed(2));
  const raw: Pt[] = Array.from({ length: 28 }, () => {
    const z1 = randNormal();
    const z2 = randNormal();
    const x = z1;
    const y = targetR * z1 + Math.sqrt(Math.max(0, 1 - targetR ** 2)) * z2;
    return { x, y };
  });
  // Actual sample Pearson r
  const n = raw.length;
  const mx = raw.reduce((s, p) => s + p.x, 0) / n;
  const my = raw.reduce((s, p) => s + p.y, 0) / n;
  let cov = 0;
  let vx = 0;
  let vy = 0;
  for (const p of raw) {
    cov += (p.x - mx) * (p.y - my);
    vx += (p.x - mx) ** 2;
    vy += (p.y - my) ** 2;
  }
  const sampleR = vx * vy === 0 ? 0 : cov / Math.sqrt(vx * vy);
  // Normalize to 0.08..0.92
  const xs = raw.map((p) => p.x);
  const ys = raw.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const pts = raw.map((p) => ({
    x: 0.09 + ((p.x - minX) / (maxX - minX || 1)) * 0.82,
    y: 0.09 + ((p.y - minY) / (maxY - minY || 1)) * 0.82,
  }));
  return { pts, trueR: Number(sampleR.toFixed(2)) };
}

function makeClusterPoints(): Pt[] {
  const centers: Pt[] = [
    { x: 0.25, y: 0.28 },
    { x: 0.74, y: 0.3 },
    { x: 0.5, y: 0.75 },
  ];
  const pts: Pt[] = [];
  for (const c of centers) {
    for (let i = 0; i < 10; i++) {
      pts.push({
        x: Math.max(0.06, Math.min(0.94, c.x + randNormal() * 0.1)),
        y: Math.max(0.06, Math.min(0.94, c.y + randNormal() * 0.1)),
      });
    }
  }
  return pts;
}

function initCentroids(k: number): Pt[] {
  return Array.from({ length: k }, (_, i) => ({
    x: 0.18 + ((i + 0.5) / k) * 0.64,
    y: 0.2 + ((i * 0.37) % 0.6),
  }));
}

interface MemCard {
  uid: number;
  symbol: string;
  matched: boolean;
}

function makeDeck(): MemCard[] {
  return [...SYMBOLS, ...SYMBOLS]
    .sort(() => Math.random() - 0.5)
    .map((symbol, uid) => ({ uid, symbol, matched: false }));
}

function pearsonR(pts: Pt[]): number {
  const n = pts.length;
  if (n < 2) return 0;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let vx = 0;
  let vy = 0;
  for (const p of pts) {
    const dx = p.x - mx;
    const dy = p.y - my;
    num += dx * dy;
    vx += dx * dx;
    vy += dy * dy;
  }
  return vx * vy === 0 ? 0 : num / Math.sqrt(vx * vy);
}

function averageRanks(values: number[]): number[] {
  const indexed = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const ranks = new Array<number>(values.length).fill(0);
  let i = 0;
  while (i < indexed.length) {
    let j = i;
    while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) j++;
    const avg = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) ranks[indexed[k].i] = avg;
    i = j + 1;
  }
  return ranks;
}

function spearmanRho(pts: Pt[]): number {
  if (pts.length < 2) return 0;
  const rx = averageRanks(pts.map((p) => p.x));
  const ry = averageRanks(pts.map((p) => p.y));
  return pearsonR(rx.map((x, i) => ({ x, y: ry[i] })));
}

function kendallTau(pts: Pt[]): number {
  const n = pts.length;
  if (n < 2) return 0;
  let conc = 0;
  let disc = 0;
  let tiesX = 0;
  let tiesY = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = pts[i].x - pts[j].x;
      const dy = pts[i].y - pts[j].y;
      if (dx === 0 && dy === 0) {
        tiesX++;
        tiesY++;
      } else if (dx === 0) {
        tiesX++;
      } else if (dy === 0) {
        tiesY++;
      } else if (dx * dy > 0) {
        conc++;
      } else {
        disc++;
      }
    }
  }
  const denom = Math.sqrt((conc + disc + tiesX) * (conc + disc + tiesY));
  return denom === 0 ? 0 : (conc - disc) / denom;
}

const DEFAULT_CORR_LAB_PTS: Pt[] = [
  { x: 0.14, y: 0.22 },
  { x: 0.26, y: 0.34 },
  { x: 0.38, y: 0.42 },
  { x: 0.5, y: 0.56 },
  { x: 0.62, y: 0.66 },
  { x: 0.74, y: 0.78 },
  { x: 0.86, y: 0.86 },
];

interface TestRecommendation {
  nameEn: string;
  nameFa: string;
  whenEn: string;
  whenFa: string;
  code: string;
}

function recommendStatTest(
  outcome: 'continuous' | 'categorical',
  groups: '1' | '2ind' | '2pair' | '3ind' | '3pair' | 'rel',
  normal: 'yes' | 'no'
): TestRecommendation {
  if (outcome === 'categorical') {
    if (groups === '2pair') {
      return {
        nameEn: "McNemar's Test",
        nameFa: 'آزمون مک‌نمار (McNemar)',
        whenEn: 'Paired binary outcomes (before vs after).',
        whenFa: 'دو وضعیت وابسته و دوحالتی (قبل و بعد روی همان افراد).',
        code: 'mcnemar.test(table(before, after))',
      };
    }
    return {
      nameEn: 'Chi-Square Test of Independence',
      nameFa: 'آزمون کای‌دو استقلال (χ²)',
      whenEn: 'Use Fisher exact test if any expected cell count < 5.',
      whenFa: 'اگر فراوانی مورد انتظار یکی از خانه‌ها کمتر از ۵ بود، از آزمون دقیق فیشر استفاده کنید.',
      code: 'chisq.test(table(var_a, var_b))',
    };
  }
  if (groups === 'rel') {
    return normal === 'yes'
      ? {
          nameEn: 'Pearson Correlation / OLS Regression',
          nameFa: 'همبستگی پیرسون / رگرسیون خطی',
          whenEn: 'Linear relationship between two continuous variables without strong outliers.',
          whenFa: 'رابطه خطی بین دو متغیر پیوسته بدون داده پرت شدید.',
          code: 'cor.test(x, y, method = "pearson")',
        }
      : {
          nameEn: 'Spearman ρ or Kendall τ',
          nameFa: 'همبستگی اسپیرمن (ρ) یا کندال (τ)',
          whenEn: 'Monotonic association, skewed distributions, or outliers present.',
          whenFa: 'رابطه یکنواخت، داده‌های چوله یا دارای داده پرت.',
          code: 'cor.test(x, y, method = "spearman")',
        };
  }
  if (groups === '1') {
    return normal === 'yes'
      ? {
          nameEn: 'One-Sample t-test',
          nameFa: 'آزمون t تک‌نمونه‌ای',
          whenEn: 'Compare one group mean against a known benchmark μ₀.',
          whenFa: 'مقایسه میانگین یک نمونه با یک مقدار مرجع مشخص (μ₀).',
          code: 't.test(x, mu = mu0)',
        }
      : {
          nameEn: 'Wilcoxon Signed-Rank Test',
          nameFa: 'آزمون رتبه‌ای علامت‌دار ویلکاکسون',
          whenEn: 'Non-parametric test for one sample median.',
          whenFa: 'نسخه ناپارامتری برای مقایسه میانه یک نمونه.',
          code: 'wilcox.test(x, mu = mu0)',
        };
  }
  if (groups === '2ind') {
    return normal === 'yes'
      ? {
          nameEn: "Welch's Two-Sample t-test",
          nameFa: 'آزمون t ولچ (دو گروه مستقل)',
          whenEn: 'Default choice — does not assume equal variances.',
          whenFa: 'انتخاب استاندارد بدون نیاز به فرض برابری واریانس‌ها.',
          code: 't.test(y ~ group, var.equal = FALSE)',
        }
      : {
          nameEn: 'Mann–Whitney U (Wilcoxon Rank-Sum)',
          nameFa: 'آزمون من‌ویتنی U',
          whenEn: 'Compare two independent skewed or ordinal groups.',
          whenFa: 'مقایسه دو گروه مستقل با توزیع چوله یا ترتیبی.',
          code: 'wilcox.test(y ~ group)',
        };
  }
  if (groups === '2pair') {
    return normal === 'yes'
      ? {
          nameEn: 'Paired t-test',
          nameFa: 'آزمون t زوجی',
          whenEn: 'Compare before/after means on the same subjects (normal differences).',
          whenFa: 'مقایسه قبل و بعد روی یک گروه (نرمال بودن تفاضل‌ها).',
          code: 't.test(after, before, paired = TRUE)',
        }
      : {
          nameEn: 'Wilcoxon Signed-Rank (Paired)',
          nameFa: 'آزمون ویلکاکسون زوجی',
          whenEn: 'Non-parametric alternative for paired skewed differences.',
          whenFa: 'جایگزین ناپارامتری وقتی تفاضل‌ها نرمال نیستند.',
          code: 'wilcox.test(after, before, paired = TRUE)',
        };
  }
  if (groups === '3ind') {
    return normal === 'yes'
      ? {
          nameEn: 'One-Way ANOVA (+ Tukey HSD)',
          nameFa: 'آنووای یک‌طرفه (همراه با توکی)',
          whenEn: 'Compare 3+ independent group means; check homogeneity & normality.',
          whenFa: 'مقایسه میانگین سه گروه مستقل یا بیشتر؛ بررسی نرمال بودن و همگنی واریانس.',
          code: 'fit <- aov(y ~ group); summary(fit); TukeyHSD(fit)',
        }
      : {
          nameEn: 'Kruskal–Wallis Test',
          nameFa: 'آزمون کروسکال-والیس',
          whenEn: 'Non-parametric comparison of 3+ independent groups.',
          whenFa: 'مقایسه ناپارامتری سه گروه مستقل یا بیشتر.',
          code: 'kruskal.test(y ~ group)',
        };
  }
  return normal === 'yes'
    ? {
        nameEn: 'Repeated-Measures ANOVA',
        nameFa: 'آنووای اندازه‌گیری‌های مکرر',
        whenEn: 'Same subjects measured across 3+ conditions.',
        whenFa: 'اندازه‌گیری همان آزمودنی‌ها در سه شرایط یا زمان یا بیشتر.',
        code: 'aov(y ~ time + Error(id/time), data = df)',
      }
    : {
        nameEn: 'Friedman Test',
        nameFa: 'آزمون فریدمن',
        whenEn: 'Non-parametric test for 3+ paired conditions.',
        whenFa: 'نسخه ناپارامتری برای سه وضعیت وابسته یا بیشتر.',
        code: 'friedman.test(y ~ time | id, data = df)',
      };
}

export function ArcadeWindow({ locale }: { locale: 'en' | 'fa' }) {
  const isRtl = locale === 'fa';
  const [tab, setTab] = useState<GameTab>('ols');

  /* --- 1. Regression Fit (OLS) --- */
  const [olsPts, setOlsPts] = useState<Pt[]>(makeRegressionPoints);
  const [slope, setSlope] = useState(0);
  const [intercept, setIntercept] = useState(0.5);
  const [showBest, setShowBest] = useState(false);

  const olsOpt = useMemo(() => computeOLS(olsPts), [olsPts]);
  const olsUser = useMemo(() => computeR2(olsPts, slope, intercept), [olsPts, slope, intercept]);
  const olsOptScore = useMemo(() => computeR2(olsPts, olsOpt.m, olsOpt.b), [olsPts, olsOpt]);

  /* --- 2. Correlation Guess (Pearson r) --- */
  const [corrRound, setCorrRound] = useState(makeCorrPoints);
  const [guessR, setGuessR] = useState(0);
  const [corrSubmitted, setCorrSubmitted] = useState(false);
  const [corrStreak, setCorrStreak] = useState(0);
  const [corrBestStreak, setCorrBestStreak] = useState<number>(() =>
    Number(
      window.localStorage.getItem('amirali_corr_streak') ||
        window.localStorage.getItem('satvati_corr_streak') ||
        0
    )
  );

  const submitCorr = () => {
    const err = Math.abs(guessR - corrRound.trueR);
    setCorrSubmitted(true);
    if (err <= 0.15) {
      osAudio.playWin();
      const next = corrStreak + 1;
      setCorrStreak(next);
      if (next > corrBestStreak) {
        setCorrBestStreak(next);
        window.localStorage.setItem('amirali_corr_streak', String(next));
      }
    } else {
      osAudio.blip(280);
      setCorrStreak(0);
    }
  };

  /* --- 3. Gradient Descent Playground --- */
  const [lr, setLr] = useState(0.22);
  const [gdPath, setGdPath] = useState<number[]>([-0.82]);
  const lossFn = (w: number) => 0.85 * w * w;
  const gradFn = (w: number) => 1.7 * w;

  const stepGD = (steps = 1) => {
    setGdPath((prev) => {
      const next = [...prev];
      for (let i = 0; i < steps; i++) {
        const w = next[next.length - 1];
        const wNew = Math.max(-1.6, Math.min(1.6, w - lr * gradFn(w)));
        next.push(wNew);
      }
      const last = Math.abs(next[next.length - 1]);
      if (last < 0.04) osAudio.playWin();
      else osAudio.blip(440 + Math.min(350, (1 - Math.min(last, 1)) * 320));
      return next.slice(-18);
    });
  };
  const currW = gdPath[gdPath.length - 1];
  const currLoss = lossFn(currW);

  /* --- 4. K-Means Interactive Clustering --- */
  const [kCount, setKCount] = useState(3);
  const [kmPts, setKmPts] = useState<Pt[]>(makeClusterPoints);
  const [centroids, setCentroids] = useState<Pt[]>(() => initCentroids(3));
  const [kmSteps, setKmSteps] = useState(0);

  const kmAssign = useMemo(() => {
    let inertia = 0;
    const labels = kmPts.map((p) => {
      let best = 0;
      let bestD = Infinity;
      centroids.forEach((c, idx) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = idx;
        }
      });
      inertia += bestD;
      return best;
    });
    return { labels, inertia };
  }, [kmPts, centroids]);

  const stepKMeans = () => {
    const nextCentroids = centroids.map((c, idx) => {
      const members = kmPts.filter((_, pi) => kmAssign.labels[pi] === idx);
      if (members.length === 0) return c;
      return {
        x: members.reduce((s, p) => s + p.x, 0) / members.length,
        y: members.reduce((s, p) => s + p.y, 0) / members.length,
      };
    });
    setCentroids(nextCentroids);
    setKmSteps((s) => s + 1);
    osAudio.blip(560 + Math.min(200, kmSteps * 25));
  };

  const addKmPoint = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.04, Math.min(0.96, (e.clientX - r.left) / r.width));
    const y = Math.max(0.04, Math.min(0.96, 1 - (e.clientY - r.top) / r.height));
    setKmPts((p) => [...p, { x, y }]);
    osAudio.blip(680);
  };

  /* --- 5. Symbol Memory --- */
  const [deck, setDeck] = useState<MemCard[]>(makeDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const flipCard = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || deck[idx].matched) return;
    osAudio.blip(560 + idx * 18);
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;
      if (deck[a].symbol === deck[b].symbol) {
        window.setTimeout(() => {
          setDeck((prev) =>
            prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c))
          );
          setFlipped([]);
          osAudio.playWin();
        }, 250);
      } else {
        window.setTimeout(() => setFlipped([]), 580);
      }
    }
  };

  /* --- 6. Correlation Lab (Pearson / Spearman / Kendall) --- */
  const [labPts, setLabPts] = useState<Pt[]>(DEFAULT_CORR_LAB_PTS);
  const labStats = useMemo(() => {
    const r = pearsonR(labPts);
    const rho = spearmanRho(labPts);
    const tau = kendallTau(labPts);
    const ols = computeOLS(labPts);
    return { r, rho, tau, ols };
  }, [labPts]);

  const addLabPoint = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.04, Math.min(0.96, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.04, Math.min(0.96, 1 - (e.clientY - rect.top) / rect.height));
    setLabPts((p) => [...p, { x, y }]);
    osAudio.blip(680);
  };

  /* --- 7. Which Statistical Test? Wizard --- */
  const [wOutcome, setWOutcome] = useState<'continuous' | 'categorical'>('continuous');
  const [wGroups, setWGroups] = useState<'1' | '2ind' | '2pair' | '3ind' | '3pair' | 'rel'>('2ind');
  const [wNormal, setWNormal] = useState<'yes' | 'no'>('yes');
  const recTest = useMemo(
    () => recommendStatTest(wOutcome, wGroups, wNormal),
    [wOutcome, wGroups, wNormal]
  );

  /* --- 8. Law of Large Numbers Coin Simulator --- */
  const [llnHeads, setLlnHeads] = useState(0);
  const [llnTotal, setLlnTotal] = useState(0);
  const [llnHistory, setLlnHistory] = useState<number[]>([]);

  const flipCoins = (count: number) => {
    let h = llnHeads;
    let t = llnTotal;
    const hist = [...llnHistory];
    for (let i = 0; i < count; i++) {
      if (Math.random() < 0.5) h++;
      t++;
      if (count <= 10 || i % Math.ceil(count / 20) === 0 || i === count - 1) {
        hist.push(h / t);
      }
    }
    setLlnHeads(h);
    setLlnTotal(t);
    setLlnHistory(hist.slice(-80));
    osAudio.blip(count > 10 ? 740 : 600);
  };

  const tabs: Array<{ key: GameTab; label: string; Icon: typeof Activity }> = [
    { key: 'corrlab', label: isRtl ? 'آزمایش همبستگی' : 'Corr Lab', Icon: ScatterChart },
    { key: 'whichtest', label: isRtl ? 'کدام آزمون؟' : 'Which Test', Icon: HelpCircle },
    { key: 'lln', label: isRtl ? 'قانون اعداد بزرگ' : 'LLN Coins', Icon: Coins },
    { key: 'ols', label: isRtl ? 'رگرسیون' : 'OLS Fit', Icon: Activity },
    { key: 'corr', label: isRtl ? 'حدس r' : 'Guess r', Icon: Crosshair },
    { key: 'gd', label: isRtl ? 'گرادیان' : 'Grad Desc', Icon: TrendingDown },
    { key: 'kmeans', label: 'K-Means', Icon: Grid },
    { key: 'memory', label: isRtl ? 'حافظه' : 'Memory', Icon: Trophy },
  ];

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="bg-[#FAF8F3] p-4 text-[#111318]">
      {/* Mode selector */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-[#111318]/12 pb-3">
        {tabs.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              osAudio.blip(610);
              setTab(key);
            }}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
              tab === key
                ? 'bg-[#111318] text-[#FAF8F3]'
                : 'bg-[#EFECE2] text-[#111318] hover:bg-[#F59E0B]/50'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="mt-3.5">
        {/* NEW: INTERACTIVE CORRELATION LAB (PEARSON r, SPEARMAN ρ, KENDALL τ) */}
        {tab === 'corrlab' && (
          <div>
            <div className="mb-2 grid grid-cols-3 gap-1.5 font-mono text-[10.5px]">
              <div className="rounded-[3px] border-2 border-[#0D0B18] bg-white px-2 py-1 text-center">
                <div className="text-[9px] font-bold text-[#0F766E]">Pearson r</div>
                <div className="font-bold tabular-nums">{labPts.length >= 2 ? labStats.r.toFixed(3) : '—'}</div>
              </div>
              <div className="rounded-[3px] border-2 border-[#0D0B18] bg-white px-2 py-1 text-center">
                <div className="text-[9px] font-bold text-[#F59E0B]">Spearman ρ</div>
                <div className="font-bold tabular-nums">{labPts.length >= 2 ? labStats.rho.toFixed(3) : '—'}</div>
              </div>
              <div className="rounded-[3px] border-2 border-[#0D0B18] bg-white px-2 py-1 text-center">
                <div className="text-[9px] font-bold text-[#E8795A]">Kendall τ</div>
                <div className="font-bold tabular-nums">{labPts.length >= 2 ? labStats.tau.toFixed(3) : '—'}</div>
              </div>
            </div>

            <svg
              viewBox="0 0 360 190"
              onClick={addLabPoint}
              className="pixel-frame w-full cursor-crosshair border-[#0D0B18] bg-[#F2EFE7]"
            >
              {[0.25, 0.5, 0.75].map((g) => (
                <g key={g}>
                  <line x1={0} x2={360} y1={190 * g} y2={190 * g} stroke="#111318" strokeOpacity="0.06" />
                  <line y1={0} y2={190} x1={360 * g} x2={360 * g} stroke="#111318" strokeOpacity="0.06" />
                </g>
              ))}
              {labPts.length >= 2 && (
                <line
                  x1={0}
                  y1={(1 - labStats.ols.b) * 190}
                  x2={360}
                  y2={(1 - (labStats.ols.m + labStats.ols.b)) * 190}
                  stroke="#0F766E"
                  strokeWidth="2.2"
                  strokeDasharray="5 3"
                />
              )}
              {labPts.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x * 360}
                  cy={(1 - p.y) * 190}
                  r="4.6"
                  fill={i === labPts.length - 1 ? '#E8795A' : '#111318'}
                  stroke="#FAF8F3"
                  strokeWidth="1.2"
                />
              ))}
            </svg>

            <p className="mt-2 text-[10.5px] text-[#111318]/72">
              {isRtl
                ? `تعداد نقاط: ${labPts.length} — کلیک کنید تا نقطه جدید (یا داده پرت) اضافه شود و حساسیت پیرسون را نسبت به اسپیرمن و کندال ببینید.`
                : `n = ${labPts.length} — Click anywhere on the plot to add points or an outlier and compare Pearson r vs Spearman ρ & Kendall τ.`}
            </p>

            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setLabPts((p) => [...p, { x: 0.9, y: 0.08 }]);
                  osAudio.blip(420);
                }}
                className="pixel-btn cursor-pointer border-[#0D0B18] bg-[#E8795A] px-2.5 py-1 text-[10.5px] font-bold text-[#111318]"
              >
                {isRtl ? '+ افزودن داده پرت' : '+ Add Outlier'}
              </button>
              <button
                type="button"
                onClick={() => setLabPts(DEFAULT_CORR_LAB_PTS)}
                className="pixel-btn cursor-pointer border-[#0D0B18] bg-[#EFECE2] px-2.5 py-1 text-[10.5px] font-semibold"
              >
                {isRtl ? 'مثال خطی' : 'Linear Preset'}
              </button>
              <button
                type="button"
                onClick={() => setLabPts([])}
                className="pixel-btn cursor-pointer border-[#0D0B18] bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#B91C1C]"
              >
                {isRtl ? 'پاک کردن' : 'Clear'}
              </button>
            </div>
          </div>
        )}

        {/* NEW: "WHICH STATISTICAL TEST?" INTERACTIVE WIZARD */}
        {tab === 'whichtest' && (
          <div className="space-y-3 text-[11px]">
            <div>
              <p className="mb-1.5 font-semibold text-[#111318]/80">
                {isRtl ? '۱. نوع متغیر پاسخ چیست؟' : '1. What is your outcome variable?'}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  { v: 'continuous', fa: 'کمی / پیوسته', en: 'Continuous / Numeric' },
                  { v: 'categorical', fa: 'طبقه‌ای / دوحالتی', en: 'Categorical / Binary' },
                ] as const).map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    onClick={() => {
                      setWOutcome(o.v);
                      osAudio.blip(580);
                    }}
                    className={`cursor-pointer rounded-[3px] border-2 border-[#0D0B18] px-2.5 py-1.5 font-semibold ${
                      wOutcome === o.v ? 'bg-[#0F766E] text-white' : 'bg-white'
                    }`}
                  >
                    {isRtl ? o.fa : o.en}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 font-semibold text-[#111318]/80">
                {isRtl ? '۲. ساختار گروه‌ها یا مقایسه؟' : '2. Group / design structure?'}
              </p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {([
                  { v: '1', fa: '۱ نمونه', en: '1 Sample' },
                  { v: '2ind', fa: '۲ گروه مستقل', en: '2 Indep. Groups' },
                  { v: '2pair', fa: '۲ گروه زوجی', en: '2 Paired' },
                  { v: '3ind', fa: '۳+ مستقل', en: '3+ Indep.' },
                  { v: '3pair', fa: '۳+ وابسته', en: '3+ Paired' },
                  { v: 'rel', fa: 'رابطه دو متغیر', en: 'Relationship' },
                ] as const).map((g) => (
                  <button
                    key={g.v}
                    type="button"
                    onClick={() => {
                      setWGroups(g.v);
                      osAudio.blip(610);
                    }}
                    className={`cursor-pointer rounded-[3px] border-2 border-[#0D0B18] px-2 py-1.5 font-semibold ${
                      wGroups === g.v ? 'bg-[#111318] text-[#FDE68A]' : 'bg-white'
                    }`}
                  >
                    {isRtl ? g.fa : g.en}
                  </button>
                ))}
              </div>
            </div>

            {wOutcome === 'continuous' && (
              <div>
                <p className="mb-1.5 font-semibold text-[#111318]/80">
                  {isRtl ? '۳. آیا فرض نرمال بودن برقرار است؟' : '3. Roughly normal & no extreme outliers?'}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {([
                    { v: 'yes', fa: 'بله (پارامتری)', en: 'Yes (Parametric)' },
                    { v: 'no', fa: 'خیر / چوله (ناپارامتری)', en: 'No / Skewed (Non-param.)' },
                  ] as const).map((n) => (
                    <button
                      key={n.v}
                      type="button"
                      onClick={() => {
                        setWNormal(n.v);
                        osAudio.blip(640);
                      }}
                      className={`cursor-pointer rounded-[3px] border-2 border-[#0D0B18] px-2.5 py-1.5 font-semibold ${
                        wNormal === n.v ? 'bg-[#F59E0B] text-[#111318]' : 'bg-white'
                      }`}
                    >
                      {isRtl ? n.fa : n.en}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pixel-frame border-[#0D0B18] bg-white p-3">
              <p className="font-pixel text-[8.5px] font-bold text-[#0F766E]">
                {isRtl ? 'آزمون پیشنهادی' : 'RECOMMENDED TEST'}
              </p>
              <p className="mt-1 font-display text-base font-bold text-[#111318]">
                {isRtl ? recTest.nameFa : recTest.nameEn}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#111318]/78">
                {isRtl ? recTest.whenFa : recTest.whenEn}
              </p>
              <pre
                dir="ltr"
                className="mt-2 overflow-x-auto rounded-[3px] border border-[#0D0B18] bg-[#141122] px-2.5 py-1.5 font-mono text-[10.5px] text-[#7EE787]"
              >
                <code>{recTest.code}</code>
              </pre>
            </div>
          </div>
        )}

        {/* NEW: LAW OF LARGE NUMBERS COIN-TOSS SIMULATOR */}
        {tab === 'lln' && (
          <div>
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-semibold">
              <span>{isRtl ? `تعداد پرتاب: ${llnTotal}` : `Flips: ${llnTotal}`}</span>
              <span className="text-[#0F766E]">
                {isRtl ? `نسبت شیر: ${llnTotal ? (llnHeads / llnTotal).toFixed(3) : '—'}` : `p̂ = ${llnTotal ? (llnHeads / llnTotal).toFixed(3) : '—'}`}
              </span>
              <span className="opacity-65">E[p] = 0.500</span>
            </div>

            <svg viewBox="0 0 360 190" className="pixel-frame w-full border-[#0D0B18] bg-[#F2EFE7]">
              {/* True probability line p = 0.5 */}
              <line x1={0} x2={360} y1={95} y2={95} stroke="#E8795A" strokeWidth="2" strokeDasharray="6 4" />
              <text x={8} y={88} fontSize="10" fill="#E8795A" fontWeight="bold">0.50</text>
              {llnHistory.length > 1 && (
                <path
                  d={llnHistory
                    .map((val, i) => {
                      const x = (i / Math.max(1, llnHistory.length - 1)) * 360;
                      const y = (1 - val) * 190;
                      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="2.4"
                />
              )}
              {llnHistory.length > 0 && (
                <circle
                  cx={llnHistory.length === 1 ? 180 : 356}
                  cy={(1 - llnHistory[llnHistory.length - 1]) * 190}
                  r="4.5"
                  fill="#0F766E"
                  stroke="#FAF8F3"
                  strokeWidth="1.5"
                />
              )}
            </svg>

            <p className="mt-2 text-[10.5px] text-[#111318]/72">
              {isRtl
                ? 'با افزایش تعداد پرتاب سکه سالم، نسبت تجربی شیر به احتمال واقعی ۰.۵ همگرا می‌شود.'
                : 'Watch the empirical proportion of heads converge toward the true probability p = 0.5 as flips grow.'}
            </p>

            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => flipCoins(1)}
                className="pixel-btn cursor-pointer border-[#0D0B18] bg-white px-3 py-1.5 text-[11px] font-bold"
              >
                {isRtl ? '+۱ پرتاب' : '+1 Flip'}
              </button>
              <button
                type="button"
                onClick={() => flipCoins(10)}
                className="pixel-btn cursor-pointer border-[#0D0B18] bg-[#F59E0B] px-3 py-1.5 text-[11px] font-bold text-[#111318]"
              >
                {isRtl ? '+۱۰ پرتاب' : '+10 Flips'}
              </button>
              <button
                type="button"
                onClick={() => flipCoins(100)}
                className="pixel-btn cursor-pointer border-[#0D0B18] bg-[#0F766E] px-3 py-1.5 text-[11px] font-bold text-white"
              >
                {isRtl ? '+۱۰۰ پرتاب' : '+100 Flips'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLlnHeads(0);
                  setLlnTotal(0);
                  setLlnHistory([]);
                }}
                className="pixel-btn inline-flex cursor-pointer items-center gap-1 border-[#0D0B18] bg-[#EFECE2] px-3 py-1.5 text-[11px] font-semibold"
              >
                <RotateCcw className="h-3 w-3" /> {isRtl ? 'صفر' : 'Reset'}
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: OLS REGRESSION FIT */}
        {tab === 'ols' && (
          <div>
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-semibold">
              <span className={olsUser.r2 >= olsOptScore.r2 - 0.04 ? 'text-[#0F766E]' : ''}>
                R² = {olsUser.r2.toFixed(3)}
              </span>
              <span className="opacity-65">MSE = {olsUser.mse.toFixed(4)}</span>
              <button
                type="button"
                onClick={() => {
                  setOlsPts(makeRegressionPoints());
                  setSlope(0);
                  setIntercept(0.5);
                  setShowBest(false);
                  osAudio.blip(580);
                }}
                className="inline-flex cursor-pointer items-center gap-1 text-[#0F766E] hover:underline"
              >
                <RotateCcw className="h-3 w-3" /> {isRtl ? 'جدید' : 'New'}
              </button>
            </div>

            <svg
              viewBox="0 0 360 190"
              className="pixel-frame w-full border-[#0D0B18] bg-[#F2EFE7]"
            >
              {/* Subtle grid */}
              {[0.25, 0.5, 0.75].map((g) => (
                <line
                  key={g}
                  x1={0}
                  x2={360}
                  y1={190 * g}
                  y2={190 * g}
                  stroke="#111318"
                  strokeOpacity="0.06"
                />
              ))}

              {/* Residual vertical segments */}
              {olsPts.map((p, i) => {
                const px = p.x * 360;
                const py = (1 - p.y) * 190;
                const hy = (1 - (slope * p.x + intercept)) * 190;
                return (
                  <line
                    key={`res-${i}`}
                    x1={px}
                    x2={px}
                    y1={py}
                    y2={hy}
                    stroke="#E8795A"
                    strokeOpacity="0.55"
                    strokeDasharray="3 2"
                    strokeWidth="1.2"
                  />
                );
              })}

              {/* Optimal OLS line */}
              {showBest && (
                <line
                  x1={0}
                  y1={(1 - olsOpt.b) * 190}
                  x2={360}
                  y2={(1 - (olsOpt.m + olsOpt.b)) * 190}
                  stroke="#0F766E"
                  strokeDasharray="6 4"
                  strokeWidth="2.4"
                />
              )}

              {/* User line */}
              <line
                x1={0}
                y1={(1 - intercept) * 190}
                x2={360}
                y2={(1 - (slope + intercept)) * 190}
                stroke="#111318"
                strokeWidth="2.6"
              />

              {/* Scatter dots */}
              {olsPts.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x * 360}
                  cy={(1 - p.y) * 190}
                  r="4.2"
                  fill="#0F766E"
                  stroke="#FAF8F3"
                  strokeWidth="1.2"
                />
              ))}
            </svg>

            <div className="mt-3 space-y-2 font-mono text-[11px]">
              <label className="flex items-center gap-3">
                <span className="w-16 shrink-0 font-semibold">m: {slope.toFixed(2)}</span>
                <input
                  type="range"
                  min={-1.2}
                  max={1.2}
                  step={0.02}
                  value={slope}
                  onChange={(e) => setSlope(Number(e.target.value))}
                  className="w-full accent-[#0F766E]"
                />
              </label>
              <label className="flex items-center gap-3">
                <span className="w-16 shrink-0 font-semibold">b: {intercept.toFixed(2)}</span>
                <input
                  type="range"
                  min={-0.2}
                  max={1.2}
                  step={0.02}
                  value={intercept}
                  onChange={(e) => setIntercept(Number(e.target.value))}
                  className="w-full accent-[#E8795A]"
                />
              </label>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowBest(true);
                  setSlope(Number(olsOpt.m.toFixed(2)));
                  setIntercept(Number(olsOpt.b.toFixed(2)));
                  osAudio.playWin();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-[11px] font-semibold text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isRtl ? 'بهترین خط OLS' : 'Snap to OLS'}</span>
              </button>
              <span className="font-mono text-[10.5px] opacity-65">
                {isRtl ? `سقف R²: ${olsOptScore.r2.toFixed(3)}` : `Max R²: ${olsOptScore.r2.toFixed(3)}`}
              </span>
            </div>
          </div>
        )}

        {/* TAB 2: GUESS CORRELATION r */}
        {tab === 'corr' && (
          <div>
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-semibold">
              <span>{isRtl ? `زنجیره: ${corrStreak}` : `STREAK: ${corrStreak}`}</span>
              <span className="text-[#0F766E]">
                {isRtl ? `رکورد: ${corrBestStreak}` : `BEST: ${corrBestStreak}`}
              </span>
            </div>

            <svg
              viewBox="0 0 360 190"
              className="pixel-frame w-full border-[#0D0B18] bg-[#F2EFE7]"
            >
              {corrRound.pts.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x * 360}
                  cy={(1 - p.y) * 190}
                  r="4.2"
                  fill={corrSubmitted ? '#0F766E' : '#111318'}
                  fillOpacity="0.82"
                />
              ))}
            </svg>

            <div className="mt-3">
              <div className="flex items-center justify-between font-mono text-[11px] font-semibold">
                <span>-1.0</span>
                <span className="text-[#0F766E]">
                  {isRtl ? `حدس شما: r = ${guessR.toFixed(2)}` : `Your guess: r = ${guessR.toFixed(2)}`}
                </span>
                <span>+1.0</span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.02}
                value={guessR}
                disabled={corrSubmitted}
                onChange={(e) => setGuessR(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F766E]"
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              {!corrSubmitted ? (
                <button
                  type="button"
                  onClick={submitCorr}
                  className="cursor-pointer rounded-lg bg-[#111318] px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0F766E]"
                >
                  {isRtl ? 'ثبت حدس' : 'Check r'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setCorrRound(makeCorrPoints());
                    setCorrSubmitted(false);
                    setGuessR(0);
                    osAudio.blip(600);
                  }}
                  className="cursor-pointer rounded-lg bg-[#F59E0B] px-4 py-1.5 text-[11px] font-semibold text-[#111318]"
                >
                  {isRtl ? 'نمودار بعدی' : 'Next plot'}
                </button>
              )}

              {corrSubmitted && (
                <span className="font-mono text-[11px] font-bold">
                  {isRtl ? `واقعی: ${corrRound.trueR.toFixed(2)}` : `True r: ${corrRound.trueR.toFixed(2)}`} · Δ{' '}
                  {Math.abs(guessR - corrRound.trueR).toFixed(2)}
                </span>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: GRADIENT DESCENT */}
        {tab === 'gd' && (
          <div>
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-semibold">
              <span>w = {currW.toFixed(3)}</span>
              <span className={currLoss < 0.005 ? 'text-[#0F766E]' : 'text-[#E8795A]'}>
                Loss = {currLoss.toFixed(4)}
              </span>
              <span>
                {isRtl ? `گام: ${gdPath.length - 1}` : `Steps: ${gdPath.length - 1}`}
              </span>
            </div>

            <svg
              viewBox="0 0 360 190"
              className="pixel-frame w-full border-[#0D0B18] bg-[#F2EFE7]"
            >
              {/* Loss parabola */}
              <path
                d={Array.from({ length: 81 }, (_, i) => {
                  const w = -1.3 + (i / 80) * 2.6;
                  const x = ((w + 1.4) / 2.8) * 360;
                  const y = 172 - (lossFn(w) / 1.55) * 150;
                  return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke="#111318"
                strokeWidth="2.4"
              />
              {/* Trail */}
              {gdPath.slice(0, -1).map((w, i) => {
                const nw = gdPath[i + 1];
                return (
                  <line
                    key={i}
                    x1={((w + 1.4) / 2.8) * 360}
                    y1={172 - (lossFn(w) / 1.55) * 150}
                    x2={((nw + 1.4) / 2.8) * 360}
                    y2={172 - (lossFn(nw) / 1.55) * 150}
                    stroke="#E8795A"
                    strokeWidth="1.6"
                    strokeOpacity="0.65"
                  />
                );
              })}
              {/* Current ball */}
              <circle
                cx={((currW + 1.4) / 2.8) * 360}
                cy={172 - (lossFn(currW) / 1.55) * 150}
                r="7"
                fill={currLoss < 0.005 ? '#0F766E' : '#F59E0B'}
                stroke="#111318"
                strokeWidth="2"
              />
              {/* Minimum mark */}
              <circle cx={180} cy={172} r="3.5" fill="#0F766E" />
            </svg>

            <label className="mt-3 flex items-center gap-3 font-mono text-[11px] font-semibold">
              <span className="w-20 shrink-0">α = {lr.toFixed(2)}</span>
              <input
                type="range"
                min={0.05}
                max={1.25}
                step={0.05}
                value={lr}
                onChange={(e) => setLr(Number(e.target.value))}
                className="w-full accent-[#E8795A]"
              />
            </label>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepGD(1)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#111318] px-3 py-1.5 text-[11px] font-semibold text-white"
              >
                <Play className="h-3 w-3" /> {isRtl ? '۱ گام' : 'Step'}
              </button>
              <button
                type="button"
                onClick={() => stepGD(6)}
                className="cursor-pointer rounded-lg bg-[#0F766E] px-3 py-1.5 text-[11px] font-semibold text-white"
              >
                {isRtl ? '۶ گام' : 'Run 6'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setGdPath([Math.random() > 0.5 ? -0.95 : 0.95]);
                  osAudio.blip(500);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#EFECE2] px-3 py-1.5 text-[11px] font-semibold"
              >
                <RotateCcw className="h-3 w-3" /> {isRtl ? 'ریست' : 'Reset'}
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: K-MEANS CLUSTERING */}
        {tab === 'kmeans' && (
          <div>
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-semibold">
              <span>{isRtl ? `تکرار: ${kmSteps}` : `Iter: ${kmSteps}`}</span>
              <span className="opacity-70">
                {isRtl ? `اینرسی: ${kmAssign.inertia.toFixed(2)}` : `Inertia: ${kmAssign.inertia.toFixed(2)}`}
              </span>
              <div className="flex items-center gap-1">
                {[2, 3, 4].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setKCount(k);
                      setCentroids(initCentroids(k));
                      setKmSteps(0);
                    }}
                    className={`h-5 w-5 cursor-pointer rounded text-[10px] font-bold ${
                      kCount === k ? 'bg-[#111318] text-white' : 'bg-[#EFECE2]'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            <svg
              viewBox="0 0 360 190"
              onClick={addKmPoint}
              className="pixel-frame w-full cursor-crosshair border-[#0D0B18] bg-[#F2EFE7]"
            >
              {kmPts.map((p, i) => {
                const c = centroids[kmAssign.labels[i]];
                return (
                  <g key={i}>
                    <line
                      x1={p.x * 360}
                      y1={(1 - p.y) * 190}
                      x2={c.x * 360}
                      y2={(1 - c.y) * 190}
                      stroke={CLUSTER_COLORS[kmAssign.labels[i] % CLUSTER_COLORS.length]}
                      strokeOpacity="0.24"
                      strokeWidth="1"
                    />
                    <circle
                      cx={p.x * 360}
                      cy={(1 - p.y) * 190}
                      r="4"
                      fill={CLUSTER_COLORS[kmAssign.labels[i] % CLUSTER_COLORS.length]}
                    />
                  </g>
                );
              })}

              {centroids.map((c, idx) => (
                <g key={`c-${idx}`}>
                  <rect
                    x={c.x * 360 - 6}
                    y={(1 - c.y) * 190 - 6}
                    width="12"
                    height="12"
                    rx="3"
                    fill={CLUSTER_COLORS[idx % CLUSTER_COLORS.length]}
                    stroke="#111318"
                    strokeWidth="2"
                  />
                </g>
              ))}
            </svg>

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={stepKMeans}
                  className="cursor-pointer rounded-lg bg-[#0F766E] px-3 py-1.5 text-[11px] font-semibold text-white"
                >
                  {isRtl ? 'به‌روزرسانی مراکز' : 'Update Step'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setKmPts(makeClusterPoints());
                    setCentroids(initCentroids(kCount));
                    setKmSteps(0);
                    osAudio.blip(520);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#EFECE2] px-3 py-1.5 text-[11px] font-semibold"
                >
                  <RotateCcw className="h-3 w-3" /> {isRtl ? 'جدید' : 'Shuffle'}
                </button>
              </div>
              <span className="text-[10.5px] opacity-60">
                {isRtl ? 'برای افزودن نقطه کلیک کنید' : 'Click plot to add points'}
              </span>
            </div>
          </div>
        )}

        {/* TAB 5: SYMBOL MEMORY */}
        {tab === 'memory' && (
          <div>
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-semibold">
              <span>{isRtl ? `حرکت: ${moves}` : `MOVES: ${moves}`}</span>
              <button
                type="button"
                onClick={() => {
                  setDeck(makeDeck());
                  setFlipped([]);
                  setMoves(0);
                  osAudio.blip(540);
                }}
                className="inline-flex cursor-pointer items-center gap-1 text-[#0F766E] hover:underline"
              >
                <RotateCcw className="h-3 w-3" /> {isRtl ? 'شروع مجدد' : 'RESET'}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {deck.map((c, i) => {
                const open = c.matched || flipped.includes(i);
                return (
                  <button
                    key={c.uid}
                    type="button"
                    onClick={() => flipCard(i)}
                    className={`pixel-btn flex h-16 cursor-pointer items-center justify-center border-[#0D0B18] font-mono text-2xl font-bold ${
                      c.matched
                        ? 'border-[#0F766E] bg-[#0F766E] text-[#F3F0E8]'
                        : open
                          ? 'border-[#111318]/20 bg-[#F59E0B] text-[#111318]'
                          : 'border-[#111318]/12 bg-[#EFECE2] text-[#111318]/35'
                    }`}
                  >
                    {open ? c.symbol : '?'}
                  </button>
                );
              })}
            </div>
            {deck.every((c) => c.matched) && (
              <p className="mt-3 text-center font-mono text-xs font-bold text-[#0F766E]">
                {isRtl ? `تمام شد در ${moves} حرکت!` : `Solved in ${moves} moves!`}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
