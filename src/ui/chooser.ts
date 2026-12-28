import { COURSE_IDS, type CourseId } from '../core/course';
import type { AudioControl } from '../core/events';
import type { VehicleModelId } from '../core/vehicle';
import '../styles/course.css';
import { COURSE_CARDS } from './courses';
import { lang, t } from './i18n';
import { soundButton } from './sound';
import { stillUrl } from './stills';

/** 코스 선택 화면을 보여 주고 고른 코스를 돌려준다. 화면은 createUi가 차량 선택으로 바꿀 때까지 남는다. */
export function chooseCourse(root: HTMLElement, audio: AudioControl): Promise<CourseId> {
  const route = root.querySelector<HTMLElement>('.loading-route')!;
  const screen = document.createElement('main');
  screen.className = 'chooser';
  screen.dataset.screen = 'course';
  screen.innerHTML = `
    <header>
      <h1>OPUS RACE</h1>
      <p class="steps"><b aria-current="step">${t('1 코스', '1 コース', '1 Course')}</b><span>${t('2 차량', '2 車種', '2 Car')}</span></p>
      <div class="langs" role="group" aria-label="${t('언어', '言語', 'Language')}">
        ${Object.entries({ ko: '한국어', ja: '日本語', en: 'English' })
          .map(([id, name]) => `<button type="button" lang="${id}" aria-pressed="${id === lang}">${name}</button>`)
          .join('')}
      </div>
    </header>
    <h2>${t('코스를 고르세요', 'コースを選んでください', 'Choose a course')}</h2>
    <div class="cards">
      ${COURSE_IDS.map((id) => {
        const { shot, km, intro } = COURSE_CARDS[id];
        return `<button type="button" class="card" data-id="${id}"><img src="${shot}" alt="">
          <span><b>${route.dataset[id]}</b><em>${km}km</em><small>${intro}</small></span></button>`;
      }).join('')}
    </div>`;
  const sound = soundButton(audio);
  screen.querySelector('header')!.append(sound.element);
  root.append(screen);
  // 화면 글자는 만들 때 한 번만 쓰므로 언어를 바꾸면 다시 불러온다.
  screen.querySelector('.langs')!.addEventListener('click', (event) => {
    const picked = (event.target as Element).closest('button')?.lang;
    if (!picked || picked === lang) return;
    try {
      localStorage.setItem('opus-race:lang', picked);
    } catch {
      // 저장소를 못 쓰면 주소의 lang만 남는다.
    }
    const query = new URLSearchParams(location.search);
    query.set('lang', picked);
    location.search = `?${query}`;
  });
  // 대기 화면은 이 화면 뒤에서 걷어 둔다. 고른 뒤 차량 선택 위에 비치지 않게 한다.
  root.querySelector('[data-screen="loading"]')!.classList.add('done');
  const cards = [...screen.querySelectorAll<HTMLButtonElement>('.card')];
  cards[0].focus({ preventScroll: true });

  return new Promise((resolve) => {
    const listening = new AbortController();
    addEventListener(
      'keydown',
      (event) => {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.code === 'KeyM' && !event.repeat) {
          audio.setMuted(!audio.muted);
          sound.update();
        }
        const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.code];
        if (step === undefined) return;
        event.preventDefault();
        const at = cards.indexOf(document.activeElement as HTMLButtonElement);
        cards[at < 0 ? 0 : Math.min(cards.length - 1, Math.max(0, at + step))].focus();
      },
      { signal: listening.signal },
    );
    for (const card of cards) {
      card.addEventListener(
        'click',
        () => {
          listening.abort();
          const id = card.dataset.id as CourseId;
          document.documentElement.dataset.course = id;
          document.documentElement.dataset.entry = 'car';
          route.textContent = route.dataset[id]!;
          card.setAttribute('aria-busy', 'true');
          // 차량 선택의 배경을 미리 받는다. 차종은 주소에 있으면 그 값이고 없으면 core의 기본값이다.
          new Image().src = stillUrl(id, (new URLSearchParams(location.search).get('vehicle') ?? 'ioniq5n') as VehicleModelId);
          resolve(id);
        },
        { signal: listening.signal },
      );
    }
  });
}
