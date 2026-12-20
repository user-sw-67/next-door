document.documentElement.classList.add('js');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const moneyFmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

const formatMoney = (n) => `${moneyFmt.format(Math.round(n))} ₽`;

const plural = (n, forms) => {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return forms[0];
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
  return forms[2];
};

const formatYears = (n) => `${n} ${plural(n, ['год', 'года', 'лет'])}`;

/* --- Лоадер, прогресс и прокрутка --- */
const loader = document.getElementById('loader');
const hideLoader = () => loader && loader.classList.add('is-hidden');
window.addEventListener('load', () => setTimeout(hideLoader, 380));
setTimeout(hideLoader, 1400);

const header = document.getElementById('header');
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
const toTop = document.getElementById('toTop');
const progressBar = document.getElementById('progressBar');

const lockBody = () => {
  const modalOpen = Boolean(document.querySelector('.modal.is-open'));
  const menuOpen = mobileMenu.classList.contains('is-open');
  document.body.classList.toggle('no-scroll', modalOpen || menuOpen);
};

const closeMobileMenu = () => {
  mobileMenu.classList.remove('is-open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  burger.classList.remove('is-active');
  burger.setAttribute('aria-expanded', 'false');
  lockBody();
};

const toggleMobileMenu = () => {
  const willOpen = !mobileMenu.classList.contains('is-open');
  mobileMenu.classList.toggle('is-open', willOpen);
  mobileMenu.setAttribute('aria-hidden', String(!willOpen));
  burger.classList.toggle('is-active', willOpen);
  burger.setAttribute('aria-expanded', String(willOpen));
  lockBody();
};

burger.addEventListener('click', toggleMobileMenu);
mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMobileMenu));

let scrollTick = false;

const onScroll = () => {
  const y = window.scrollY;
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;

  header.classList.toggle('is-scrolled', y > 20);
  toTop.classList.toggle('is-visible', y > 700);

  // полоска прогресса заполняется долей прокрученного документа
  const progress = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
  progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
  scrollTick = false;
};

