export type Locale = 'en' | 'fa';

export type ProjectCategory =
  | 'All'
  | 'Data Analysis'
  | 'Statistical Computing'
  | 'Business Intelligence'
  | 'Machine Learning'
  | 'Research'
  | 'Creative Development';

export type CertificateCategory =
  | 'All'
  | 'Statistics'
  | 'Data Analysis'
  | 'Programming'
  | 'Machine Learning'
  | 'Artificial Intelligence'
  | 'Business Intelligence';

export interface ProjectItem {
  id: string;
  index: string;
  category: Exclude<ProjectCategory, 'All'>;
  categoryFa: string;
  title: string;
  titleFa: string;
  summary: string;
  summaryFa: string;
  image: string;
  imageAlt: string;
  visualType: 'image' | 'svg-ml';
  accent: string;
  technologies: string[];
  technologiesFa: string[];
  githubUrl: string;
  liveUrl: string;
  problem: string;
  problemFa: string;
  methodology: string;
  methodologyFa: string;
  caseStudy: string[];
  caseStudyFa: string[];
  motif: 'distribution' | 'bars' | 'scatter' | 'curve' | 'cluster' | 'pause';
}

export interface CertificateItem {
  id: string;
  title: string;
  titleFa?: string;
  issuer: string;
  issuerFa?: string;
  date: string;
  category: Exclude<CertificateCategory, 'All'>;
  fileUrl: string;
  fileType: 'image' | 'pdf';
  credentialUrl?: string;
  isLocalPreview?: boolean;
}

export interface StoryMilestone {
  index: string;
  kicker: { en: string; fa: string };
  title: { en: string; fa: string };
  body: { en: string; fa: string };
  accent: string;
}

export interface SkillNode {
  id: string;
  label: { en: string; fa: string };
  kind: { en: string; fa: string };
  description: { en: string; fa: string };
  x: number;
  y: number;
  color: string;
  connections: string[];
  symbol: string;
}

export interface ApproachStep {
  index: string;
  title: { en: string; fa: string };
  subtitle: { en: string; fa: string };
  description: { en: string; fa: string };
  accent: string;
}
