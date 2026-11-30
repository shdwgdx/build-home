(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── Шапка, меню, навигация ─── */
  const header = $('#site-header');
  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');
  const toTop = $('#to-top');

  function setMenu(open) {
    mobileMenu.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  menuToggle.addEventListener('click', () => setMenu(mobileMenu.hidden));
  $$('.mobile-link').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (event) => {
    if (!mobileMenu.hidden && !mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
  });

  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

  const navLinks = $$('.nav-link');
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.toggle('is-current', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    ['#story', '#approach', '#projects', '#team', '#map', '#quiz', '#before-after', '#proof', '#faq', '#calculator', '#contact'].forEach((id) => {
      const section = $(id);
      if (section) navObserver.observe(section);
    });
  }

  /* ─── Scroll-параллакс: этапы стройки ─── */
  const story = $('#top');
  const sticky = $('.story__sticky');
  const stageEls = $$('.story__stage');
  const stepTexts = $$('.story__step-text');
  const railSteps = $$('.story__rail-step');
  const stepNumber = $('.story__step-num');
  const stepCounter = $('[data-step-counter]');
  const hint = $('.story__hint');
  const cta = $('.story__cta');

  function updateStory() {
    const total = Math.max(story.offsetHeight - window.innerHeight, 1);
    const progress = clamp(-story.getBoundingClientRect().top / total, 0, 1);

    sticky.style.setProperty('--progress', `${(progress * 100).toFixed(2)}%`);
    sticky.style.setProperty('--warm', (0.28 + progress * 0.55).toFixed(2));
    sticky.style.setProperty('--sun-x', `${(progress * 90).toFixed(1)}px`);
    sticky.style.setProperty('--sun-y', `${(-progress * 120).toFixed(1)}px`);
    sticky.style.setProperty('--cloud-x', `${(-progress * 240).toFixed(1)}px`);
    sticky.style.setProperty('--hill-y', `${(progress * 34).toFixed(1)}px`);
    sticky.style.setProperty('--stage-y', `${(-progress * 30).toFixed(1)}px`);
    sticky.style.setProperty('--stage-scale', (1 + progress * 0.05).toFixed(3));

    const fade = 0.055;
    stageEls.forEach((el, index) => {
      const start = index / 4;
      const end = (index + 1) / 4;
      let opacity = 1;
      if (index > 0) opacity = Math.min(opacity, (progress - (start - fade)) / (2 * fade));
      if (index < stageEls.length - 1) opacity = Math.min(opacity, (end + fade - progress) / (2 * fade));
      el.style.opacity = clamp(opacity, 0, 1).toFixed(3);
    });

    const active = Math.min(stageEls.length - 1, Math.floor(progress * 4 + 0.08));
    stepTexts.forEach((text, index) => text.classList.toggle('is-active', index === active));
    railSteps.forEach((step, index) => step.classList.toggle('is-active', index === active));
    if (stepNumber) stepNumber.textContent = String(active + 1).padStart(2, '0');
    if (stepCounter) stepCounter.textContent = `Этап ${active + 1} из 4`;
    cta.classList.toggle('is-visible', progress > 0.8);
    hint.classList.toggle('is-hidden', progress > 0.06);
  }

  railSteps.forEach((step, index) => {
    step.addEventListener('click', () => {
      const total = Math.max(story.offsetHeight - window.innerHeight, 1);
      const target = story.offsetTop + total * ((index + 0.5) / 4);
      window.scrollTo({ top: target, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  });

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 40);
      toTop.hidden = y < 700;
      if (!reducedMotion) updateStory();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  if (reducedMotion) {
    stageEls.forEach((el, i) => { el.style.opacity = i === 3 ? 1 : 0; });
    cta.classList.add('is-visible');
    const contactVideo = $('#contact-video');
    if (contactVideo) {
      contactVideo.removeAttribute('autoplay');
      contactVideo.pause();
    }
  }
  onScroll();

  /* ─── Появление блоков ─── */
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in-view');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach((el) => revealObserver.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('is-in-view'));
  }

  /* ─── Фильтр проектов ─── */
  const filterButtons = $$('#projects .filter-chip');
  const cards = $$('.project-card');
  const emptyState = $('#empty-state');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((item) => item.classList.toggle('is-active', item === button));
      const filter = button.dataset.filter;
      let visible = 0;
      cards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !show);
        if (show) visible++;
      });
      emptyState.classList.toggle('hidden', visible > 0);
    });
  });

  /* ─── Данные кейсов / зон ─── */
  const CASES = {
    rostov: {
      id: 'rostov', area: 'Ростов-на-Дону', title: 'Коттедж «Южный»', meta: 'Ростов-на-Дону · 2025 · 164 м²',
      budget: 'от 8,2 млн ₽', term: '4 мес.', format: 'Под ключ', areaSize: '164 м²',
      img: 'assets/cases/case-rostov-1.jpg',
      images: ['assets/cases/case-rostov-1.jpg','assets/cases/case-rostov-2.jpg','assets/cases/case-rostov-plan.jpg'],
      task: 'Семье нужен был светлый дом с террасой и отдельным кабинетом, который впишется в узкий участок и бюджет без скрытых доплат.',
      solution: 'Газобетонный контур, тёплая вальмовая кровля, панорамные окна в гостиной, влагостойкая отделка террасы. Материалы и узлы согласовали до старта.',
      scope: ['Фундамент и коробка', 'Кровля и фасад', 'Инженерные сети', 'Чистовая отделка', 'Терраса и благоустройство'],
      mapDesc: 'Основная зона работ: частные дома, коттеджи и пристройки. Нажмите на район, чтобы увидеть связанный кейс.'
    },
    taganrog: {
      id: 'taganrog', area: 'Таганрог', title: 'Дом «Морской»', meta: 'Таганрог · 2024 · 210 м²',
      budget: 'от 11,4 млн ₽', term: '5 мес.', format: 'Под ключ', areaSize: '210 м²',
      img: 'assets/cases/case-taganrog-1.jpg',
      images: ['assets/cases/case-taganrog-1.jpg','assets/cases/case-taganrog-2.jpg','assets/cases/case-taganrog-plan.jpg'],
      task: 'Заказчик хотел современный дом с панорамой, энергоэффективным контуром и готовой отделкой к въезду.',
      solution: 'Каркас + энергоэффективное остекление, плоская кровля, приточная вентиляция, тёплые полы на первом этаже. Планировка адаптирована под видовой участок.',
      scope: ['Проектирование и смета', 'Фундамент УШП', 'Каркас и кровля', 'Инженерия и вентиляция', 'Отделка под ключ'],
      mapDesc: 'Строим дома у моря и в черте города: учитываем ветер, грунт и требования по энергоэффективности.'
    },
    aksay: {
      id: 'aksay', area: 'Аксай', title: 'Таунхаус «Садовый»', meta: 'Аксай · 2025 · 148 м²',
      budget: 'от 6,9 млн ₽', term: '3,5 мес.', format: 'Под ключ', areaSize: '148 м²',
      img: 'assets/cases/case-aksay-1.jpg',
      images: ['assets/cases/case-aksay-1.jpg','assets/cases/case-aksay-2.jpg','assets/cases/case-aksay-plan.jpg'],
      task: 'Молодой семье нужен был компактный, но функциональный таунхаус с приватным двором и кабинетом для работы из дома.',
      solution: 'Оптимизировали планировку без потери полезной площади: отдельная кухня, кабинет, хозяйственная зона и приватный двор. Отделка — нейтральная под мебель заказчика.',
      scope: ['Планировка и узлы', 'Коробка и кровля', 'Окна и фасад', 'Инженерия', 'Чистовая отделка и двор'],
      mapDesc: 'Аксай — быстрая логистика и удобные участки под таунхаусы и компактные семейные дома.'
    }
  };

  /* ─── Галереи в карточках ─── */
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightbox-img');
  const lightboxTitle = $('#lightbox-title');
  const lightboxCount = $('#lightbox-count');
  const lightboxState = { sources: [], alts: [], title: '', index: 0, lastFocus: null };

  function renderLightbox() {
    if (!lightboxState.sources.length) return;
    lightboxImg.src = lightboxState.sources[lightboxState.index];
    lightboxImg.alt = lightboxState.alts[lightboxState.index] || '';
    lightboxTitle.textContent = lightboxState.title;
    lightboxCount.textContent = `${String(lightboxState.index + 1).padStart(2, '0')} / ${String(lightboxState.sources.length).padStart(2, '0')}`;
  }

  function openLightbox(state, index) {
    Object.assign(lightboxState, state, { index, lastFocus: document.activeElement });
    renderLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.lightbox__close', lightbox).focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxState.lastFocus) lightboxState.lastFocus.focus();
  }

  function stepLightbox(direction) {
    const count = lightboxState.sources.length;
    if (!count) return;
    lightboxState.index = (lightboxState.index + direction + count) % count;
    renderLightbox();
  }

  $$('[data-close]', lightbox).forEach((el) => el.addEventListener('click', closeLightbox));
  $('.lightbox__prev', lightbox).addEventListener('click', () => stepLightbox(-1));
  $('.lightbox__next', lightbox).addEventListener('click', () => stepLightbox(1));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileMenu.hidden) setMenu(false);
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
  });

  $$('[data-gallery]').forEach((gallery) => {
    const image = $('.gallery__img', gallery);
    const count = $('.gallery__count', gallery);
    const thumbs = $$('.gallery__thumbs button', gallery);
    const sources = thumbs.map((button) => $('img', button).getAttribute('src'));
    const baseAlt = image.getAttribute('alt') || 'Проект дома';
    const alts = sources.map((_, i) => `${baseAlt} — вид ${i + 1} из ${sources.length}`);
    const title = $('h3', gallery.closest('.project-card'))?.textContent.trim() || 'Наш проект';
    let index = 0;

    function show(next, animate = true) {
      index = (next + sources.length) % sources.length;
      const apply = () => {
        image.src = sources[index];
        image.alt = alts[index];
        requestAnimationFrame(() => gallery.classList.remove('is-changing'));
      };
      if (animate) {
        gallery.classList.add('is-changing');
        window.setTimeout(apply, 170);
      } else {
        apply();
      }
      count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(sources.length).padStart(2, '0')}`;
      thumbs.forEach((button, i) => button.classList.toggle('is-active', i === index));
    }

    $('.gallery__prev', gallery).addEventListener('click', () => show(index - 1));
    $('.gallery__next', gallery).addEventListener('click', () => show(index + 1));
    thumbs.forEach((button, i) => button.addEventListener('click', () => show(i)));
    const open = () => openLightbox({ sources, alts, title }, index);
    $('.gallery__open', gallery).addEventListener('click', open);
    image.addEventListener('click', open);
  });

  /* ─── Модалка кейса ─── */
  const caseModal = $('#case-modal');
  const caseTitle = $('#case-modal-title');
  const caseArea = $('#case-modal-area');
  const caseSub = $('#case-modal-sub');
  const caseImg = $('#case-modal-img');
  const caseThumbs = $('#case-modal-thumbs');
  const caseStats = $('#case-modal-stats');
  const caseTask = $('#case-modal-task');
  const caseSolution = $('#case-modal-solution');
  const caseScope = $('#case-modal-scope');
  let lastCaseFocus = null;

  function openCase(id) {
    const c = CASES[id];
    if (!c || !caseModal) return;
    lastCaseFocus = document.activeElement;
    caseArea.textContent = c.area;
    caseTitle.textContent = c.title;
    caseSub.textContent = c.meta;
    caseTask.textContent = c.task;
    caseSolution.textContent = c.solution;
    caseImg.src = c.images[0];
    caseImg.alt = c.title;
    caseStats.innerHTML = [['Площадь', c.areaSize], ['Срок', c.term], ['Бюджет', c.budget], ['Формат', c.format]]
      .map(([k,v]) => `<div class="case-stat"><small>${k}</small><strong>${v}</strong></div>`).join('');
    caseScope.innerHTML = c.scope.map((s) => `<li>${s}</li>`).join('');
    caseThumbs.innerHTML = c.images.map((src, i) => `<button type="button" class="case-thumb${i===0?' is-active':''}" data-src="${src}"><img src="${src}" alt="${c.title} — фото ${i+1}" loading="lazy"></button>`).join('');
    $$('.case-thumb', caseThumbs).forEach((btn) => btn.addEventListener('click', () => {
      $$('.case-thumb', caseThumbs).forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      caseImg.src = btn.dataset.src;
    }));
    caseModal.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = $('button[data-case-close]', caseModal);
    if (closeBtn) closeBtn.focus();
  }

  function closeCase() {
    if (!caseModal || caseModal.hidden) return;
    caseModal.hidden = true;
    if (lightbox.hidden) document.body.style.overflow = '';
    if (lastCaseFocus) lastCaseFocus.focus();
  }

  $$('[data-case-close]', caseModal || document).forEach((el) => el.addEventListener('click', closeCase));
  $$('.case-open').forEach((btn) => btn.addEventListener('click', () => openCase(btn.dataset.case)));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && caseModal && !caseModal.hidden) closeCase();
  }, { capture: true });

  /* ─── Интерактивная карта зон работ (спутник + SVG районы) ─── */
  const DISTRICTS = {
    rostov: [
      { id: 'sovetsky', name: 'Советский', desc: 'Северный район с просторными участками и удобным выездом из города.', caseId: 'rostov', works: ['Фундамент УШП', 'Каркас и кровля', 'Терраса и благоустройство'] },
      { id: 'voroshilovsky', name: 'Ворошиловский', desc: 'Центральный район: точечная застройка, реконструкции и коттеджи в тихих кварталах.', caseId: 'rostov', works: ['Реконструкция коттеджа', 'Кровля и фасад', 'Инженерные сети'] },
      { id: 'zheleznodorozhny', name: 'Железнодорожный', desc: 'Восточное направление: удобная логистика и частный сектор под застройку.', caseId: 'rostov', works: ['Проект и смета', 'Коробка дома', 'Отделка под ключ'] },
      { id: 'oktyabrsky', name: 'Октябрьский', desc: 'Развитый сектор с смешанной застройкой — дома и пристройки под ключ.', caseId: 'rostov', works: ['Пристройка к дому', 'Фасад и утепление', 'Инженерия'] },
      { id: 'pervomaysky', name: 'Первомайский', desc: 'Южное направление: семейные коттеджи и таунхаусы на крупных участках.', caseId: 'rostov', works: ['Фундамент и коробка', 'Панорамное остекление', 'Чистовая отделка'] },
      { id: 'leninsky', name: 'Ленинский', desc: 'Юго-западный сектор с устоявшейся застройкой и спокойными улицами.', caseId: 'rostov', works: ['Реконструкция дома', 'Кровля и фасад', 'Благоустройство двора'] },
      { id: 'proletarsky', name: 'Пролетарский', desc: 'Западный сектор: точечная застройка и реконструкция частных домов.', caseId: 'rostov', works: ['Усиление фундамента', 'Каркас и кровля', 'Отделка'] },
      { id: 'kirovsky', name: 'Кировский', desc: 'Северо-западное направление — компактные дома и таунхаусы в тихих кварталах.', caseId: 'rostov', works: ['Планировка дома', 'Коробка и кровля', 'Инженерные сети'] },
    ],
    aksay: [],
    taganrog: [],
  };

  const workMapEl = $('#work-map');
  if (workMapEl) {
    const mapCaseImg = $('#map-case-img');
    const mapCaseTitle = $('#map-case-title');
    const mapCaseMeta = $('#map-case-meta');
    const mapCaseText = $('#map-case-text');
    const mapCaseBtn = $('#map-case-btn');
    const mapAreaTitle = $('#map-area-title');
    const mapAreaDesc = $('#map-area-desc');
    const areaChips = $$('#map-area-chips [data-area]');
    const districtWrap = $('#map-district-chips');
    const districtContainer = $('#map-district-wrap');
    const cities = $$('.map-city[data-area]', workMapEl);
    const districtGroups = $$('.map-districts[data-city]', workMapEl);
    const allDistricts = $$('.map-district[data-district]', workMapEl);
    const mapSvg = $('#map-svg', workMapEl);
    const viewport = $('.work-map__viewport', workMapEl);
    const backBtn = $('#map-back', workMapEl);
    const modeBadge = $('#map-mode-badge', workMapEl);
    const hint = $('#map-hint', workMapEl);
    const worksWrap = $('#map-case-works');
    const SVG_W = 1400;
    const SVG_H = 700;
    // Снимок продолжен зеркальными краями: контуры городов можно центрировать,
    // даже если они находятся у границы исходного кадра.
    const EXT_LEFT = -700;
    const EXT_TOP = -200;
    const EXT_RIGHT = 2100;
    const EXT_BOTTOM = 900;
    const DEFAULT_VIEWBOX = [0, 0, SVG_W, SVG_H];
    let viewBox = [...DEFAULT_VIEWBOX];
    let viewBoxFrame = 0;
    let activeCity = null;
    let activeDistrict = null;

    function setViewBox(box) {
      viewBox = box;
      mapSvg.setAttribute('viewBox', box.join(' '));
    }

    function animateViewBox(target) {
      if (viewBoxFrame) cancelAnimationFrame(viewBoxFrame);
      if (reducedMotion) { setViewBox(target); return; }
      const from = [...viewBox];
      const start = performance.now();
      const duration = 650;
      const step = (now) => {
        const t = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        setViewBox(from.map((value, i) => value + (target[i] - value) * eased));
        if (t < 1) viewBoxFrame = requestAnimationFrame(step);
        else viewBoxFrame = 0;
      };
      viewBoxFrame = requestAnimationFrame(step);
    }

    function showPlaceholder(cityId) {
      const city = CASES[cityId] || CASES.rostov;
      mapAreaTitle.textContent = city.area;
      mapAreaDesc.textContent = 'Выберите район на карте или в списке ниже — покажем работы из портфолио.';
      mapCaseImg.classList.add('is-changing');
      mapCaseImg.src = 'assets/map/map-sat.jpg';
      mapCaseImg.alt = `Карта зоны работ: ${city.area}`;
      mapCaseImg.onload = () => mapCaseImg.classList.remove('is-changing');
      window.setTimeout(() => mapCaseImg.classList.remove('is-changing'), 450);
      mapCaseMeta.textContent = `Зоны работ · ${city.area}`;
      mapCaseTitle.textContent = 'Выберите район';
      mapCaseText.textContent = 'После выбора района здесь появится проект и список выполненных работ из портфолио.';
      mapCaseBtn.hidden = true;
      if (worksWrap) worksWrap.innerHTML = '';
    }

    function applyCase(cityId, districtId) {
      const city = CASES[cityId] || CASES.rostov;
      const district = (DISTRICTS[cityId] || []).find((d) => d.id === districtId);
      const c = CASES[district?.caseId || cityId] || city;
      if (!c) return;
      mapAreaTitle.textContent = district ? `${city.area}, ${district.name}` : city.area;
      mapAreaDesc.textContent = district ? district.desc : `Проекты и работы в зоне «${city.area}»`;
      mapCaseImg.classList.add('is-changing');
      mapCaseImg.src = c.img;
      mapCaseImg.alt = c.title;
      mapCaseImg.onload = () => mapCaseImg.classList.remove('is-changing');
      window.setTimeout(() => mapCaseImg.classList.remove('is-changing'), 450);
      mapCaseTitle.textContent = c.title;
      mapCaseMeta.textContent = `${c.area} · ${c.areaSize} · ${c.term}`;
      mapCaseText.textContent = district
        ? `Выполненные работы: ${(district.works || []).join(', ')}.`
        : c.task;
      mapCaseBtn.hidden = false;
      mapCaseBtn.dataset.case = c.id;
      if (worksWrap) {
        worksWrap.innerHTML = (district?.works || [])
          .map((work) => `<span class="work-chip">${work}</span>`)
          .join('');
      }
    }

    function zoomToCity(cityId) {
      const city = cities.find((c) => c.dataset.area === cityId);
      if (!city || !mapSvg || !viewport) return;
      const path = city.querySelector('path');
      if (!path) return;
      const box = path.getBBox();
      if (!box || box.width === 0 || box.height === 0) return;
      // Размер viewBox подстраиваем под пропорции окна, чтобы карта не растягивалась
      // и всегда заполняла вьюпорт (без пустых полей по краям).
      const ratio = Math.max(viewport.clientWidth, 1) / Math.max(viewport.clientHeight, 1);
      const pad = 26;
      let width = box.width + pad * 2;
      let height = box.height + pad * 2;
      if (width / height > ratio) height = width / ratio;
      else width = height * ratio;
      // Приближаем город сильнее при выборе.
      const minFraction = 1 / 1.7;
      const fraction = Math.max(width / SVG_W, height / SVG_H);
      if (fraction < minFraction) {
        const factor = minFraction / fraction;
        width *= factor;
        height *= factor;
      }
      width = clamp(width, 0, SVG_W);
      height = clamp(height, 0, SVG_H);
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      const x = clamp(cx - width / 2, EXT_LEFT, EXT_RIGHT - width);
      const y = clamp(cy - height / 2, EXT_TOP, EXT_BOTTOM - height);
      animateViewBox([x, y, width, height].map((n) => Math.round(n * 100) / 100));
      workMapEl.classList.add('is-zoomed');
      if (backBtn) backBtn.hidden = false;
      const hasDistricts = (DISTRICTS[cityId] || []).length > 0;
      if (modeBadge) modeBadge.textContent = hasDistricts ? 'Выберите район' : 'Зона работ';
      if (hint) hint.textContent = hasDistricts
        ? 'Карта приближена: кликните на район, чтобы увидеть работы из портфолио'
        : 'Показаны работы в выбранной зоне';
    }

    function resetZoom() {
      activeCity = null;
      activeDistrict = null;
      workMapEl.classList.remove('is-zoomed');
      if (viewBoxFrame) { cancelAnimationFrame(viewBoxFrame); viewBoxFrame = 0; }
      setViewBox([...DEFAULT_VIEWBOX]);
      if (backBtn) backBtn.hidden = true;
      if (modeBadge) modeBadge.textContent = 'Клик по городу';
      if (hint) hint.textContent = 'Выберите город, чтобы приблизить карту и увидеть районы';
      cities.forEach((c) => c.classList.remove('is-active'));
      districtGroups.forEach((g) => { g.classList.remove('is-visible'); g.style.display = 'none'; });
      allDistricts.forEach((d) => d.classList.remove('is-active'));
      if (districtContainer) districtContainer.hidden = true;
      if (districtWrap) districtWrap.innerHTML = '';
      showPlaceholder('rostov');
      areaChips.forEach((b) => { const active = b.dataset.area === 'rostov'; b.classList.toggle('is-active', active); b.setAttribute('aria-pressed', String(active)); });
      mapAreaTitle.textContent = 'Ростов-на-Дону и рядом';
      mapAreaDesc.textContent = 'Кликните на город, чтобы приблизить карту и увидеть его районы.';
    }

    function renderDistrictChips(cityId) {
      if (!districtWrap) return;
      districtWrap.innerHTML = (DISTRICTS[cityId] || []).map((d) =>
        `<button type="button" class="filter-chip" data-district="${d.id}" aria-pressed="false">${d.name}</button>`
      ).join('');
      $$('#map-district-chips [data-district]').forEach((btn) => {
        btn.addEventListener('click', () => selectDistrict(cityId, btn.dataset.district));
      });
    }

    function selectCity(cityId) {
      if (!CASES[cityId]) return;
      activeCity = cityId;
      activeDistrict = null;
      const districts = DISTRICTS[cityId] || [];
      areaChips.forEach((b) => {
        const active = b.dataset.area === cityId;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      cities.forEach((c) => c.classList.toggle('is-active', c.dataset.area === cityId));
      districtGroups.forEach((g) => {
        const on = g.dataset.city === cityId && districts.length > 0;
        g.classList.toggle('is-visible', on);
        g.style.display = on ? '' : 'none';
      });
      allDistricts.forEach((d) => d.classList.remove('is-active'));
      if (districtContainer) districtContainer.hidden = districts.length === 0;
      renderDistrictChips(cityId);
      zoomToCity(cityId);
      if (districts.length === 0) applyCase(cityId, null);
      else showPlaceholder(cityId);
    }

    function selectDistrict(cityId, districtId) {
      const district = (DISTRICTS[cityId] || []).find((d) => d.id === districtId);
      if (!district) return;
      activeDistrict = districtId;
      $$('#map-district-chips [data-district]').forEach((b) => { const active = b.dataset.district === districtId; b.classList.toggle('is-active', active); b.setAttribute('aria-pressed', String(active)); });
      allDistricts.forEach((d) => d.classList.toggle('is-active', d.dataset.district === districtId));
      applyCase(cityId, districtId);
    }

    cities.forEach((city) => {
      city.addEventListener('click', () => selectCity(city.dataset.area));
      city.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectCity(city.dataset.area); }
      });
    });
    allDistricts.forEach((d) => {
      const cityId = d.closest('.map-districts')?.dataset.city;
      d.addEventListener('click', (e) => { e.stopPropagation(); selectDistrict(cityId, d.dataset.district); });
      d.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); selectDistrict(cityId, d.dataset.district); }
      });
    });
    areaChips.forEach((b) => b.addEventListener('click', () => selectCity(b.dataset.area)));
    if (backBtn) backBtn.addEventListener('click', resetZoom);
    window.addEventListener('resize', () => { if (activeCity) zoomToCity(activeCity); });
    resetZoom();
  }

  /* ─── Квиз ─── */
  const quizSteps = [
    { q: 'Какой дом вам нужен?', options: [['Коттедж', 'Для семьи и постоянного проживания', 'Коттедж'], ['Дом', 'Просторный дом с индивидуальной планировкой', 'Дом под ключ'], ['Таунхаус', 'Компактный формат и быстрый въезд', 'Таунхаус']] },
    { q: 'Какая площадь ориентировочно?', options: [['до 120 м²', 'Компактно и функционально', 'до 120 м²'], ['120–180 м²', 'Оптимально для семьи', '120-180 м²'], ['180+ м²', 'Простор и дополнительные зоны', '180+ м²']] },
    { q: 'Какой бюджет рассматриваете?', options: [['до 7 млн ₽', 'Рациональная комплектация', 'до 7 млн ₽'], ['7–12 млн ₽', 'Баланс площади и отделки', '7-12 млн ₽'], ['12+ млн ₽', 'Максимум комфорта', '12+ млн ₽']] },
    { q: 'Когда хотите начать?', options: [['В ближайший месяц', 'Уже есть участок/план', 'в ближайший месяц'], ['Через 3–6 месяцев', 'Планируем заранее', 'через 3-6 месяцев'], ['Пока прицениваюсь', 'Нужна консультация и расчёт', 'пока прицениваюсь']] }
  ];
  const quizQuestion = $('#quiz-question');
  const quizOptions = $('#quiz-options');
  const quizStepLabel = $('#quiz-step-label');
  const quizProgress = $('#quiz-progress-fill');
  const quizBack = $('#quiz-back');
  const quizNext = $('#quiz-next');
  const quizResultTitle = $('#quiz-result-title');
  const quizResultText = $('#quiz-result-text');
  const quizSummary = $('#quiz-summary');
  const quizToForm = $('#quiz-to-form');
  const quizState = { step: 0, answers: Array(quizSteps.length).fill(null) };

  function renderQuiz() {
    if (!quizQuestion) return;
    const step = quizSteps[quizState.step];
    quizStepLabel.textContent = `Шаг ${quizState.step + 1} из ${quizSteps.length}`;
    quizProgress.style.width = `${((quizState.step + 1) / quizSteps.length) * 100}%`;
    quizQuestion.textContent = step.q;
    quizOptions.innerHTML = step.options.map(([label, desc], i) => `<button type="button" class="quiz-option${quizState.answers[quizState.step]===i?' is-active':''}" data-i="${i}">${label}<small>${desc}</small></button>`).join('');
    $$('.quiz-option', quizOptions).forEach((btn) => btn.addEventListener('click', () => { quizState.answers[quizState.step] = Number(btn.dataset.i); renderQuiz(); updateQuizResult(); }));
    quizBack.disabled = quizState.step === 0;
    quizNext.textContent = quizState.step === quizSteps.length - 1 ? 'Готово' : 'Далее';
  }
  function updateQuizResult() {
    if (!quizResultTitle) return;
    const a = quizState.answers.map((v, i) => v == null ? null : quizSteps[i].options[v]);
    const filled = a.filter(Boolean);
    quizSummary.innerHTML = filled.map((v, i) => `<div class="quiz-summary"><span>${quizSteps[i].q}</span><strong>${v[0]}</strong></div>`).join('');
    if (filled.length < quizSteps.length) {
      quizResultTitle.textContent = 'Пока собираем ответы';
      quizResultText.textContent = 'Выберите варианты, и здесь появится предварительная рекомендация по типу дома и комплектации.';
      return;
    }
    quizResultTitle.textContent = `Подходит: ${a[0][2]}`;
    quizResultText.textContent = `Площадь ${a[1][2]}, бюджет ${a[2][2]}, старт ${a[3][2]}. Мы подготовим предварительный расчёт и подскажем оптимальную комплектацию.`;
  }
  if (quizNext) quizNext.addEventListener('click', () => { if (quizState.answers[quizState.step] == null) return; if (quizState.step < quizSteps.length - 1) { quizState.step++; renderQuiz(); } else { updateQuizResult(); quizToForm?.focus(); } });
  if (quizBack) quizBack.addEventListener('click', () => { if (quizState.step > 0) { quizState.step--; renderQuiz(); } });
  if (quizToForm) quizToForm.addEventListener('click', () => {
    const a = quizState.answers.map((v, i) => v == null ? null : quizSteps[i].options[v]);
    if (a.every(Boolean)) {
      $('#type').value = a[0][2];
      $('#message').value = `Квиз: ${a[0][0]}, площадь ${a[1][0]}, бюджет ${a[2][0]}, старт ${a[3][0]}. Нужна консультация и предварительный расчёт.`;
    }
  });
  renderQuiz(); updateQuizResult();

  /* ─── Before/After ─── */
  const baRange = $('#ba-range');
  const baBefore = $('#ba-before');
  const baLine = $('#ba-line');
  if (baRange && baBefore && baLine) {
    const setBA = (v) => { baBefore.style.width = `${v}%`; baLine.style.left = `${v}%`; };
    baRange.addEventListener('input', (e) => setBA(e.target.value));
    setBA(baRange.value);
  }

  /* ─── Калькулятор стоимости ─── */
  const calcArea = $('#calc-area');
  const calcAreaValue = $('#calc-area-value');
  const calcTotal = $('#calc-total');
  const calcDetail = $('#calc-detail');
  const calcPerM2 = $('#calc-perm2');
  const calcTerm = $('#calc-term');
  const calcBreakdown = $('#calc-breakdown');
  const calcRegion = $('#calc-region');
  const calcState = { area: 120, material: 'frame', storeys: '1', finish: 'turnkey', region: 'moscow' };
  const materialData = {
    frame: { label: 'каркас', rate: 42000 },
    block: { label: 'газобетон', rate: 52000 },
    brick: { label: 'кирпич', rate: 65000 },
  };
  const regionFactor = { moscow: 1, spb: 1.08, regions: 0.88 };
  const formatMoney = (value) => `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Math.round(value))} ₽`;
  const formatShort = (value) => `${new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 }).format(value)} ₽`;

  function updateCalculator() {
    const { area, material, storeys, finish, region } = calcState;
    const rate = Math.round(materialData[material].rate * (storeys === '1' ? 1.05 : 1) * (finish === 'shell' ? 0.55 : 1) * regionFactor[region] / 1000) * 1000;
    const total = area * rate;
    const min = Number(calcArea.min);
    const max = Number(calcArea.max);

    calcAreaValue.textContent = `${area} м²`;
    calcArea.style.setProperty('--fill', `${((area - min) / (max - min)) * 100}%`);
    calcTotal.textContent = `${formatShort(total * 0.92)}–${formatShort(total * 1.08)}`;
    calcPerM2.textContent = formatMoney(rate);
    calcTerm.textContent = `${Math.round(3 + area / 90 + (storeys === '2' ? 1 : 0) + (finish === 'turnkey' ? 1 : 0))} мес.`;
    calcDetail.textContent = `${area} м² · ${materialData[material].label} · ${storeys} этаж${storeys === '1' ? '' : 'а'} · ${finish === 'turnkey' ? 'под ключ' : 'коробка'}`;

    const parts = [
      ['Фундамент', 14],
      ['Стены и перекрытия', 26],
      ['Кровля', 13],
      ['Инженерия', 18],
      ['Отделка и благоустройство', 29],
    ];
    calcBreakdown.innerHTML = parts.map(([label, percent]) => `
      <div>
        <div class="flex items-baseline justify-between gap-3 text-[12px]">
          <span class="text-ink-soft">${label}</span>
          <strong class="font-semibold">${formatMoney(total * percent / 100)}</strong>
        </div>
        <div class="calc-bar mt-1.5"><span style="width:${percent}%"></span></div>
      </div>`).join('');
  }

  calcArea.addEventListener('input', () => {
    calcState.area = Number(calcArea.value);
    updateCalculator();
  });
  calcRegion.addEventListener('change', () => {
    calcState.region = calcRegion.value;
    updateCalculator();
  });
  $$('[data-calc-group]').forEach((group) => {
    group.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-value]');
      if (!button) return;
      $$('button', group).forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      calcState[group.dataset.calcGroup] = button.dataset.value;
      updateCalculator();
    });
  });
  updateCalculator();

  $('#calc-cta').addEventListener('click', () => {
    $('#type').value = 'Дом под ключ';
    $('#message').value = `Расчёт с сайта: ${calcState.area} м², ${materialData[calcState.material].label}, ${calcState.storeys} этаж(а), ${calcState.finish === 'turnkey' ? 'под ключ' : 'коробка'}, ${calcRegion.options[calcRegion.selectedIndex].text}. Ориентировочный бюджет: ${calcTotal.textContent}.`;
  });

  /* ─── Форма обратной связи ─── */
  const form = $('#contact-form');
  const success = $('#form-success');
  const phoneInput = $('#phone');
  const consentInput = $('#consent');
  let lastLead = null;

  phoneInput.addEventListener('input', () => {
    let digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
    if (!digits) { phoneInput.value = ''; return; }
    if (digits[0] === '8') digits = `7${digits.slice(1)}`;
    if (digits[0] !== '7') digits = `7${digits.slice(0, 10)}`;
    let formatted = '+7';
    if (digits.length > 1) formatted += ` (${digits.slice(1, 4)}`;
    if (digits.length >= 4) formatted += ')';
    if (digits.length > 4) formatted += ` ${digits.slice(4, 7)}`;
    if (digits.length > 7) formatted += `-${digits.slice(7, 9)}`;
    if (digits.length > 9) formatted += `-${digits.slice(9, 11)}`;
    phoneInput.value = formatted;
  });

  function setError(name, message) {
    const input = form.elements[name];
    const error = $(`[data-error-for="${name}"]`);
    if (input) {
      input.classList.toggle('is-invalid', Boolean(message));
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    if (error) error.textContent = message || '';
  }

  function validateForm() {
    const name = form.elements['name'].value.trim();
    const email = form.elements['email'].value.trim();
    const digits = phoneInput.value.replace(/\D/g, '');
    let valid = true;

    if (name.length < 2) { setError('name', 'Укажите имя (минимум 2 символа)'); valid = false; } else setError('name', '');
    if (digits.length !== 11 || digits[0] !== '7') { setError('phone', 'Введите корректный номер телефона'); valid = false; } else setError('phone', '');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('email', 'Проверьте адрес электронной почты'); valid = false; } else setError('email', '');
    if (!consentInput.checked) { setError('consent', 'Нужно согласие на обработку данных'); valid = false; } else setError('consent', '');
    return valid;
  }

  ['name', 'phone', 'email'].forEach((name) => {
    form.elements[name].addEventListener('input', () => setError(name, ''));
  });
  consentInput.addEventListener('change', () => setError('consent', ''));

  function leadText(lead) {
    return [
      'Заявка на строительство — ТЕРРА',
      `Имя: ${lead.name}`,
      `Телефон: ${lead.phone}`,
      lead.email ? `E-mail: ${lead.email}` : '',
      `Тип проекта: ${lead.type}`,
      lead.message ? `О проекте: ${lead.message}` : '',
      `Дата: ${lead.createdAt}`,
    ].filter(Boolean).join('\n');
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm()) {
      const firstInvalid = $('.is-invalid', form);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    lastLead = {
      name: String(data.get('name')).trim(),
      phone: String(data.get('phone')).trim(),
      email: String(data.get('email')).trim(),
      type: String(data.get('type')),
      message: String(data.get('message')).trim(),
      createdAt: new Date().toLocaleString('ru-RU'),
    };

    try {
      const stored = JSON.parse(localStorage.getItem('terra_leads') || '[]');
      stored.push(lastLead);
      localStorage.setItem('terra_leads', JSON.stringify(stored.slice(-20)));
    } catch (_) {
      /* Приватный режим браузера — просто не сохраняем */
    }

    const text = leadText(lastLead);
    const mailLink = $('#mail-lead');
    mailLink.href = `mailto:hello@terra-dom.ru?subject=${encodeURIComponent('Заявка на строительство — ТЕРРА')}&body=${encodeURIComponent(text)}`;
    mailLink.dataset.body = text;

    form.hidden = true;
    success.hidden = false;
    success.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  $('#copy-lead').addEventListener('click', async (event) => {
    if (!lastLead) return;
    const button = event.currentTarget;
    const text = leadText(lastLead);
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      helper.remove();
    }
    const original = button.textContent;
    button.textContent = 'Скопировано ✓';
    window.setTimeout(() => { button.textContent = original; }, 2000);
  });

  $('#reset-form').addEventListener('click', () => {
    form.reset();
    ['name', 'phone', 'email', 'consent'].forEach((name) => setError(name, ''));
    lastLead = null;
    success.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
  });
})();