window.addEventListener('scroll', () => {
  if (!scrollTick) {
    scrollTick = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();

toTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
});

/* --- Reveal-анимации и счётчики --- */
const revealEls = document.querySelectorAll('[data-reveal]');
revealEls.forEach((el) => {
  const delay = Number(el.dataset.delay || 0);
  if (delay) el.style.transitionDelay = `${delay * 85}ms`;
});

if ('IntersectionObserver' in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-revealed'));
}

const counters = document.querySelectorAll('[data-count]');

const animateCounter = (el) => {
  const target = Number(el.dataset.count || 0);
  if (reducedMotion) {
    el.textContent = moneyFmt.format(target);
    return;
  }
  const duration = 1500;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = moneyFmt.format(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

if ('IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach((el) => counterObserver.observe(el));
} else {
  counters.forEach(animateCounter);
}

/* --- Активный пункт меню --- */
const navLinks = [...document.querySelectorAll('.nav__link')];
const navSections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && navSections.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  navSections.forEach((section) => navObserver.observe(section));
}

/* --- Бегущая строка --- */
const tickerTrack = document.getElementById('tickerTrack');
if (tickerTrack) tickerTrack.innerHTML += tickerTrack.innerHTML;

/* --- Каталог --- */
const properties = [
  {
    id: 1,
    code: 'ND-01',
    name: 'Пентхаус «Aurora»',
    place: 'Москва · Хамовники',
    city: 'Москва',
    price: 89000000,
    deal: 'buy',
    sleeps: 3,
    area: 145,
    floor: '18 из 19',
    type: 'Пентхаус',
    badge: 'Хит недели',
    tone: 'tone-volt',
    kind: 'penthouse',
    desc: 'Двухуровневый пентхаус с террасой 30 м² и панорамой на Москву-реку. Сценарии света, климата и штор интегрированы в единую систему, два парковочных места с зарядкой EV включены.',
    features: ['Терраса 30 м²', 'Smart Home', 'Камин', '2 парковки + EV', 'Клубный дом']
  },
  {
    id: 2,
    code: 'ND-02',
    name: 'Резиденция «AERO»',
    place: 'Подмосковье · Новая Рига',
    price: 165000000,
    city: 'Подмосковье',
    deal: 'buy',
    sleeps: 4,
    area: 320,
    floor: '2 этажа',
    type: 'Резиденция',
    badge: 'Smart Home',
    tone: 'tone-cyan',
    kind: 'villa',
    desc: 'Куб-резиденция на участке 24 сотки в сосновом лесу. Геотермальный контур, солнечные панели на 12 кВт, панорамное остекление, хамам и винный погреб с климат-контролем.',
    features: ['Участок 24 сотки', 'Солнечные панели 12 кВт', 'Геотермальный контур', 'Хамам и SPA', 'Гараж на 3 авто']
  },
  {
    id: 3,
    code: 'ND-03',
    name: 'Лофт «Volt House»',
    place: 'Москва · Берсеневская наб.',
    city: 'Москва',
    deal: 'buy',
    price: 42500000,
    sleeps: 2,
    area: 98,
    floor: '4 из 6',
    type: 'Лофт',
    badge: 'Закрытая продажа',
    tone: 'tone-steel',
    kind: 'loft',
    desc: 'Лофт с историческими окнами в 4,5 метра и видом на Кремль. Кирпичные стены, дизайнерский ремонт 2023 года, акустические панели и умное освещение. Мебель остаётся.',
    features: ['Потолки 4,5 м', 'Вид на Кремль', 'Акустика', 'Умное освещение']
  },
  {
    id: 4,
    code: 'ND-04',
    name: 'Апартаменты «Seaside Smart»',
    place: 'Сочи · Мамайка',
    city: 'Сочи',
    deal: 'buy',
    price: 28900000,
    sleeps: 1,
    area: 64,
    floor: '9 из 14',
    type: 'Апартаменты',
    badge: 'У моря',
    tone: 'tone-sky',
    kind: 'apartment',
    desc: 'Апартаменты в 300 метрах от пляжа с видом на Чёрное море. Готовая управляющая компания, климат-контроль и сценарий «отпуск» в один тап. Доходность от 8% при сдаче в аренду.',
    features: ['До моря 300 м', 'Вид на море', 'УК и аренда', 'Мебель включена']
  },
  {
    id: 5,
    code: 'ND-05',
    name: 'Квартира «Patriarch Smart»',
    place: 'Москва · Патриаршие пруды',
    city: 'Москва',
    deal: 'buy',
    price: 58000000,
    sleeps: 2,
    area: 76,
    floor: '5 из 7',
    type: 'Квартира',
    badge: 'Легендарный дом',
    tone: 'tone-sand',
    kind: 'apartment',
    desc: 'Квартира в сталинском доме в двух минутах от Патриарших прудов. Потолки 3,4 метра, эркеры, историческая лепнина и деликатно встроенная инженерия без видимых блоков.',
    features: ['Потолки 3,4 м', 'Сталинка', 'До парка 2 мин', 'Окна во двор']
  },
  {
    id: 6,
    code: 'ND-06',
    name: 'Пентхаус «Neva View»',
    place: 'Санкт-Петербург · Адмиралтейский',
    city: 'Санкт-Петербург',
    deal: 'buy',
    price: 47000000,
    sleeps: 2,
    area: 112,
    floor: '11 из 11',
    type: 'Пентхаус',
    badge: 'Вид на Неву',
    tone: 'tone-cyan',
    kind: 'penthouse',
    desc: 'Пентхаус на последнем этаже с видом на Неву и Исаакиевский собор. Терраса 22 м², камин, отдельный лифт и продуманные сценарии климата для каждой зоны.',
    features: ['Терраса 22 м²', 'Вид на Неву', 'Отдельный лифт', 'Камин']
  },
  {
    id: 7,
    code: 'ND-07',
    name: 'Квартира «Символ»',
    place: 'Москва · Лефортово',
    city: 'Москва',
    deal: 'new',
    price: 19400000,
    sleeps: 1,
    area: 52,
    floor: '7 из 24',
    type: 'Квартира',
    badge: 'Новостройка',
    tone: 'tone-volt',
    kind: 'apartment',
    desc: 'Квартира с чистовой отделкой в ЖК бизнес-класса на берегу Яузы. Двор без машин, ландшафтный парк, детский сад и школа на территории. Ключи уже получены.',
    features: ['Чистовая отделка', 'Бизнес-класс', 'Двор без машин', 'Ключи получены']
  },
  {
    id: 8,
    code: 'ND-08',
    name: 'Апартаменты «Sochi Hills»',
    place: 'Сочи · Красная Поляна',
    city: 'Сочи',
    deal: 'new',
    price: 24500000,
    sleeps: 2,
    area: 58,
    floor: '5 из 8',
    type: 'Апартаменты',
    badge: 'Старт продаж',
    tone: 'tone-mint',
    kind: 'apartment',
    desc: 'Апартаменты в курортном комплексе у подножия гор. Панорамные окна на хребет Аибга, собственное лобби, SPA и ресторан. Рассрочка от застройщика до 24 месяцев.',
    features: ['Вид на горы', 'SPA в комплексе', 'Рассрочка 0%', 'Управление арендой']
  },
  {
    id: 9,
    code: 'ND-09',
    name: 'Студия «Loft Yard»',
    place: 'Москва · Басманный',
    city: 'Москва',
    deal: 'rent',
    price: 75000,
    sleeps: 1,
    area: 34,
    floor: '3 из 5',
    type: 'Студия',
    badge: 'Аренда',
    tone: 'tone-sand',
    kind: 'studio',
    desc: 'Компактная hi-tech студия в лофт-квартале рядом с Курской. Полностью меблирована, техника Bosch, умный замок, быстрый интернет и коммунальные включены. Заезд сразу.',
    features: ['Мебель и техника', 'Умный замок', 'Коммуналка включена', 'До метро 5 мин']
  },
  {
    id: 10,
    code: 'ND-10',
    name: 'Апартаменты «Neva Loft»',
    place: 'Санкт-Петербург · Петроградская',
    city: 'Санкт-Петербург',
    deal: 'rent',
    price: 140000,
    sleeps: 2,
    area: 58,
    floor: '4 из 6',
    type: 'Апартаменты',
    badge: 'Аренда',
    tone: 'tone-steel',
    kind: 'apartment',
    desc: 'Дизайнерские апартаменты на Петроградской стороне с видом на Карповку. Две изолированные спальни, гардеробная, закрытый двор и парковка с зарядкой для электромобиля.',
    features: ['2 спальни', 'Вид на реку', 'Парковка + EV', 'Закрытый двор']
  }
];

const priceLabel = (p) => {
  const base = formatMoney(p.price);
  return p.deal === 'rent' ? `${base} / мес` : base;
};

/* Рисуем плоскую hi-tech архитектуру под тип объекта */
function artSvg(kind, uid) {
  const gridId = `art-grid-${uid}`;
  const ink = '#0f1517';
  const light = 'var(--art-light)';
  const accent = 'var(--art-accent)';

  const base = `
    <defs>
      <pattern id="${gridId}" width="26" height="26" patternUnits="userSpaceOnUse">
        <path d="M26 0H0V26" fill="none" stroke="${ink}" stroke-opacity=".1" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="400" height="260" fill="var(--art-bg)"/>
    <rect width="400" height="260" fill="url(#${gridId})"/>
    <circle cx="328" cy="52" r="32" fill="${accent}" stroke="${ink}" stroke-width="3"/>
    <path d="M0 214h400" stroke="${ink}" stroke-width="3"/>
    <rect y="214" width="400" height="46" fill="${light}" opacity=".32"/>`;

  const windows = (x, y, cols, rows, w, h, gapX, gapY) => {
    let out = '';
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        out += `<rect x="${x + c * (w + gapX)}" y="${y + r * (h + gapY)}" width="${w}" height="${h}" fill="${accent}" stroke="${ink}" stroke-width="1.6" opacity=".85"/>`;
      }
    }
    return out;
  };

  const tree = (x, y, s) => `
    <path d="M${x} ${y + 26 * s}V${y + 10 * s}" stroke="${ink}" stroke-width="3"/>
    <circle cx="${x}" cy="${y}" r="${15 * s}" fill="#8fd6ae" stroke="${ink}" stroke-width="3"/>`;

  if (kind === 'penthouse') {
    return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${base}
      <rect x="24" y="126" width="82" height="88" fill="${light}" stroke="${ink}" stroke-width="3"/>
      ${windows(36, 140, 2, 3, 24, 15, 10, 10)}
      <rect x="296" y="142" width="80" height="72" fill="${light}" stroke="${ink}" stroke-width="3"/>
      ${windows(308, 154, 2, 2, 24, 16, 10, 12)}
      <rect x="134" y="48" width="152" height="166" fill="${light}" stroke="${ink}" stroke-width="3"/>
      <rect x="124" y="40" width="172" height="10" fill="${ink}"/>
      <rect x="148" y="64" width="124" height="50" fill="${accent}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M190 64v50M232 64v50M148 89h124" stroke="${ink}" stroke-width="2"/>
      <rect x="140" y="124" width="140" height="5" fill="${accent}"/>
      ${windows(148, 144, 4, 2, 22, 22, 8, 12)}
      <path d="M210 40V20" stroke="${ink}" stroke-width="3"/>
      <circle cx="210" cy="18" r="4" fill="${accent}" stroke="${ink}" stroke-width="2"/>
      ${tree(360, 198, 0.8)}</svg>`;
  }

  if (kind === 'loft') {
    return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${base}
      <rect x="52" y="106" width="292" height="108" fill="${light}" stroke="${ink}" stroke-width="3"/>
      <path d="M52 106 86 76l20 30 34-30 20 30 34-30 20 30 34-30 20 30 34-30 20 30 34-30v30H52Z" fill="${light}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M84 104v26M172 104v26M260 104v26" stroke="${ink}" stroke-width="2.5"/>
      <rect x="88" y="136" width="62" height="78" fill="${accent}" stroke="${ink}" stroke-width="3"/>
      <path d="M121 136v78M88 174h62" stroke="${ink}" stroke-width="2"/>
      <rect x="178" y="136" width="62" height="78" fill="${accent}" stroke="${ink}" stroke-width="3"/>
      <path d="M211 136v78M178 174h62" stroke="${ink}" stroke-width="2"/>
      <rect x="268" y="136" width="50" height="78" fill="${ink}"/>
      <rect x="280" y="150" width="26" height="38" fill="${accent}" opacity=".8"/>
      <rect x="66" y="120" width="264" height="4" fill="${accent}"/>
      <rect x="304" y="64" width="42" height="30" fill="${light}" stroke="${ink}" stroke-width="3"/>
      <circle cx="325" cy="79" r="9" fill="none" stroke="${ink}" stroke-width="2.5"/>
      <path d="M325 70v18M316 79h18" stroke="${ink}" stroke-width="2"/></svg>`;
  }

  if (kind === 'villa') {
    return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${base}
      <rect x="92" y="142" width="210" height="72" fill="${light}" stroke="${ink}" stroke-width="3"/>
      <rect x="128" y="88" width="152" height="54" fill="${light}" stroke="${ink}" stroke-width="3"/>
      <rect x="140" y="98" width="128" height="34" fill="${accent}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M172 98v34M204 98v34M236 98v34" stroke="${ink}" stroke-width="2"/>
      <rect x="108" y="154" width="98" height="46" fill="${accent}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M141 154v46M174 154v46" stroke="${ink}" stroke-width="2"/>
      <rect x="232" y="158" width="36" height="56" fill="${ink}"/>
      <rect x="100" y="136" width="194" height="5" fill="${accent}"/>
      <path d="M280 88 314 58h62l-34 30Z" fill="${ink}"/>
      <path d="M304 80h52M312 68h52M294 88l24-30M326 88l24-30" stroke="${accent}" stroke-width="2"/>
      <rect x="316" y="222" width="68" height="16" fill="${accent}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M328 230h28M346 236h26" stroke="${light}" stroke-width="2" opacity=".8"/>
      ${tree(52, 186, 1)}
      ${tree(370, 190, 0.8)}</svg>`;
  }

  if (kind === 'studio') {
    return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${base}
      <rect x="104" y="98" width="192" height="116" fill="${light}" stroke="${ink}" stroke-width="3"/>
      <rect x="94" y="88" width="212" height="10" fill="${ink}"/>
      <rect x="124" y="120" width="104" height="70" fill="${accent}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M159 120v70M194 120v70M124 155h104" stroke="${ink}" stroke-width="2"/>
      <rect x="246" y="140" width="34" height="74" fill="${ink}"/>
      <circle cx="254" cy="178" r="3.5" fill="${accent}"/>
      <rect x="112" y="200" width="176" height="4" fill="${accent}"/>
      <rect x="300" y="188" width="28" height="26" fill="${light}" stroke="${ink}" stroke-width="2.5"/>
      <path d="M314 188v-18m0 4c-8-6-13-13-13-20 9 2 14 9 13 20Zm0-4c8-6 13-12 13-19-9 2-14 8-13 19Z" fill="#8fd6ae" stroke="${ink}" stroke-width="2"/>
      ${tree(56, 192, 0.9)}</svg>`;
  }

  return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${base}
    <rect x="34" y="124" width="86" height="90" fill="${light}" stroke="${ink}" stroke-width="3"/>
    ${windows(46, 138, 2, 3, 24, 16, 10, 10)}
    <rect x="150" y="84" width="104" height="130" fill="${light}" stroke="${ink}" stroke-width="3"/>
    <rect x="162" y="98" width="80" height="36" fill="${accent}" stroke="${ink}" stroke-width="2"/>
    <path d="M202 98v36M174 116h60" stroke="${ink}" stroke-width="1.8"/>
    ${windows(162, 148, 3, 2, 20, 22, 10, 12)}
    <rect x="268" y="140" width="88" height="74" fill="${light}" stroke="${ink}" stroke-width="3"/>
    ${windows(280, 152, 2, 2, 26, 16, 12, 12)}
    <rect x="140" y="208" width="208" height="6" fill="${ink}"/>
    <rect x="164" y="78" width="76" height="6" fill="${accent}"/>
    ${tree(370, 196, 0.75)}
    ${tree(24, 198, 0.65)}</svg>`;
}

const propertiesEl = document.getElementById('properties');
const catalogCount = document.getElementById('catalogCount');
const catalogEmpty = document.getElementById('catalogEmpty');
const favCount = document.getElementById('favCount');
const favOpen = document.getElementById('favOpen');
const onlyFavToggle = document.getElementById('onlyFavToggle');
const cityFilter = document.getElementById('cityFilter');

const filterState = { deal: 'all', city: 'all', rooms: 'all', onlyFav: false };

const loadFavs = () => {
  try {
    const raw = JSON.parse(localStorage.getItem('nextdoor_favs_hi') || '[]');
    return new Set(Array.isArray(raw) ? raw.map(Number) : []);
  } catch (err) {
    return new Set();
  }
};

let favorites = loadFavs();

const saveFavs = () => {
  try {
    localStorage.setItem('nextdoor_favs_hi', JSON.stringify([...favorites]));
  } catch (err) {
    // приватный режим может запрещать localStorage — живём без сохранения
  }
};

const updateFavBadge = () => {
  favCount.textContent = String(favorites.size);
  favCount.classList.toggle('is-visible', favorites.size > 0);
};

const cardTemplate = (p) => {
  const isFav = favorites.has(p.id);
  const sleepsLabel = plural(p.sleeps, ['спальня', 'спальни', 'спален']);
  const subLabel = p.deal === 'rent'
    ? 'в месяц, без комиссии'
    : `${formatMoney(Math.round(p.price / p.area))} за м²`;

  return `
    <article class="property" tabindex="0" data-id="${p.id}" aria-label="${p.name}">
      <div class="property__visual ${p.tone}">
        ${artSvg(p.kind, `card-${p.id}`)}
        <span class="property__badge">${p.badge}</span>
        <button class="property__fav ${isFav ? 'is-active' : ''}" type="button" data-fav="${p.id}" aria-label="Добавить в избранное" aria-pressed="${isFav}">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.6A4.4 4.4 0 0 1 12 6.7a4.4 4.4 0 0 1 7 3.7C19 15.6 12 20 12 20Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
        </button>
      </div>
      <div class="property__body">
        <p class="property__place">${p.place} // ${p.code}</p>
        <h3 class="property__name">${p.name}</h3>
        <div class="property__specs">
          <span>${p.area} м²</span>
          <span>${p.sleeps} ${sleepsLabel}</span>
          <span>${p.type}</span>
        </div>
        <div class="property__foot">
          <div>
            <span class="property__price">${priceLabel(p)}</span>
            <span class="property__sub">${subLabel}</span>
          </div>
          <button class="property__btn" type="button" data-open="${p.id}" aria-label="Подробнее об объекте ${p.name}">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
          </button>
        </div>
      </div>
    </article>`;
};

const getFilteredProperties = () => properties.filter((p) => {
  if (filterState.deal !== 'all' && p.deal !== filterState.deal) return false;
  if (filterState.city !== 'all' && p.city !== filterState.city) return false;
  if (filterState.rooms === '1' && p.sleeps !== 1) return false;
  if (filterState.rooms === '2' && p.sleeps !== 2) return false;
  if (filterState.rooms === '3' && p.sleeps < 3) return false;
  if (filterState.onlyFav && !favorites.has(p.id)) return false;
  return true;
});

const renderProperties = () => {
  const list = getFilteredProperties();
  propertiesEl.innerHTML = list.map(cardTemplate).join('');
  catalogEmpty.hidden = list.length > 0;
  catalogCount.textContent = `Показано ${list.length} из ${properties.length} ${plural(properties.length, ['объекта', 'объектов', 'объектов'])}`;
  return list.length;
};

const syncCatalogControls = () => {
  document.querySelectorAll('[data-deal]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.deal === filterState.deal);
  });
  document.querySelectorAll('[data-rooms]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.rooms === filterState.rooms);
  });
  cityFilter.value = filterState.city;
  onlyFavToggle.setAttribute('aria-pressed', String(filterState.onlyFav));
};

const applyCatalog = () => {
  renderProperties();
  updateFavBadge();
  syncCatalogControls();
};

document.querySelectorAll('[data-deal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    filterState.deal = btn.dataset.deal;
    syncCatalogControls();
    renderProperties();
  });
});

document.querySelectorAll('[data-rooms]').forEach((btn) => {
  btn.addEventListener('click', () => {
    filterState.rooms = btn.dataset.rooms;
    syncCatalogControls();
    renderProperties();
  });
});

cityFilter.addEventListener('change', () => {
  filterState.city = cityFilter.value;
  renderProperties();
});

onlyFavToggle.addEventListener('click', () => {
  filterState.onlyFav = !filterState.onlyFav;
  syncCatalogControls();
  renderProperties();
});

/* --- Быстрый поиск в hero --- */
const quickSearch = document.getElementById('quickSearch');
const quickCity = document.getElementById('quickCity');
const quickRooms = document.getElementById('quickRooms');
let quickDeal = 'buy';

document.querySelectorAll('[data-quick-deal]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[data-quick-deal]').forEach((t) => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    quickDeal = tab.dataset.quickDeal;
  });
});

quickSearch.addEventListener('submit', (e) => {
  e.preventDefault();
  filterState.deal = quickDeal;
  filterState.city = quickCity.value;
  filterState.rooms = quickRooms.value;
  filterState.onlyFav = false;
  const shown = renderProperties();
  syncCatalogControls();
  document.getElementById('catalog').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  showToast(`Нашли ${shown} ${plural(shown, ['объект', 'объекта', 'объектов'])} по вашему запросу`);
});

/* --- Избранное --- */
const toggleFavorite = (id) => {
  const numId = Number(id);
  const prop = properties.find((p) => p.id === numId);
  if (!prop) return;

  const added = !favorites.has(numId);
  if (added) favorites.add(numId);
  else favorites.delete(numId);
  saveFavs();
  updateFavBadge();

  if (filterState.onlyFav) {
    renderProperties();
  } else {
    const btn = propertiesEl.querySelector(`[data-fav="${numId}"]`);
    if (btn) {
      btn.classList.toggle('is-active', added);
      btn.setAttribute('aria-pressed', String(added));
    }
  }

  const modalBtn = document.querySelector('#propModalContent [data-action="fav"]');
  if (modalBtn && Number(modalBtn.dataset.id) === numId) {
    modalBtn.classList.toggle('is-active', added);
    modalBtn.setAttribute('aria-pressed', String(added));
    modalBtn.innerHTML = added
      ? `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.6A4.4 4.4 0 0 1 12 6.7a4.4 4.4 0 0 1 7 3.7C19 15.6 12 20 12 20Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg> В избранном`
      : `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.6A4.4 4.4 0 0 1 12 6.7a4.4 4.4 0 0 1 7 3.7C19 15.6 12 20 12 20Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg> В избранное`;
  }

  showToast(added ? `«${prop.name}» добавлен в избранное` : `«${prop.name}» убран из избранного`);
};

favOpen.addEventListener('click', () => {
  if (!favorites.size) {
    showToast('В избранном пока пусто — добавьте объекты кнопкой с сердцем');
    return;
  }
  filterState.onlyFav = true;
  syncCatalogControls();
  renderProperties();
  document.getElementById('catalog').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
});

/* --- Модалка объекта --- */
const propModalContent = document.getElementById('propModalContent');

const openProperty = (id) => {
  const prop = properties.find((p) => p.id === Number(id));
  if (!prop) return;
  const isFav = favorites.has(prop.id);
  const sleepsLabel = plural(prop.sleeps, ['спальня', 'спальни', 'спален']);
  const priceSub = prop.deal === 'rent'
    ? 'в месяц, коммунальные включены'
    : `${formatMoney(Math.round(prop.price / prop.area))} за м²`;

  propModalContent.innerHTML = `
    <div class="prop-modal">
      <div class="prop-modal__visual ${prop.tone}">
        ${artSvg(prop.kind, `modal-${prop.id}`)}
        <span class="prop-modal__badge">${prop.badge}</span>
        <span class="prop-modal__code">${prop.code} // VERIFIED</span>
      </div>
      <div class="prop-modal__info">
        <p class="prop-modal__place">${prop.place}</p>
        <h2 class="prop-modal__title" id="propModalTitle">${prop.name}</h2>
        <div class="prop-modal__price">${priceLabel(prop)}<small>${priceSub}</small></div>
        <div class="prop-modal__specs">
          <div><span>Площадь</span><strong>${prop.area} м²</strong></div>
          <div><span>Спальни</span><strong>${prop.sleeps} ${sleepsLabel}</strong></div>
          <div><span>Этаж</span><strong>${prop.floor}</strong></div>
          <div><span>Тип</span><strong>${prop.type}</strong></div>
        </div>
        <p class="prop-modal__desc">${prop.desc}</p>
        <div class="prop-modal__features">${prop.features.map((f) => `<span>${f}</span>`).join('')}</div>
        <div class="prop-modal__actions">
          <button class="btn btn--lime" type="button" data-action="book" data-id="${prop.id}">Записаться на просмотр</button>
          <button class="btn btn--outline ${isFav ? 'is-active' : ''}" type="button" data-action="fav" data-id="${prop.id}" aria-pressed="${isFav}">
            <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.6A4.4 4.4 0 0 1 12 6.7a4.4 4.4 0 0 1 7 3.7C19 15.6 12 20 12 20Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
            ${isFav ? 'В избранном' : 'В избранное'}
          </button>
        </div>
      </div>
    </div>`;

  openModal('modal-property');
};

propertiesEl.addEventListener('click', (e) => {
  const favBtn = e.target.closest('[data-fav]');
  if (favBtn) {
    e.stopPropagation();
    toggleFavorite(favBtn.dataset.fav);
    return;
  }
  const card = e.target.closest('.property');
  if (card) openProperty(card.dataset.id);
});

propertiesEl.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  if (e.target.closest('[data-fav]')) return;
  const card = e.target.closest('.property');
  if (card && e.target === card) {
    e.preventDefault();
    openProperty(card.dataset.id);
  }
});

propModalContent.addEventListener('click', (e) => {
  const favBtn = e.target.closest('[data-action="fav"]');
  if (favBtn) {
    toggleFavorite(favBtn.dataset.id);
    return;
  }
  const bookBtn = e.target.closest('[data-action="book"]');
  if (bookBtn) {
    const prop = properties.find((p) => p.id === Number(bookBtn.dataset.id));
    closeModal(document.getElementById('modal-property'));
    openCallback(prop ? prop.name : '');
  }
});

/* --- Модальные окна --- */
let lastFocused = null;

const openModal = (id) => {
  const modal = document.getElementById(id);
  if (!modal) return;
  closeMobileMenu();

  document.querySelectorAll('.modal.is-open').forEach((m) => {
    if (m !== modal) {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    }
  });

  if (!document.querySelector('.modal.is-open')) lastFocused = document.activeElement;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  lockBody();

  requestAnimationFrame(() => {
    const target = modal.querySelector('.modal__close');
    if (target) target.focus({ preventScroll: true });
  });
};

const closeModal = (modal) => {
  if (!modal) return;
  const wasOpen = modal.classList.contains('is-open');
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  lockBody();

  if (wasOpen && !document.querySelector('.modal.is-open') && lastFocused && typeof lastFocused.focus === 'function') {
    lastFocused.focus({ preventScroll: true });
  }
};

const callbackModal = document.getElementById('modal-callback');
const callbackTitle = document.getElementById('callbackTitle');
const callbackText = document.getElementById('callbackText');
const defaultCallbackTitle = callbackTitle.textContent;
const defaultCallbackText = callbackText.textContent;

const openCallback = (propertyName) => {
  if (propertyName) {
    callbackTitle.textContent = 'Запись на просмотр';
    callbackText.textContent = `Оставьте контакты — согласуем удобное время показа объекта «${propertyName}» и ответим на все вопросы.`;
  } else {
    callbackTitle.textContent = defaultCallbackTitle;
    callbackText.textContent = defaultCallbackText;
  }

  const form = document.getElementById('callbackForm');
  form.reset();
  clearFormErrors(form);
  openModal('modal-callback');
};

document.addEventListener('click', (e) => {
  const opener = e.target.closest('[data-modal-open]');
  if (opener) {
    const target = opener.dataset.modalOpen;
    if (target === 'callback') openCallback('');
    else openModal(`modal-${target}`);
    return;
  }

  const closer = e.target.closest('[data-modal-close]');
  if (closer) {
    const modal = closer.closest('.modal');
    if (modal) closeModal(modal);
  }
});

document.addEventListener('keydown', (e) => {
  const openModalEl = document.querySelector('.modal.is-open');

  if (e.key === 'Escape') {
    if (openModalEl) closeModal(openModalEl);
    else if (mobileMenu.classList.contains('is-open')) closeMobileMenu();
    return;
  }

  if (e.key === 'Tab' && openModalEl) {
    const focusable = [...openModalEl.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && (document.activeElement === first || !openModalEl.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !openModalEl.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  }
});

/* --- Тосты --- */
const toastWrap = document.getElementById('toastWrap');

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i></i><span>${message}</span>`;
  toastWrap.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('is-out');
    setTimeout(() => toast.remove(), 300);
  }, 2600);
}

