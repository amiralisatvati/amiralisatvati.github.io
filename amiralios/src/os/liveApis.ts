export interface GitHubRepoStats {
  name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  updated_at: string;
}

export interface GitHubSummary {
  publicRepos: number;
  followers: number;
  totalStars: number;
  totalForks: number;
  repos: GitHubRepoStats[];
  repoMap: Record<string, GitHubRepoStats>;
  fetchedAt: number;
}

export interface WeatherSummary {
  tempC: number;
  apparentC: number;
  humidity: number;
  windKmh: number;
  code: number;
  isDay: boolean;
  hourly: Array<{ label: string; tempC: number }>;
  fetchedAt: number;
}

export interface WorldBankPoint {
  year: number;
  value: number;
}

interface CacheEnvelope<T> {
  at: number;
  data: T;
}

const GITHUB_CACHE_KEY = 'amirali_gh_cache_v1';
const WEATHER_CACHE_KEY = 'amirali_weather_cache_v1';
const WB_CACHE_PREFIX = 'amirali_wb_cache_v1_';

function readCacheEnvelope<T>(key: string): CacheEnvelope<T> | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    if (!parsed || typeof parsed.at !== 'number' || !('data' in parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function readCache<T>(key: string, maxAgeMs: number): T | null {
  const env = readCacheEnvelope<T>(key);
  if (!env) return null;
  if (Date.now() - env.at > maxAgeMs) return null;
  return env.data;
}

function writeCache<T>(key: string, data: T): void {
  try {
    const payload: CacheEnvelope<T> = { at: Date.now(), data };
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchGitHubData(force = false): Promise<GitHubSummary> {
  if (!force) {
    const cached = readCache<GitHubSummary>(GITHUB_CACHE_KEY, 15 * 60 * 1000);
    if (cached) return cached;
  }
  const [userRes, reposRes] = await Promise.all([
    fetch('https://api.github.com/users/amiralisatvati'),
    fetch('https://api.github.com/users/amiralisatvati/repos?per_page=100&sort=updated'),
  ]);
  if (!userRes.ok || !reposRes.ok) {
    throw new Error(`GitHub API HTTP ${userRes.status}/${reposRes.status}`);
  }
  const user = (await userRes.json()) as { public_repos?: number; followers?: number };
  const rawRepos = (await reposRes.json()) as GitHubRepoStats[];
  const repos = Array.isArray(rawRepos)
    ? rawRepos.map((r) => ({
        name: r.name,
        html_url: r.html_url,
        description: r.description,
        stargazers_count: Number(r.stargazers_count || 0),
        forks_count: Number(r.forks_count || 0),
        language: r.language,
        updated_at: r.updated_at,
      }))
    : [];
  const repoMap: Record<string, GitHubRepoStats> = {};
  let totalStars = 0;
  let totalForks = 0;
  for (const r of repos) {
    repoMap[r.name.toLowerCase()] = r;
    totalStars += r.stargazers_count;
    totalForks += r.forks_count;
  }
  const summary: GitHubSummary = {
    publicRepos: Number(user.public_repos ?? repos.length),
    followers: Number(user.followers ?? 0),
    totalStars,
    totalForks,
    repos,
    repoMap,
    fetchedAt: Date.now(),
  };
  writeCache(GITHUB_CACHE_KEY, summary);
  return summary;
}

export function extractGitHubRepoName(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/github\.com\/amiralisatvati\/([^/?#]+)/i);
  return match ? match[1].toLowerCase() : null;
}

export async function fetchMashhadWeather(force = false): Promise<WeatherSummary> {
  if (!force) {
    const cached = readCache<WeatherSummary>(WEATHER_CACHE_KEY, 10 * 60 * 1000);
    if (cached) return cached;
  }
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=36.2972&longitude=59.6067&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&hourly=temperature_2m&timezone=Asia%2FTehran&forecast_days=2';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const json = (await res.json()) as {
    current: {
      time: string;
      temperature_2m: number;
      apparent_temperature: number;
      relative_humidity_2m: number;
      weather_code: number;
      wind_speed_10m: number;
      is_day: number;
    };
    hourly: { time: string[]; temperature_2m: number[] };
  };
  const currHourKey = json.current.time.slice(0, 13);
  const startIdx = Math.max(
    0,
    json.hourly.time.findIndex((t) => t.slice(0, 13) >= currHourKey)
  );
  const hourly = json.hourly.time.slice(startIdx, startIdx + 24).map((t, i) => ({
    label: t.slice(11, 16),
    tempC: Number(json.hourly.temperature_2m[startIdx + i] ?? 0),
  }));
  const summary: WeatherSummary = {
    tempC: Number(json.current.temperature_2m),
    apparentC: Number(json.current.apparent_temperature),
    humidity: Number(json.current.relative_humidity_2m),
    windKmh: Number(json.current.wind_speed_10m),
    code: Number(json.current.weather_code),
    isDay: json.current.is_day === 1,
    hourly,
    fetchedAt: Date.now(),
  };
  writeCache(WEATHER_CACHE_KEY, summary);
  return summary;
}

export function describeWeatherCode(code: number, locale: 'en' | 'fa'): string {
  const isFa = locale === 'fa';
  if (code === 0) return isFa ? 'صاف' : 'Clear';
  if (code <= 3) return isFa ? 'کمی تا نیمه‌ابری' : 'Partly Cloudy';
  if (code <= 48) return isFa ? 'مه‌آلود' : 'Foggy';
  if (code <= 67) return isFa ? 'بارانی' : 'Rainy';
  if (code <= 77) return isFa ? 'برفی' : 'Snowy';
  if (code <= 82) return isFa ? 'رگباری' : 'Showers';
  if (code <= 86) return isFa ? 'رگبار برف' : 'Snow Showers';
  return isFa ? 'رعد و برق' : 'Stormy';
}

export async function fetchWorldBankSeries(
  indicator: string,
  countries: string[]
): Promise<Record<string, WorldBankPoint[]>> {
  const sorted = [...countries].sort();
  const key = `${WB_CACHE_PREFIX}${indicator}_${sorted.join('-')}`;
  const cached = readCache<Record<string, WorldBankPoint[]>>(key, 24 * 60 * 60 * 1000);
  if (cached) return cached;

  const isoStr = sorted.join(';');
  const url = `https://api.worldbank.org/v2/country/${isoStr}/indicator/${indicator}?format=json&per_page=400&date=1995:2024`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`World Bank HTTP ${res.status}`);
  const payload = (await res.json()) as [
    unknown,
    Array<{ countryiso3code: string; date: string; value: number | null }> | null,
  ];
  const rows = Array.isArray(payload?.[1]) ? payload[1] : [];
  const grouped: Record<string, WorldBankPoint[]> = {};
  for (const c of sorted) grouped[c] = [];
  for (const row of rows) {
    if (row.value === null || !Number.isFinite(Number(row.value))) continue;
    const code = row.countryiso3code;
    if (!grouped[code]) continue;
    grouped[code].push({ year: Number(row.date), value: Number(row.value) });
  }
  for (const c of sorted) {
    grouped[c].sort((a, b) => a.year - b.year);
  }
  writeCache(key, grouped);
  return grouped;
}

export interface AirQualitySummary {
  europeanAqi: number;
  usAqi: number;
  pm25: number;
  pm10: number;
  ozone: number;
  fetchedAt: number;
}

export interface CountrySnapshot {
  cca3: string;
  name: string;
  capital: string;
  region: string;
  population: number;
  populationYear: string | null;
  area: number;
  density: number;
  flag: string;
  currencyCode: string;
  currencySymbol: string;
  currencyNameEn: string;
  currencyNameFa: string;
  ratePerUsd: number | null;
}

export interface CountriesResult {
  items: CountrySnapshot[];
  fetchedAt: number;
  isOfflineFallback: boolean;
  fxLive: boolean;
}

const AIR_CACHE_KEY = 'amirali_air_cache_v1';
const COUNTRIES_CACHE_KEY = 'amirali_countries_cache_v3';

export function describeAqi(aqi: number, locale: 'en' | 'fa'): { label: string; color: string } {
  const isFa = locale === 'fa';
  if (aqi <= 50) return { label: isFa ? 'پاک و سالم' : 'Good', color: '#10B981' };
  if (aqi <= 100) return { label: isFa ? 'قابل قبول' : 'Moderate', color: '#F59E0B' };
  if (aqi <= 150) return { label: isFa ? 'ناسالم برای حساس‌ها' : 'Sensitive', color: '#F97316' };
  return { label: isFa ? 'ناسالم' : 'Unhealthy', color: '#EF4444' };
}

export async function fetchMashhadAirQuality(force = false): Promise<AirQualitySummary> {
  if (!force) {
    const cached = readCache<AirQualitySummary>(AIR_CACHE_KEY, 15 * 60 * 1000);
    if (cached) return cached;
  }
  const url =
    'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=36.2972&longitude=59.6067&current=european_aqi,us_aqi,pm2_5,pm10,ozone&timezone=Asia%2FTehran';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Air Quality HTTP ${res.status}`);
  const json = (await res.json()) as {
    current: {
      european_aqi: number;
      us_aqi: number;
      pm2_5: number;
      pm10: number;
      ozone: number;
    };
  };
  const summary: AirQualitySummary = {
    europeanAqi: Number(json.current.european_aqi ?? 0),
    usAqi: Number(json.current.us_aqi ?? 0),
    pm25: Number(json.current.pm2_5 ?? 0),
    pm10: Number(json.current.pm10 ?? 0),
    ozone: Number(json.current.ozone ?? 0),
    fetchedAt: Date.now(),
  };
  writeCache(AIR_CACHE_KEY, summary);
  return summary;
}

const COUNTRY_CURRENCY_META: Record<
  string,
  { code: string; symbol: string; nameEn: string; nameFa: string }
> = {
  IRN: { code: 'IRR', symbol: '﷼', nameEn: 'Iranian Rial', nameFa: 'ریال ایران' },
  TUR: { code: 'TRY', symbol: '₺', nameEn: 'Turkish Lira', nameFa: 'لیر ترکیه' },
  DEU: { code: 'EUR', symbol: '€', nameEn: 'Euro', nameFa: 'یورو' },
  JPN: { code: 'JPY', symbol: '¥', nameEn: 'Japanese Yen', nameFa: 'ین ژاپن' },
  USA: { code: 'USD', symbol: '$', nameEn: 'US Dollar', nameFa: 'دلار آمریکا' },
  CAN: { code: 'CAD', symbol: 'CA$', nameEn: 'Canadian Dollar', nameFa: 'دلار کانادا' },
};

const COUNTRY_NAME_FIX: Record<string, string> = {
  IRN: 'Iran',
  TUR: 'Türkiye',
  DEU: 'Germany',
  JPN: 'Japan',
  USA: 'United States',
  CAN: 'Canada',
};

function parsePositiveNumber(val: unknown): number | null {
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export async function fetchCountriesSnapshot(force = false): Promise<CountriesResult> {
  const freshEnv = readCacheEnvelope<CountriesResult>(COUNTRIES_CACHE_KEY);
  const maxAgeMs = 12 * 60 * 60 * 1000;
  if (!force && freshEnv && Date.now() - freshEnv.at <= maxAgeMs && Array.isArray(freshEnv.data?.items) && freshEnv.data.items.length > 0) {
    return { ...freshEnv.data, isOfflineFallback: false };
  }

  try {
    const codes = 'IRN;TUR;DEU;JPN;USA;CAN';
    const [metaRes, popRes, areaRes, fxSettled] = await Promise.all([
      fetch(`https://api.worldbank.org/v2/country/${codes}?format=json&per_page=20`),
      fetch(`https://api.worldbank.org/v2/country/${codes}/indicator/SP.POP.TOTL?format=json&mrv=1&per_page=20`),
      fetch(`https://api.worldbank.org/v2/country/${codes}/indicator/AG.SRF.TOTL.K2?format=json&mrv=1&per_page=20`),
      fetch('https://open.er-api.com/v6/latest/USD').catch(() => null),
    ]);

    if (!metaRes.ok || !popRes.ok || !areaRes.ok) {
      throw new Error(`World Bank Countries HTTP ${metaRes.status}/${popRes.status}/${areaRes.status}`);
    }

    type WbMetaPayload = [
      unknown,
      Array<{
        id?: string;
        iso2Code?: string;
        name?: string;
        capitalCity?: string;
        region?: { value?: string };
      }> | null,
    ];
    type WbIndPayload = [
      unknown,
      Array<{ countryiso3code?: string; value?: number | null; date?: string }> | null,
    ];

    const [metaJson, popJson, areaJson] = (await Promise.all([
      metaRes.json(),
      popRes.json(),
      areaRes.json(),
    ])) as [WbMetaPayload, WbIndPayload, WbIndPayload];

    // Parse live USD exchange rates optionally — never fail whole countries view if FX is down
    let fxRates: Record<string, number> = {};
    let fxLive = false;
    if (fxSettled && fxSettled.ok) {
      try {
        const fxJson = (await fxSettled.json()) as { result?: string; rates?: Record<string, unknown> };
        if (fxJson?.result === 'success' && fxJson.rates && typeof fxJson.rates === 'object') {
          for (const [k, v] of Object.entries(fxJson.rates)) {
            const parsed = parsePositiveNumber(v);
            if (parsed !== null) fxRates[k.toUpperCase()] = parsed;
          }
          fxLive = Object.keys(fxRates).length > 0;
        }
      } catch {
        fxLive = false;
      }
    }

    const popMap: Record<string, { value: number; date: string | null }> = {};
    const popRows = Array.isArray(popJson?.[1]) ? popJson[1] : [];
    for (const row of popRows) {
      const iso3 = typeof row?.countryiso3code === 'string' ? row.countryiso3code.toUpperCase() : '';
      const val = parsePositiveNumber(row?.value);
      if (iso3 && val !== null) {
        popMap[iso3] = { value: val, date: typeof row?.date === 'string' ? row.date : null };
      }
    }

    const areaMap: Record<string, number> = {};
    const areaRows = Array.isArray(areaJson?.[1]) ? areaJson[1] : [];
    for (const row of areaRows) {
      const iso3 = typeof row?.countryiso3code === 'string' ? row.countryiso3code.toUpperCase() : '';
      const val = parsePositiveNumber(row?.value);
      if (iso3 && val !== null) {
        areaMap[iso3] = val;
      }
    }

    const metaRows = Array.isArray(metaJson?.[1]) ? metaJson[1] : [];
    const items: CountrySnapshot[] = metaRows
      .map((m): CountrySnapshot | null => {
        const code = typeof m?.id === 'string' ? m.id.toUpperCase() : '';
        if (!code) return null;
        const popEntry = popMap[code];
        const population = popEntry?.value ?? 0;
        if (population <= 0) return null;
        const area = Math.max(1, areaMap[code] ?? 1);
        const iso2 = typeof m?.iso2Code === 'string' ? m.iso2Code.trim().toLowerCase() : '';
        const curr = COUNTRY_CURRENCY_META[code] ?? {
          code: '—',
          symbol: '',
          nameEn: 'Unknown',
          nameFa: 'نامشخص',
        };
        const rawRate = curr.code !== '—' ? fxRates[curr.code] : undefined;
        return {
          cca3: code,
          name: COUNTRY_NAME_FIX[code] ?? (typeof m?.name === 'string' && m.name.trim() ? m.name.trim() : code),
          capital: typeof m?.capitalCity === 'string' && m.capitalCity.trim() ? m.capitalCity.trim() : '—',
          region: typeof m?.region?.value === 'string' && m.region.value.trim() ? m.region.value.trim() : '—',
          population,
          populationYear: popEntry?.date ?? null,
          area,
          density: population / area,
          flag: /^[a-z]{2}$/.test(iso2) ? `https://flagcdn.com/${iso2}.svg` : '',
          currencyCode: curr.code,
          currencySymbol: curr.symbol,
          currencyNameEn: curr.nameEn,
          currencyNameFa: curr.nameFa,
          ratePerUsd: rawRate !== undefined ? rawRate : null,
        };
      })
      .filter((x): x is CountrySnapshot => x !== null)
      .sort((a, b) => b.population - a.population);

    if (items.length === 0) {
      throw new Error('World Bank Countries returned empty series');
    }

    const result: CountriesResult = {
      items,
      fetchedAt: Date.now(),
      isOfflineFallback: false,
      fxLive,
    };
    writeCache(COUNTRIES_CACHE_KEY, result);
    return result;
  } catch (err) {
    // Graceful offline fallback: reuse last verified snapshot clearly marked as cached/offline
    if (freshEnv && Array.isArray(freshEnv.data?.items) && freshEnv.data.items.length > 0) {
      return {
        ...freshEnv.data,
        fetchedAt: freshEnv.at,
        isOfflineFallback: true,
      };
    }
    throw err;
  }
}
