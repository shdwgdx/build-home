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
    ['#story', '#approach', '#projects', '#reviews', '#calculator', '#contact'].forEach((id) => {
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
  const filterButtons = $$('.filter-chip');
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
    const title = $('.project-card h3', gallery.closest('.project-card'))?.textContent.trim() || 'Наш проект';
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