/* --- Калькулятор ипотеки --- */
const priceRange = document.getElementById('priceRange');
const downRange = document.getElementById('downRange');
const termRange = document.getElementById('termRange');
const priceOut = document.getElementById('priceOut');
const downOut = document.getElementById('downOut');
const termOut = document.getElementById('termOut');
const monthlyOut = document.getElementById('monthlyOut');
const rateNote = document.getElementById('rateNote');
const loanOut = document.getElementById('loanOut');
const interestOut = document.getElementById('interestOut');
const incomeOut = document.getElementById('incomeOut');
const downSumOut = document.getElementById('downSumOut');
const barLoan = document.getElementById('barLoan');
const barInterest = document.getElementById('barInterest');

let mortgageRate = 6;
let lastCalc = null;

const paintRange = (el) => {
  const min = Number(el.min);
  const max = Number(el.max);
  const val = Number(el.value);
  const fill = ((val - min) / (max - min)) * 100;
  el.style.setProperty('--fill', `${fill.toFixed(1)}%`);
};

const updateCalculator = () => {
  const price = Number(priceRange.value);
  const downPct = Number(downRange.value);
  const years = Number(termRange.value);
  const downSum = price * (downPct / 100);
  const loan = price - downSum;

  // аннуитетная формула: месячная ставка и общее число платежей
  const monthlyRate = mortgageRate / 100 / 12;
  const months = years * 12;
  const monthly = monthlyRate === 0
    ? loan / months
    : (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));

  const total = monthly * months;
  const interest = total - loan;
  const loanShare = total > 0 ? (loan / total) * 100 : 0;

  priceOut.textContent = formatMoney(price);
  downOut.textContent = `${downPct}% · ${formatMoney(downSum)}`;
  termOut.textContent = formatYears(years);
  monthlyOut.textContent = formatMoney(monthly);
  rateNote.textContent = `Ставка ${String(mortgageRate).replace('.', ',')}% годовых · срок ${formatYears(years)}`;
  loanOut.textContent = formatMoney(loan);
  interestOut.textContent = formatMoney(interest);
  incomeOut.textContent = formatMoney(monthly * 2);
  downSumOut.textContent = formatMoney(downSum);
  barLoan.style.width = `${loanShare.toFixed(1)}%`;
  barInterest.style.width = `${(100 - loanShare).toFixed(1)}%`;

  lastCalc = { price, downPct, years, rate: mortgageRate, monthly };

  paintRange(priceRange);
  paintRange(downRange);
  paintRange(termRange);
};

