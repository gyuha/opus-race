import type { CourseId } from '../core/course';
import shibuyaShot from './assets/loading.webp';
import gwanghwamunShot from './assets/card-gwanghwamun.webp';
import { t } from './i18n';

/**
 * 코스 선택 카드. 고르기 전에는 코스 자료를 받지 않으므로 길이를 적어 둔다(courses.test.ts가 course.json과 맞춰 본다).
 * 코스 이름은 index.html에 있다.
 */
export const COURSE_CARDS: Record<CourseId, { shot: string; km: string; intro: string }> = {
  shibuya: { shot: shibuyaShot, km: '3.17', intro: t('스크램블 교차로에서 오모테산도를 도는 네온 밤거리', 'スクランブル交差点から表参道を回るネオンの夜の街', 'Neon night streets from the Scramble Crossing around Omotesando') },
  gwanghwamun: { shot: gwanghwamunShot, km: '3.26', intro: t('광화문에서 율곡로·을지로·소공로를 도는 큰길', '光化門から栗谷路・乙支路・小公路を回る大通り', 'Wide avenues from Gwanghwamun via Yulgok-ro, Eulji-ro and Sogong-ro') },
};
