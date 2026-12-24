import studyNight from './images/amirali_study_64bit_1798053722634.jpg';
import wallpaperDaylight from './images/desktop_wallpaper_daylight_1798050946205.jpg';
import wallpaperStudio from './images/desktop_wallpaper_studio_1798050929551.jpg';
import heroDataArt from './images/hero_data_art_1798048562145.jpg';
import projectBiofilm from './images/project_biofilm_research_1798048565039.jpg';
import projectFilimo from './images/project_filimo_1798048563233.jpg';
import projectHr from './images/project_hr_analytics_1798048562848.jpg';
import projectNoqte from './images/project_noqte_maks_1798048564273.jpg';
import projectRview from './images/project_rview_1798048562689.jpg';
import studyFrame02 from './images/study_frame_02_1798127075208.jpg';
import studyFrame03 from './images/study_frame_03_1798127075816.jpg';
import studyFrame04 from './images/study_frame_04_1798127076871.jpg';
import studyFrame05 from './images/study_frame_05.jpg';

/**
 * Static ES imports ensure Vite bundles and hashes every image into dist/assets/
 * so zero images return 404 after `npm run build` / publishing.
 */
export const BUNDLED_IMAGES = {
  studyNight,
  studyFrame02,
  studyFrame03,
  studyFrame04,
  studyFrame05,
  wallpaperDaylight,
  wallpaperStudio,
  heroDataArt,
  projectBiofilm,
  projectFilimo,
  projectHr,
  projectNoqte,
  projectRview,
} as const;