[priceRange, downRange, termRange].forEach((range) => range.addEventListener('input', updateCalculator));

document.querySelectorAll('.program').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.program').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    mortgageRate = Number(btn.dataset.rate);
    updateCalculator();
  });
});

updateCalculator();

const leadForm = document.getElementById('leadForm');
const leadGoal = document.getElementById('leadGoal');
const leadComment = document.getElementById('leadComment');
const leadName = document.getElementById('leadName');

const scrollToLeadForm = (goal, comment) => {
  leadGoal.value = goal;
  leadComment.value = comment;
  document.getElementById('contact').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  setTimeout(() => leadName.focus({ preventScroll: true }), reducedMotion ? 0 : 500);
};

document.getElementById('calcApply').addEventListener('click', () => {
  if (!lastCalc) return;
  const summary = `Расчёт ипотеки: объект ${formatMoney(lastCalc.price)}, взнос ${lastCalc.downPct}% (${formatMoney(lastCalc.price * lastCalc.downPct / 100)}), срок ${formatYears(lastCalc.years)}, ставка ${String(lastCalc.rate).replace('.', ',')}%, платёж около ${formatMoney(lastCalc.monthly)}.`;
  scrollToLeadForm('mortgage', summary);
  showToast('Расчёт добавлен в заявку — осталось указать контакты');
});

