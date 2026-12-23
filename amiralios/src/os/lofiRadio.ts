/**
 * Verified live free Lofi / Chill internet radio streams + web links,
 * with automatic fallback to AMIRALI.OS built-in Web Audio synth lo-fi.
 */

export interface LofiStation {
  id: string;
  name: string;
  nameFa: string;
  genre: string;
  url: string | null; // null = local offline Web Audio synth
  siteUrl?: string;
}

export const LOFI_STATIONS: LofiStation[] = [
  {
    id: 'flux-chillhop',
    name: 'FluxFM Chillhop',
    nameFa: 'رادیو لوفی FluxFM',
    genre: 'Lofi / Chillhop',
    url: 'https://streams.fluxfm.de/Chillhop/mp3-128/streams.fluxfm.de/',
    siteUrl: 'https://www.fluxfm.de/',
  },
  {
    id: 'soma-groove',
    name: 'SomaFM Groove Salad',
    nameFa: 'گرُو سالاد SomaFM',
    genre: 'Downtempo / Beats',
    url: 'https://ice1.somafm.com/groovesalad-128-mp3',
    siteUrl: 'https://somafm.com/groovesalad/',
  },
  {
    id: 'soma-lush',
    name: 'SomaFM Lush',
    nameFa: 'لاو-فای ملایم Lush',
    genre: 'Mellow Chillout',
    url: 'https://ice1.somafm.com/lush-128-mp3',
    siteUrl: 'https://somafm.com/lush/',
  },
  {
    id: 'soma-drone',
    name: 'SomaFM Drone Zone',
    nameFa: 'امبینت تمرکز عمیق',
    genre: 'Space Ambient',
    url: 'https://ice1.somafm.com/dronezone-128-mp3',
    siteUrl: 'https://somafm.com/dronezone/',
  },
  {
    id: 'local-synth',
    name: 'Local Pixel Synth',
    nameFa: 'سینث لو-فای آفلاین',
    genre: 'Offline Web Audio',
    url: null,
  },
];

export const EXTERNAL_LOFI_SITES = [
  { name: 'lofi.cafe', url: 'https://lofi.cafe/' },
  { name: 'Chillhop Live', url: 'https://chillhop.com/livestream' },
  { name: 'Lofi Girl', url: 'https://www.youtube.com/@LofiGirl/live' },
];
