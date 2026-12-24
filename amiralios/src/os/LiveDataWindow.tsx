import {
  ArrowUpRight,
  CloudSun,
  Droplets,
  Flag,
  GitFork,
  Github,
  Globe2,
  Loader2,
  Moon,
  RefreshCw,
  Star,
  Sun,
  Wind,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { osAudio } from './audioEngine';
import {
  AirQualitySummary,
  CountriesResult,
  describeAqi,
  describeWeatherCode,
  fetchCountriesSnapshot,
  fetchGitHubData,
  fetchMashhadAirQuality,
  fetchMashhadWeather,
  fetchWorldBankSeries,
  GitHubSummary,
  WeatherSummary,
  WorldBankPoint,
} from './liveApis';

export type LiveDataTab = 'wb' | 'github' | 'weather' | 'air' | 'countries';

interface LiveDataWindowProps {
  locale: 'en' | 'fa';
  initialTab?: LiveDataTab;
}

interface IndicatorOption {
  code: string;
  labelEn: string;
  labelFa: string;
  unitEn: string;
  unitFa: string;
  format: (v: number) => string;
}

const WB_INDICATORS: IndicatorOption[] = [
  {
    code: 'NY.GDP.PCAP.CD',
    labelEn: 'GDP / Capita',
    labelFa: 'تولید ناخالص سرانه',
    unitEn: 'USD',
    unitFa: 'دلار',
    format: (v) => `$${Math.round(v).toLocaleString('en-US')}`,
  },
  {
    code: 'SP.POP.TOTL',
    labelEn: 'Population',
    labelFa: 'جمعیت کل',
    unitEn: 'People',
    unitFa: 'نفر',
    format: (v) =>
      v >= 1e9
        ? `${(v / 1e9).toFixed(2)}B`
        : v >= 1e6
          ? `${(v / 1e6).toFixed(1)}M`
          : Math.round(v).toLocaleString('en-US'),
  },
  {
    code: 'IT.NET.USER.ZS',
    labelEn: 'Internet %',
    labelFa: 'نفوذ اینترنت',
    unitEn: '% of pop',
    unitFa: 'درصد جمعیت',
    format: (v) => `${v.toFixed(1)}%`,
  },
  {
    code: 'SE.TER.ENRR',
    labelEn: 'Tertiary Edu',
    labelFa: 'آموزش عالی',
    unitEn: 'Gross %',
    unitFa: 'نرخ ناخالص %',
    format: (v) => `${v.toFixed(1)}%`,
  },
];

const WB_COUNTRIES = [
  { code: 'IRN', nameEn: 'Iran', nameFa: 'ایران', color: '#0F766E' },
  { code: 'TUR', nameEn: 'Türkiye', nameFa: 'ترکیه', color: '#E8795A' },
  { code: 'DEU', nameEn: 'Germany', nameFa: 'آلمان', color: '#2563EB' },
  { code: 'JPN', nameEn: 'Japan', nameFa: 'ژاپن', color: '#D97706' },
  { code: 'WLD', nameEn: 'World', nameFa: 'جهان', color: '#64748B' },
];

const COUNTRY_FA_LABELS: Record<string, { name: string; capital: string }> = {
  IRN: { name: 'ایران', capital: 'تهران' },
  TUR: { name: 'ترکیه', capital: 'آنکارا' },
  DEU: { name: 'آلمان', capital: 'برلین' },
  JPN: { name: 'ژاپن', capital: 'توکیو' },
  USA: { name: 'آمریکا', capital: 'واشنگتن دی‌سی' },
  CAN: { name: 'کانادا', capital: 'اتاوا' },
};

export function LiveDataWindow({ locale, initialTab = 'wb' }: LiveDataWindowProps) {
  const isRtl = locale === 'fa';
  const [tab, setTab] = useState<LiveDataTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // World Bank state
  const [indicatorCode, setIndicatorCode] = useState<string>(WB_INDICATORS[0].code);
  const [selectedCountries, setSelectedCountries] = useState<string[]>(['IRN', 'TUR', 'WLD']);
  const [wbData, setWbData] = useState<Record<string, WorldBankPoint[]> | null>(null);
  const [wbLoading, setWbLoading] = useState(false);
  const [wbError, setWbError] = useState<string | null>(null);

  // GitHub state
  const [ghData, setGhData] = useState<GitHubSummary | null>(null);
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);

  // Weather state
  const [weather, setWeather] = useState<WeatherSummary | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Air quality state
  const [air, setAir] = useState<AirQualitySummary | null>(null);
  const [airLoading, setAirLoading] = useState(false);
  const [airError, setAirError] = useState<string | null>(null);

  // Countries state
  const [countriesResult, setCountriesResult] = useState<CountriesResult | null>(null);
  const [countriesLoading, setCountriesLoading] = useState(false);
  const [countriesError, setCountriesError] = useState<string | null>(null);
  const countries = countriesResult?.items ?? null;

  const indicator =
    WB_INDICATORS.find((i) => i.code === indicatorCode) ?? WB_INDICATORS[0];

  const loadWorldBank = useCallback(async () => {
    if (selectedCountries.length === 0) {
      setWbData({});
      return;
    }
    setWbLoading(true);
    setWbError(null);
    try {
      const series = await fetchWorldBankSeries(indicatorCode, selectedCountries);
      setWbData(series);
    } catch {
      setWbError(
        isRtl
          ? 'ارتباط با API بانک جهانی برقرار نشد. دوباره تلاش کنید.'
          : 'Unable to reach World Bank API. Please retry.'
      );
    } finally {
      setWbLoading(false);
    }
  }, [indicatorCode, selectedCountries, isRtl]);

  const loadGitHub = useCallback(
    async (force = false) => {
      setGhLoading(true);
      setGhError(null);
      try {
        const res = await fetchGitHubData(force);
        setGhData(res);
      } catch {
        setGhError(
          isRtl
            ? 'دریافت داده زنده از گیت‌هاب ناموفق بود (محدودیت نرخ یا آفلاین).'
            : 'Failed to load live GitHub stats (rate limit or offline).'
        );
      } finally {
        setGhLoading(false);
      }
    },
    [isRtl]
  );

  const loadWeather = useCallback(
    async (force = false) => {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const res = await fetchMashhadWeather(force);
        setWeather(res);
      } catch {
        setWeatherError(
          isRtl
            ? 'دریافت آب‌وهوای زنده مشهد از Open-Meteo ناموفق بود.'
            : 'Could not reach Open-Meteo API for Mashhad weather.'
        );
      } finally {
        setWeatherLoading(false);
      }
    },
    [isRtl]
  );

  const loadAir = useCallback(
    async (force = false) => {
      setAirLoading(true);
      setAirError(null);
      try {
        const res = await fetchMashhadAirQuality(force);
        setAir(res);
      } catch {
        setAirError(
          isRtl
            ? 'دریافت کیفیت هوای مشهد ناموفق بود.'
            : 'Could not reach Open-Meteo Air Quality API.'
        );
      } finally {
        setAirLoading(false);
      }
    },
    [isRtl]
  );

  const loadCountries = useCallback(
    async (force = false) => {
      setCountriesLoading(true);
      setCountriesError(null);
      try {
        const res = await fetchCountriesSnapshot(force);
        setCountriesResult(res);
      } catch {
        setCountriesError(
          isRtl
            ? 'اتصال به API بانک جهانی برقرار نشد و داده ذخیره‌شده‌ای هم موجود نیست.'
            : 'Offline or unable to reach World Bank Countries API (no cached snapshot available).'
        );
      } finally {
        setCountriesLoading(false);
      }
    },
    [isRtl]
  );

  useEffect(() => {
    if (tab === 'wb') loadWorldBank();
    if (tab === 'github' && !ghData && !ghLoading) loadGitHub(false);
    if (tab === 'weather' && !weather && !weatherLoading) loadWeather(false);
    if (tab === 'air' && !air && !airLoading) loadAir(false);
    if (tab === 'countries' && !countries && !countriesLoading) loadCountries(false);
  }, [
    tab,
    loadWorldBank,
    ghData,
    ghLoading,
    loadGitHub,
    weather,
    weatherLoading,
    loadWeather,
    air,
    airLoading,
    loadAir,
    countries,
    countriesLoading,
    loadCountries,
  ]);

  const toggleCountry = (code: string) => {
    osAudio.blip(580);
    setSelectedCountries((prev) => {
      if (prev.includes(code)) {
        return prev.length > 1 ? prev.filter((c) => c !== code) : prev;
      }
      return [...prev, code];
    });
  };

  // Compute World Bank SVG chart bounds
  const wbChart = useMemo(() => {
    if (!wbData) return null;
    const allPts: WorldBankPoint[] = [];
    for (const c of selectedCountries) {
      const arr = wbData[c];
      if (arr) allPts.push(...arr);
    }
    if (allPts.length === 0) return null;
    const minY = Math.min(...allPts.map((p) => p.value));
    const maxY = Math.max(...allPts.map((p) => p.value));
    const minYear = Math.min(...allPts.map((p) => p.year));
    const maxYear = Math.max(...allPts.map((p) => p.year));
    const padY = (maxY - minY || Math.abs(maxY) || 1) * 0.1;
    const y0 = Math.max(0, minY - padY);
    const y1 = maxY + padY;
    const yrSpan = Math.max(1, maxYear - minYear);
    const valSpan = Math.max(1e-6, y1 - y0);

    const W = 540;
    const H = 200;
    const padL = 56;
    const padR = 14;
    const padT = 14;
    const padB = 26;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const toX = (yr: number) => padL + ((yr - minYear) / yrSpan) * innerW;
    const toY = (v: number) => padT + innerH - ((v - y0) / valSpan) * innerH;

    const lines = selectedCountries
      .map((code) => {
        const meta = WB_COUNTRIES.find((c) => c.code === code);
        const pts = wbData[code] ?? [];
        if (!meta || pts.length === 0) return null;
        const d = pts
          .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.year).toFixed(1)},${toY(p.value).toFixed(1)}`)
          .join(' ');
        const first = pts[0];
        const last = pts[pts.length - 1];
        const pct = first.value > 0 ? ((last.value - first.value) / first.value) * 100 : null;
        return { meta, pts, d, first, last, pct };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      y: padT + innerH * (1 - t),
      val: y0 + valSpan * t,
    }));

    return { W, H, padL, padR, padT, padB, innerW, innerH, minYear, maxYear, ticks, lines, toX, toY };
  }, [wbData, selectedCountries]);

  // Weather 24h SVG chart
  const weatherChart = useMemo(() => {
    if (!weather || weather.hourly.length === 0) return null;
    const temps = weather.hourly.map((h) => h.tempC);
    const minT = Math.floor(Math.min(...temps) - 1);
    const maxT = Math.ceil(Math.max(...temps) + 1);
    const span = Math.max(1, maxT - minT);
    const W = 520;
    const H = 148;
    const padL = 38;
    const padR = 14;
    const padT = 16;
    const padB = 26;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const pts = weather.hourly.map((h, i) => ({
      x: padL + (i / Math.max(1, weather.hourly.length - 1)) * innerW,
      y: padT + innerH - ((h.tempC - minT) / span) * innerH,
      label: h.label,
      tempC: h.tempC,
    }));
    const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L${pts[pts.length - 1].x.toFixed(1)},${(padT + innerH).toFixed(1)} L${pts[0].x.toFixed(1)},${(padT + innerH).toFixed(1)} Z`;
    return { W, H, padL, padT, innerW, innerH, minT, maxT, pts, lineD, areaD };
  }, [weather]);

  const maxDensity = useMemo(
    () => (countries ? Math.max(...countries.map((c) => c.density), 1) : 1),
    [countries]
  );

  const tabBtnCls = (active: boolean) =>
    `pixel-btn inline-flex shrink-0 cursor-pointer items-center gap-1 border-[#0D0B18] px-2 py-1.5 text-[10.5px] font-bold transition-colors ${
      active
        ? 'bg-[#141122] text-[#FDE68A]'
        : 'bg-[#FAF8F3] text-[#111318] hover:bg-[#E8E2D4]'
    }`;

  const anyLoading =
    (tab === 'wb' && wbLoading) ||
    (tab === 'github' && ghLoading) ||
    (tab === 'weather' && weatherLoading) ||
    (tab === 'air' && airLoading) ||
    (tab === 'countries' && countriesLoading);

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="flex h-full flex-col bg-[#FAF8F3] text-[#111318]">
      {/* Tab Bar (5 live no-key public APIs) */}
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b-2 border-[#0D0B18] bg-[#E8E2D4] px-3 py-2">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              osAudio.blip(600);
              setTab('wb');
            }}
            className={tabBtnCls(tab === 'wb')}
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span>{isRtl ? 'بانک جهانی' : 'World Bank'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              osAudio.blip(630);
              setTab('github');
            }}
            className={tabBtnCls(tab === 'github')}
          >
            <Github className="h-3.5 w-3.5" />
            <span>{isRtl ? 'گیت‌هاب' : 'GitHub'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              osAudio.blip(660);
              setTab('weather');
            }}
            className={tabBtnCls(tab === 'weather')}
          >
            <CloudSun className="h-3.5 w-3.5" />
            <span>{isRtl ? 'هوای مشهد' : 'Weather'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              osAudio.blip(690);
              setTab('air');
            }}
            className={tabBtnCls(tab === 'air')}
          >
            <Wind className="h-3.5 w-3.5" />
            <span>{isRtl ? 'کیفیت هوا' : 'Air AQI'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              osAudio.blip(720);
              setTab('countries');
            }}
            className={tabBtnCls(tab === 'countries')}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{isRtl ? 'کشورها' : 'Countries'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            osAudio.blip(520);
            if (tab === 'wb') loadWorldBank();
            else if (tab === 'github') loadGitHub(true);
            else if (tab === 'weather') loadWeather(true);
            else if (tab === 'air') loadAir(true);
            else loadCountries(true);
          }}
          title={isRtl ? 'به‌روزرسانی داده زنده' : 'Refresh live data'}
          className="pixel-btn inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border-[#0D0B18] bg-[#FAF8F3] hover:bg-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${anyLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-4">
        {/* 1. WORLD BANK TAB */}
        {tab === 'wb' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {WB_INDICATORS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      osAudio.blip(620);
                      setIndicatorCode(opt.code);
                    }}
                    className={`cursor-pointer rounded-[3px] border-2 border-[#0D0B18] px-2.5 py-1 text-[10.5px] font-bold transition-colors ${
                      indicatorCode === opt.code
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-white text-[#111318] hover:bg-[#EFECE2]'
                    }`}
                  >
                    {isRtl ? opt.labelFa : opt.labelEn}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[10px] text-[#111318]/55">api.worldbank.org</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {WB_COUNTRIES.map((c) => {
                const active = selectedCountries.includes(c.code);
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => toggleCountry(c.code)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border-2 px-2 py-0.5 text-[10.5px] font-semibold transition-all ${
                      active
                        ? 'border-[#0D0B18] bg-white text-[#111318] shadow-[2px_2px_0_#0D0B18]'
                        : 'border-[#0D0B18]/25 bg-transparent text-[#111318]/55 hover:border-[#0D0B18]/60'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-[1px] border border-[#0D0B18]/40"
                      style={{ backgroundColor: active ? c.color : 'transparent' }}
                    />
                    <span>{isRtl ? c.nameFa : c.nameEn}</span>
                  </button>
                );
              })}
            </div>

            <div className="pixel-frame border-[#0D0B18] bg-white p-3">
              {wbLoading ? (
                <div className="flex h-48 flex-col items-center justify-center gap-2 text-xs text-[#111318]/65">
                  <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" />
                  <span>{isRtl ? 'در حال دریافت داده زنده بانک جهانی...' : 'Fetching live World Bank series...'}</span>
                </div>
              ) : wbError ? (
                <div className="flex h-48 flex-col items-center justify-center gap-3 text-center text-xs text-[#B91C1C]">
                  <p>{wbError}</p>
                  <button
                    type="button"
                    onClick={loadWorldBank}
                    className="pixel-btn cursor-pointer border-[#0D0B18] bg-[#FDE68A] px-3 py-1 font-bold text-[#141122]"
                  >
                    {isRtl ? 'تلاش مجدد' : 'Retry'}
                  </button>
                </div>
              ) : wbChart && wbChart.lines.length > 0 ? (
                <>
                  <div dir="ltr">
                    <svg
                      viewBox={`0 0 ${wbChart.W} ${wbChart.H}`}
                      className="h-auto w-full"
                      role="img"
                      aria-label={isRtl ? indicator.labelFa : indicator.labelEn}
                    >
                      {wbChart.ticks.map((tk, idx) => (
                        <g key={idx}>
                          <line
                            x1={wbChart.padL}
                            x2={wbChart.W - wbChart.padR}
                            y1={tk.y}
                            y2={tk.y}
                            stroke="#E5E7EB"
                            strokeWidth="1"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={wbChart.padL - 6}
                            y={tk.y + 3}
                            textAnchor="end"
                            fontSize="9"
                            fill="#64748B"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {indicator.format(tk.val)}
                          </text>
                        </g>
                      ))}
                      <text
                        x={wbChart.padL}
                        y={wbChart.H - 6}
                        fontSize="9.5"
                        fill="#475569"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {wbChart.minYear}
                      </text>
                      <text
                        x={wbChart.W - wbChart.padR}
                        y={wbChart.H - 6}
                        textAnchor="end"
                        fontSize="9.5"
                        fill="#475569"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {wbChart.maxYear}
                      </text>
                      {wbChart.lines.map((line) => (
                        <g key={line.meta.code}>
                          <path
                            d={line.d}
                            fill="none"
                            stroke={line.meta.color}
                            strokeWidth="2.4"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                          />
                          <circle
                            cx={wbChart.toX(line.last.year)}
                            cy={wbChart.toY(line.last.value)}
                            r="3.2"
                            fill={line.meta.color}
                            stroke="#FFFFFF"
                            strokeWidth="1.2"
                          />
                        </g>
                      ))}
                    </svg>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#111318]/12 pt-3 sm:grid-cols-3">
                    {wbChart.lines.map((line) => (
                      <div
                        key={line.meta.code}
                        className="rounded-[3px] border border-[#0D0B18]/20 bg-[#FAF8F3] px-2.5 py-2"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold">
                            <span
                              className="h-2.5 w-2.5 rounded-[1px]"
                              style={{ backgroundColor: line.meta.color }}
                            />
                            {isRtl ? line.meta.nameFa : line.meta.nameEn}
                          </span>
                          <span className="font-mono text-[9.5px] opacity-55">{line.last.year}</span>
                        </div>
                        <div className="mt-1 flex items-baseline justify-between gap-2">
                          <span className="font-mono text-sm font-bold">{indicator.format(line.last.value)}</span>
                          {line.pct !== null && (
                            <span
                              className={`font-mono text-[10px] font-semibold ${
                                line.pct >= 0 ? 'text-[#0F766E]' : 'text-[#DC2626]'
                              }`}
                            >
                              {line.pct >= 0 ? '+' : ''}
                              {line.pct.toFixed(0)}%
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex h-40 items-center justify-center text-xs text-[#111318]/55">
                  {isRtl ? 'داده‌ای برای این انتخاب موجود نیست.' : 'No observations returned for selection.'}
                </div>
              )}
            </div>
            <p className="text-[10.5px] text-[#111318]/55">
              {isRtl
                ? `منبع زنده: API رسمی بانک جهانی (${indicator.code}) · ۱۹۹۵ تا ۲۰۲۴ · واحد: ${indicator.unitFa}`
                : `Live source: World Bank Indicators API (${indicator.code}) · 1995–2024 · Unit: ${indicator.unitEn}`}
            </p>
          </div>
        )}

        {/* 2. GITHUB LIVE TAB */}
        {tab === 'github' && (
          <div className="space-y-3">
            {ghLoading ? (
              <div className="pixel-frame flex h-56 flex-col items-center justify-center gap-2 border-[#0D0B18] bg-white text-xs text-[#111318]/65">
                <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" />
                <span>{isRtl ? 'در حال دریافت مخازن واقعی از گیت‌هاب...' : 'Loading live GitHub repositories...'}</span>
              </div>
            ) : ghError ? (
              <div className="pixel-frame flex h-48 flex-col items-center justify-center gap-3 border-[#0D0B18] bg-white p-4 text-center text-xs text-[#B91C1C]">
                <p>{ghError}</p>
                <button
                  type="button"
                  onClick={() => loadGitHub(true)}
                  className="pixel-btn cursor-pointer border-[#0D0B18] bg-[#FDE68A] px-3 py-1 font-bold text-[#141122]"
                >
                  {isRtl ? 'تلاش مجدد' : 'Retry'}
                </button>
              </div>
            ) : ghData ? (
              <>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { label: isRtl ? 'مخازن عمومی' : 'Public Repos', value: ghData.publicRepos, color: '#0F766E' },
                    { label: isRtl ? 'مجموع ستاره' : 'Total Stars', value: ghData.totalStars, color: '#D97706' },
                    { label: isRtl ? 'مجموع فورک' : 'Total Forks', value: ghData.totalForks, color: '#2563EB' },
                    { label: isRtl ? 'دنبال‌کننده' : 'Followers', value: ghData.followers, color: '#E8795A' },
                  ].map((kpi) => (
                    <div key={kpi.label} className="pixel-frame border-[#0D0B18] bg-white px-3 py-2.5">
                      <p className="text-[10px] font-semibold text-[#111318]/60">{kpi.label}</p>
                      <p
                        className="mt-0.5 font-led text-3xl leading-none font-bold tabular-nums"
                        style={{ color: kpi.color }}
                      >
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pixel-frame overflow-hidden border-[#0D0B18] bg-white">
                  <div className="flex items-center justify-between border-b-2 border-[#0D0B18] bg-[#EFECE2] px-3 py-1.5 text-[11px] font-bold">
                    <span>{isRtl ? 'مخازن عمومی واقعی' : 'Real Public Repositories'}</span>
                    <a
                      href="https://github.com/amiralisatvati"
                      target="_blank"
                      rel="noreferrer"
                      dir="ltr"
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-[#0F766E] hover:underline"
                    >
                      <span>github.com/amiralisatvati</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="divide-y divide-[#111318]/10">
                    {ghData.repos.slice(0, 12).map((repo) => (
                      <a
                        key={repo.name}
                        href={repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs transition-colors hover:bg-[#FAF8F3]"
                      >
                        <div className="min-w-0">
                          <p dir="ltr" className="truncate font-mono text-[11.5px] font-bold text-[#0F766E]">
                            {repo.name}
                          </p>
                          {repo.description && (
                            <p className="mt-0.5 truncate text-[10.5px] text-[#111318]/65">
                              {repo.description}
                            </p>
                          )}
                        </div>
                        <div dir="ltr" className="flex shrink-0 items-center gap-2 font-mono text-[10px] font-semibold">
                          {repo.language && (
                            <span className="rounded bg-[#111318]/8 px-1.5 py-0.5 text-[#111318]/80">
                              {repo.language}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-0.5 text-[#D97706]">
                            <Star className="h-3 w-3" />
                            {repo.stargazers_count}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[#2563EB]">
                            <GitFork className="h-3 w-3" />
                            {repo.forks_count}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* 3. MASHHAD WEATHER TAB */}
        {tab === 'weather' && (
          <div className="space-y-3">
            {weatherLoading ? (
              <div className="pixel-frame flex h-56 flex-col items-center justify-center gap-2 border-[#0D0B18] bg-white text-xs text-[#111318]/65">
                <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" />
                <span>{isRtl ? 'در حال دریافت هوای زنده مشهد...' : 'Loading live Mashhad forecast...'}</span>
              </div>
            ) : weatherError ? (
              <div className="pixel-frame flex h-48 flex-col items-center justify-center gap-3 border-[#0D0B18] bg-white p-4 text-center text-xs text-[#B91C1C]">
                <p>{weatherError}</p>
                <button
                  type="button"
                  onClick={() => loadWeather(true)}
                  className="pixel-btn cursor-pointer border-[#0D0B18] bg-[#FDE68A] px-3 py-1 font-bold text-[#141122]"
                >
                  {isRtl ? 'تلاش مجدد' : 'Retry'}
                </button>
              </div>
            ) : weather ? (
              <>
                <div className="pixel-frame flex flex-wrap items-center justify-between gap-4 border-[#0D0B18] bg-gradient-to-br from-[#0F766E] to-[#134E4A] p-4 text-white">
                  <div>
                    <p className="font-mono text-[10px] tracking-wider uppercase opacity-80">
                      {isRtl ? 'مشهد · هم‌اکنون' : 'Mashhad · Live'}
                    </p>
                    <div className="mt-1 flex items-center gap-3">
                      <span className="font-led text-6xl leading-none font-bold tabular-nums">
                        {Math.round(weather.tempC)}°C
                      </span>
                      <div>
                        <p className="text-sm font-bold">{describeWeatherCode(weather.code, locale)}</p>
                        <p className="text-[11px] opacity-80">
                          {isRtl
                            ? `دمای محسوس ${Math.round(weather.apparentC)}°C`
                            : `Feels like ${Math.round(weather.apparentC)}°C`}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 rounded bg-white/15 px-2 py-0.5 font-semibold">
                      {weather.isDay ? <Sun className="h-3.5 w-3.5 text-[#FDE68A]" /> : <Moon className="h-3.5 w-3.5 text-[#BAE6FD]" />}
                      <span>{weather.isDay ? (isRtl ? 'روز' : 'Day') : isRtl ? 'شب' : 'Night'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 opacity-90">
                      <Droplets className="h-3.5 w-3.5" />
                      <span>{weather.humidity}%</span>
                    </span>
                    <span className="inline-flex items-center gap-1 opacity-90">
                      <Wind className="h-3.5 w-3.5" />
                      <span>{Math.round(weather.windKmh)} km/h</span>
                    </span>
                  </div>
                </div>

                {weatherChart && (
                  <div className="pixel-frame border-[#0D0B18] bg-white p-3">
                    <p className="mb-2 text-[11px] font-bold text-[#111318]/80">
                      {isRtl ? 'نمودار دمای ۲۴ ساعت آینده' : 'Next 24-Hour Temperature Curve'}
                    </p>
                    <div dir="ltr">
                      <svg viewBox={`0 0 ${weatherChart.W} ${weatherChart.H}`} className="h-auto w-full">
                        <defs>
                          <linearGradient id="tempFill" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#0F766E" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#0F766E" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        {[0, 0.5, 1].map((t, idx) => {
                          const y = weatherChart.padT + weatherChart.innerH * (1 - t);
                          const val = Math.round(weatherChart.minT + (weatherChart.maxT - weatherChart.minT) * t);
                          return (
                            <g key={idx}>
                              <line
                                x1={weatherChart.padL}
                                x2={weatherChart.W - 14}
                                y1={y}
                                y2={y}
                                stroke="#E5E7EB"
                                strokeDasharray="3 3"
                              />
                              <text
                                x={weatherChart.padL - 6}
                                y={y + 3}
                                textAnchor="end"
                                fontSize="9"
                                fill="#64748B"
                                fontFamily="IBM Plex Mono, monospace"
                              >
                                {val}°
                              </text>
                            </g>
                          );
                        })}
                        <path d={weatherChart.areaD} fill="url(#tempFill)" />
                        <path
                          d={weatherChart.lineD}
                          fill="none"
                          stroke="#0F766E"
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                        />
                        {weatherChart.pts
                          .filter((_, idx) => idx % 4 === 0 || idx === weatherChart.pts.length - 1)
                          .map((p) => (
                            <g key={p.label}>
                              <circle cx={p.x} cy={p.y} r="2.8" fill="#E8795A" stroke="#FFFFFF" strokeWidth="1" />
                              <text
                                x={p.x}
                                y={weatherChart.H - 6}
                                textAnchor="middle"
                                fontSize="8.5"
                                fill="#475569"
                                fontFamily="IBM Plex Mono, monospace"
                              >
                                {p.label}
                              </text>
                            </g>
                          ))}
                      </svg>
                    </div>
                  </div>
                )}

                <p className="text-[10.5px] text-[#111318]/55">
                  {isRtl
                    ? 'منبع زنده: api.open-meteo.com (مختصات مشهد: 36.2972, 59.6067)'
                    : 'Live source: api.open-meteo.com (Mashhad: 36.2972, 59.6067)'}
                </p>
              </>
            ) : null}
          </div>
        )}

        {/* 4. MASHHAD AIR QUALITY TAB */}
        {tab === 'air' && (
          <div className="space-y-3">
            {airLoading ? (
              <div className="pixel-frame flex h-56 flex-col items-center justify-center gap-2 border-[#0D0B18] bg-white text-xs text-[#111318]/65">
                <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" />
                <span>{isRtl ? 'در حال دریافت کیفیت هوای مشهد...' : 'Loading Mashhad air quality...'}</span>
              </div>
            ) : airError ? (
              <div className="pixel-frame flex h-48 flex-col items-center justify-center gap-3 border-[#0D0B18] bg-white p-4 text-center text-xs text-[#B91C1C]">
                <p>{airError}</p>
                <button
                  type="button"
                  onClick={() => loadAir(true)}
                  className="pixel-btn cursor-pointer border-[#0D0B18] bg-[#FDE68A] px-3 py-1 font-bold text-[#141122]"
                >
                  {isRtl ? 'تلاش مجدد' : 'Retry'}
                </button>
              </div>
            ) : air ? (
              <>
                {(() => {
                  const status = describeAqi(air.usAqi, locale);
                  const pct = Math.min(100, Math.max(4, (air.usAqi / 200) * 100));
                  return (
                    <>
                      <div className="pixel-frame border-[#0D0B18] bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-mono text-[10px] uppercase opacity-60">
                              {isRtl ? 'شاخص کیفیت هوای مشهد (US AQI)' : 'Mashhad Air Quality (US AQI)'}
                            </p>
                            <div className="mt-1 flex items-baseline gap-2.5">
                              <span className="font-led text-6xl leading-none font-bold tabular-nums" style={{ color: status.color }}>
                                {air.usAqi}
                              </span>
                              <span
                                className="rounded-[3px] border border-[#0D0B18] px-2 py-0.5 text-xs font-bold text-white"
                                style={{ backgroundColor: status.color }}
                              >
                                {status.label}
                              </span>
                            </div>
                          </div>
                          <div className="text-end font-mono text-[11px] opacity-75">
                            <div>EU AQI: <strong>{air.europeanAqi}</strong></div>
                          </div>
                        </div>

                        <div className="mt-3 h-3 w-full overflow-hidden rounded-[2px] border-2 border-[#0D0B18] bg-[#E5E7EB]">
                          <div
                            className="h-full transition-all duration-500"
                            style={{ width: `${pct}%`, backgroundColor: status.color }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: 'PM2.5', val: `${air.pm25.toFixed(1)} µg/m³`, color: '#0F766E' },
                          { label: 'PM10', val: `${air.pm10.toFixed(1)} µg/m³`, color: '#2563EB' },
                          { label: isRtl ? 'ازن (O₃)' : 'Ozone (O₃)', val: `${air.ozone.toFixed(0)} µg/m³`, color: '#D97706' },
                        ].map((m) => (
                          <div key={m.label} className="pixel-frame border-[#0D0B18] bg-white px-3 py-2.5">
                            <p className="font-mono text-[10px] font-bold opacity-60">{m.label}</p>
                            <p dir="ltr" className="mt-1 font-mono text-sm font-bold" style={{ color: m.color }}>
                              {m.val}
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
                <p className="text-[10.5px] text-[#111318]/55">
                  {isRtl
                    ? 'منبع زنده: air-quality-api.open-meteo.com (مشهد)'
                    : 'Live source: air-quality-api.open-meteo.com (Mashhad)'}
                </p>
              </>
            ) : null}
          </div>
        )}

        {/* 5. WORLD BANK COUNTRIES & CURRENCY TAB */}
        {tab === 'countries' && (
          <div className="space-y-3">
            {countriesLoading ? (
              <div className="pixel-frame flex h-56 flex-col items-center justify-center gap-2 border-[#0D0B18] bg-white text-xs text-[#111318]/65">
                <Loader2 className="h-5 w-5 animate-spin text-[#0F766E]" />
                <span>{isRtl ? 'در حال دریافت آمار جمعیت و ارز کشورها...' : 'Loading live population & currency metrics...'}</span>
              </div>
            ) : countriesError ? (
              <div className="pixel-frame flex h-48 flex-col items-center justify-center gap-3 border-[#0D0B18] bg-white p-4 text-center text-xs text-[#B91C1C]">
                <p>{countriesError}</p>
                <button
                  type="button"
                  onClick={() => loadCountries(true)}
                  className="pixel-btn cursor-pointer border-[#0D0B18] bg-[#FDE68A] px-3 py-1 font-bold text-[#141122]"
                >
                  {isRtl ? 'تلاش مجدد' : 'Retry'}
                </button>
              </div>
            ) : countries && countriesResult ? (
              <>
                {countriesResult.isOfflineFallback && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border-2 border-[#D97706] bg-[#FEF3C7] px-3 py-2 text-[11px] font-semibold text-[#92400E]">
                    <span>
                      {isRtl
                        ? `حالت آفلاین · نمایش آخرین داده ذخیره‌شده (${new Date(countriesResult.fetchedAt).toLocaleDateString('fa-IR')})`
                        : `Offline fallback · showing cached snapshot (${new Date(countriesResult.fetchedAt).toLocaleDateString('en-US')})`}
                    </span>
                    <button
                      type="button"
                      onClick={() => loadCountries(true)}
                      className="cursor-pointer rounded-[2px] border border-[#92400E] bg-white px-2 py-0.5 text-[10px] font-bold hover:bg-[#FDE68A]"
                    >
                      {isRtl ? 'تلاش مجدد' : 'Retry'}
                    </button>
                  </div>
                )}

                <div className="pixel-frame overflow-hidden border-[#0D0B18] bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0D0B18] bg-[#EFECE2] px-3 py-1.5 text-[11px] font-bold">
                    <span>
                      {isRtl
                        ? 'جمعیت، تراکم و واحد پول کشورها'
                        : 'Population, Density & Currency'}
                    </span>
                    <span dir="ltr" className="font-mono text-[10px] opacity-65">
                      api.worldbank.org{countriesResult.fxLive ? ' · open.er-api.com' : ''}
                    </span>
                  </div>
                  <div className="divide-y divide-[#111318]/10">
                    {countries.map((c) => {
                      const barPct = Math.max(4, (c.density / maxDensity) * 100);
                      const fa = COUNTRY_FA_LABELS[c.cca3];
                      const displayName = isRtl && fa ? fa.name : c.name;
                      const displayCapital = isRtl && fa ? fa.capital : c.capital;
                      const currencyName = isRtl ? c.currencyNameFa : c.currencyNameEn;
                      const formattedRate =
                        c.ratePerUsd !== null
                          ? c.ratePerUsd === 1
                            ? '1.00 / USD'
                            : c.ratePerUsd >= 1000
                              ? `${Math.round(c.ratePerUsd).toLocaleString('en-US')} / USD`
                              : `${c.ratePerUsd.toFixed(2)} / USD`
                          : null;
                      return (
                        <div key={c.cca3} className="space-y-1.5 px-3 py-2.5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="flex items-center gap-2 font-bold">
                              {c.flag && (
                                <img
                                  src={c.flag}
                                  alt={displayName}
                                  loading="lazy"
                                  className="h-3.5 w-5 rounded-[1px] border border-[#0D0B18]/30 object-cover"
                                />
                              )}
                              <span>{displayName}</span>
                              <span className="font-mono text-[10px] font-normal opacity-55">
                                {displayCapital}
                              </span>
                            </span>
                            <span dir="ltr" className="font-mono text-[10.5px] font-bold text-[#0F766E]">
                              {(c.population / 1e6).toFixed(1)}M
                              {c.populationYear ? ` (${c.populationYear})` : ''}
                              {' · '}
                              {Math.round(c.density)}/km²
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#111318]/72">
                            <span>
                              {isRtl ? 'واحد پول: ' : 'Currency: '}
                              <strong className="font-mono text-[#111318]">
                                {c.currencyCode}
                              </strong>
                              {` · ${currencyName}`}
                              {c.currencySymbol ? ` (${c.currencySymbol})` : ''}
                            </span>
                            {formattedRate && (
                              <span
                                dir="ltr"
                                className="rounded-[2px] border border-[#0F766E]/30 bg-[#0F766E]/8 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#0F766E]"
                              >
                                {formattedRate}
                              </span>
                            )}
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-[2px] border border-[#0D0B18]/25 bg-[#F1F5F9]">
                            <div className="h-full bg-[#0F766E]" style={{ width: `${barPct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <p className="text-[10.5px] text-[#111318]/55">
                  {isRtl
                    ? 'منابع زنده: API رسمی بانک جهانی (جمعیت و مساحت)، نرخ ارز open.er-api.com و پرچم‌های flagcdn.com — در صورت آفلاین بودن، آخرین داده کش‌شده با برچسب واضح نمایش داده می‌شود.'
                    : 'Live sources: World Bank Indicators API (population & area), open.er-api.com (USD FX rates), and flagcdn.com — falls back to the latest verified cached snapshot when offline.'}
                </p>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