/* --- Квиз --- */
const quizSteps = [...document.querySelectorAll('.quiz-step')];
const quizStepLabel = document.getElementById('quizStepLabel');
const quizDots = [...document.querySelectorAll('#quizDots i')];
const quizBack = document.getElementById('quizBack');
const quizRestart = document.getElementById('quizRestart');
const quizOrder = document.getElementById('quizOrder');
const quizMatch = document.getElementById('quizMatch');
const quizResultTitle = document.getElementById('quizResultTitle');
const quizResultText = document.getElementById('quizResultText');

const quizAnswers = { goal: '', budget: '', format: '' };
let quizStep = 0;
let quizPick = null;

const budgetRanges = {
  low: [0, 15000000],
  mid: [15000000, 45000000],
  high: [45000000, 100000000],
  top: [100000000, Infinity]
};

const goalLabels = { buy: 'покупка для себя', invest: 'инвестиции', rent: 'аренда' };
const budgetLabels = { low: 'до 15 млн ₽', mid: '15–45 млн ₽', high: '45–100 млн ₽', top: 'свыше 100 млн ₽' };
const formatLabels = { apartment: 'квартира или апартаменты', penthouse: 'пентхаус', villa: 'загородная резиденция' };

const pickQuizProperty = () => {
  let list = properties.slice();
  if (quizAnswers.goal === 'rent') {
    list = list.filter((p) => p.deal === 'rent');
  } else if (quizAnswers.goal) {
    list = list.filter((p) => p.deal !== 'rent');
  }
  if (!list.length) list = properties.slice();

  const range = budgetRanges[quizAnswers.budget] || [0, Infinity];
  const formatTypes = {
    apartment: ['Квартира', 'Апартаменты', 'Студия', 'Лофт'],
    penthouse: ['Пентхаус'],
    villa: ['Резиденция', 'Вилла']
  }[quizAnswers.format] || [];

  let best = list[0];
  let bestScore = -Infinity;

  list.forEach((p) => {
    let score = 0;
    if (quizAnswers.goal === 'rent' && p.deal === 'rent') score += 6;
    if (quizAnswers.goal === 'invest' && (p.deal === 'new' || p.deal === 'buy')) score += 2;
    if (quizAnswers.goal !== 'rent') {
      score += p.price >= range[0] && p.price <= range[1] ? 5 : -2;
    }
    if (formatTypes.includes(p.type)) score += 4;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  });

  return best;
};

