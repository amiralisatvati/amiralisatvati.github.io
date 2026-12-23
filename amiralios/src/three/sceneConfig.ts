export interface Station {
  id: string;
  index: string;
  title: string;
  tag: string;
  accent: string;
  stack: string[];
  githubUrl?: string;
  /** World position of the sculpture group (ground at y = 0) */
  position: [number, number, number];
  /** Angle facing inward toward origin (radians) */
  rotationY: number;
  /** Ideal camera position when focused */
  camPos: [number, number, number];
  /** Ideal OrbitControls target when focused */
  lookAt: [number, number, number];
}

export const HERO_CAMERA = {
  camPos: [0, 4.0, 12.8] as [number, number, number],
  lookAt: [0, 1.75, -1.2] as [number, number, number],
};

function makeStation(
  id: string,
  index: string,
  title: string,
  tag: string,
  accent: string,
  angleDeg: number,
  radius: number,
  stack: string[],
  githubUrl?: string
): Station {
  // Amphitheater arc behind the central astrolabe (left-to-right: -68° to +68°)
  const rad = (angleDeg * Math.PI) / 180;
  const x = Math.sin(rad) * radius;
  const z = -Math.cos(rad) * radius;

  // Position focus camera on the viewer side (toward origin) looking cleanly at the sculpture
  const inwardX = -Math.sin(rad);
  const inwardZ = Math.cos(rad);
  const camDist = 4.6;
  const cx = x + inwardX * camDist;
  const cz = z + inwardZ * camDist;

  return {
    id,
    index,
    title,
    tag,
    accent,
    stack,
    githubUrl,
    position: [x, 0, z],
    rotationY: -rad,
    camPos: [cx, 2.35, cz],
    lookAt: [x, 1.45, z],
  };
}

export const STATIONS: Station[] = [
  makeStation(
    'rview',
    '01',
    'RView',
    'R Package',
    '#0F766E',
    -74,
    8.2,
    ['R', 'HTML', 'CSS'],
    'https://github.com/amiralisatvati/RView'
  ),
  makeStation(
    'filimo',
    '02',
    'Filimo',
    'Power BI',
    '#F59E0B',
    -48,
    7.9,
    ['Power BI', 'DAX']
  ),
  makeStation(
    'hr',
    '03',
    'HR Analytics',
    'Data Analysis',
    '#E8795A',
    -24,
    8.4,
    ['Power BI', 'KPIs']
  ),
  makeStation(
    'research',
    '04',
    'Biofilm',
    'Research',
    '#0F766E',
    24,
    8.4,
    ['R', 'SPSS']
  ),
  makeStation(
    'ml',
    '05',
    'ML Practice',
    'Machine Learning',
    '#F59E0B',
    48,
    7.9,
    ['Python', 'Modeling']
  ),
  makeStation(
    'noqte',
    '06',
    'Noqte Maks',
    'Creative Web',
    '#E8795A',
    74,
    8.2,
    ['Web', 'Persian'],
    'https://github.com/amiralisatvati/noqte-maks'
  ),
];

export const SOCIAL_LINKS = {
  github: 'https://github.com/amiralisatvati',
  linkedin: 'https://linkedin.com/in/amirali-satvati/',
  portfolio: 'https://amiralisatvati.github.io/',
};