const renderQuiz = () => {
  quizSteps.forEach((step) => step.classList.toggle('is-active', Number(step.dataset.step) === quizStep));

  quizStepLabel.textContent = quizStep < 3 ? `Шаг ${quizStep + 1} из 3` : 'Подборка готова';
  quizDots.forEach((dot, i) => dot.classList.toggle('is-active', i <= Math.min(quizStep, 2)));
  quizBack.hidden = quizStep === 0 || quizStep === 3;

  if (quizStep === 3) {
    quizPick = pickQuizProperty();
    quizResultTitle.textContent = `Ваш формат — ${formatLabels[quizAnswers.format] || 'квартира в городе'}`;
    quizResultText.textContent = 'Мы подобрали объект, который лучше всего попадает в запрос. В полной подборке будет ещё 2–4 варианта с честными ценами и минусами.';
    quizMatch.innerHTML = `
      <div class="quiz-match__item">
        <div class="quiz-match__thumb ${quizPick.tone}">${artSvg(quizPick.kind, `quiz-${quizPick.id}`)}</div>
        <div class="quiz-match__info">
          <strong>${quizPick.name}</strong>
          <span>${quizPick.place} · ${quizPick.area} м² · ${quizPick.sleeps} ${plural(quizPick.sleeps, ['спальня', 'спальни', 'спален'])}</span>
          <em>${priceLabel(quizPick)}</em>
        </div>
      </div>`;
  }
};

document.querySelectorAll('.quiz-opt').forEach((option) => {
  option.addEventListener('click', () => {
    const group = option.dataset.quiz;
    quizAnswers[group] = option.dataset.value;

    option.closest('.quiz-step').querySelectorAll('.quiz-opt').forEach((o) => o.classList.remove('is-selected'));
    option.classList.add('is-selected');

    if (quizStep < 3) {
      quizStep += 1;
      renderQuiz();
    }
  });
});

quizBack.addEventListener('click', () => {
  if (quizStep > 0) {
    quizStep -= 1;
    renderQuiz();
  }
});

quizRestart.addEventListener('click', () => {
  quizStep = 0;
  quizAnswers.goal = '';
  quizAnswers.budget = '';
  quizAnswers.format = '';
  document.querySelectorAll('.quiz-opt').forEach((o) => o.classList.remove('is-selected'));
  renderQuiz();
});

quizOrder.addEventListener('click', () => {
  const goal = quizAnswers.goal === 'rent' ? 'rent' : quizAnswers.goal === 'invest' ? 'invest' : 'buy';
  const parts = [
    'Подбор из квиза',
    `цель — ${goalLabels[quizAnswers.goal] || 'покупка'}`,
    `бюджет — ${budgetLabels[quizAnswers.budget] || 'обсуждаем'}`,
    `формат — ${formatLabels[quizAnswers.format] || 'любой'}`
  ];
  if (quizPick) parts.push(`понравился объект «${quizPick.name}»`);
  scrollToLeadForm(goal, `${parts.join(', ')}.`);
  showToast('Подборка прикреплена к заявке — осталось указать контакты');
});

renderQuiz();

/* --- FAQ --- */
document.querySelectorAll('.faq-item').forEach((item) => {
  const btn = item.querySelector('.faq-item__btn');
  btn.addEventListener('click', () => {
    const willOpen = !item.classList.contains('is-open');
    document.querySelectorAll('.faq-item').forEach((other) => {
      other.classList.remove('is-open');
      other.querySelector('.faq-item__btn').setAttribute('aria-expanded', 'false');
    });
    item.classList.toggle('is-open', willOpen);
    btn.setAttribute('aria-expanded', String(willOpen));
  });
});

/* --- Валидация и маски форм --- */
const normalizePhone = (value) => {
  let digits = String(value || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits[0] === '8') digits = `7${digits.slice(1)}`;
  else if (digits[0] !== '7') digits = `7${digits}`;
  return digits.slice(0, 11);
};

const formatPhone = (value) => {
  const digits = normalizePhone(value);
  if (!digits) return '';
  let out = '+7';
  if (digits.length > 1) out += ` (${digits.slice(1, 4)}`;
  if (digits.length >= 5) out += `) ${digits.slice(4, 7)}`;
  if (digits.length >= 8) out += `-${digits.slice(7, 9)}`;
  if (digits.length >= 10) out += `-${digits.slice(9, 11)}`;
  return out;
};

const setError = (input, message) => {
  const form = input.closest('form');
  const errorEl = form ? form.querySelector(`[data-error="${input.id}"]`) : null;
  const field = input.closest('.field');
  const consent = input.closest('.consent');

  if (field) field.classList.add('has-error');
  if (consent) consent.classList.add('has-error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add('is-visible');
  }
};

const clearError = (input) => {
  const form = input.closest('form');
  const errorEl = form ? form.querySelector(`[data-error="${input.id}"]`) : null;
  const field = input.closest('.field');
  const consent = input.closest('.consent');

  if (field) field.classList.remove('has-error');
  if (consent) consent.classList.remove('has-error');
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove('is-visible');
  }
};

const clearFormErrors = (form) => {
  if (!form) return;
  form.querySelectorAll('.field__error').forEach((el) => {
    el.textContent = '';
    el.classList.remove('is-visible');
  });
  form.querySelectorAll('.has-error').forEach((el) => el.classList.remove('has-error'));
};

const bindFormField = (input) => {
  input.addEventListener('input', () => clearError(input));
  input.addEventListener('change', () => clearError(input));
};

const setupPhoneInput = (input) => {
  input.addEventListener('input', () => {
    input.value = formatPhone(input.value);
  });
  input.addEventListener('focus', () => {
    if (!input.value) input.value = '+7 (';
  });
  input.addEventListener('blur', () => {
    if (normalizePhone(input.value).length <= 1) input.value = '';
  });
};

const validateForm = (form) => {
  let firstInvalid = null;

  const nameInput = form.querySelector('input[type="text"]');
  const phoneInput = form.querySelector('input[type="tel"]');
  const consentInput = form.querySelector('input[type="checkbox"]');

  const markInvalid = (input, message) => {
    setError(input, message);
    if (!firstInvalid) firstInvalid = input;
  };

  if (nameInput) {
    if (nameInput.value.trim().length < 2) markInvalid(nameInput, 'Укажите имя — минимум 2 буквы');
    else clearError(nameInput);
  }

  if (phoneInput) {
    if (normalizePhone(phoneInput.value).length !== 11) markInvalid(phoneInput, 'Введите телефон в формате +7 (999) 123-45-67');
    else clearError(phoneInput);
  }

  if (consentInput && !consentInput.checked) {
    setError(consentInput, 'Нужно согласие на обработку данных');
    if (!firstInvalid) firstInvalid = consentInput;
  } else if (consentInput) {
    clearError(consentInput);
  }

  return firstInvalid;
};

const successText = document.getElementById('successText');
const defaultSuccessText = successText.textContent;

const showSuccess = (title, text) => {
  document.getElementById('successTitle').textContent = title;
  successText.textContent = text;
  openModal('modal-success');
};

const finishLeadForm = () => {
  showSuccess('Заявка принята!', defaultSuccessText);
};

const finishCallbackForm = () => {
  const isViewing = callbackTitle.textContent === 'Запись на просмотр';
  const text = isViewing
    ? 'Спасибо! Эксперт Next Door свяжется с вами в течение 15 минут, чтобы согласовать удобное время просмотра.'
    : 'Спасибо! Персональный эксперт Next Door свяжется с вами в течение 15 минут в рабочее время.';
  showSuccess(isViewing ? 'Запись на просмотр принята!' : 'Заявка принята!', text);
};

[leadForm, callbackModal.querySelector('form')].forEach((form) => {
  if (!form) return;
  form.querySelectorAll('input, textarea, select').forEach((input) => {
    if (input.type !== 'checkbox') bindFormField(input);
    else input.addEventListener('change', () => clearError(input));
  });
  form.querySelectorAll('input[type="tel"]').forEach(setupPhoneInput);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const invalid = validateForm(form);

    if (invalid) {
      invalid.focus({ preventScroll: false });
      showToast('Проверьте выделенные поля формы');
      return;
    }

    const isLead = form.id === 'leadForm';
    form.reset();
    clearFormErrors(form);

    if (isLead) finishLeadForm();
    else finishCallbackForm();
  });
});

/* Первичная отрисовка каталога */
applyCatalog();
