/**
 * KOMA — Основной скрипт функциональности и интерактивных окон (Vanilla JS)
 * Включает живые 60fps-анимации окон второго блока (.PreviewSection),
 * скролл-аккордеон и 3D-окна услуг (.FeatureSection), живые превью проектов (.Card)
 * и упругие разделители (.Divider) по механике Cuberto.
 */

/* ==========================================================================
   1. ЕДИНАЯ КОНФИГУРАЦИЯ БРЕНДА (Для быстрой замены названия и контактов)
   ========================================================================== */
const SITE_CONFIG = {
  brandName: 'KOMA',
  brandShort: 'KOMA',
  brandAccent: '',
  email: 'hello@koma.studio',
  phoneUZ: '+998 (90) 000-00-00',
  cityUZ: 'Ташкент, Узбекистан',
  year: '2026'
};

document.addEventListener('DOMContentLoaded', () => {
  initBrandConfig();
  initNavbar();
  initCustomCursor();
  initScrollIndicator();
  initShowreelAnimation();
  initFeatureCards();
  initProjectCardPreviews();
  initElasticDividers();
  initClientsToggle();
  initCloudBridgeParallax();
  initFormatsHorizontalScroll();
  initShowreelModal();
  initServiceSelectorLinks();
  initLeadForm();
});

/* ==========================================================================
   2. ПРИМЕНЕНИЕ КОНФИГУРАЦИИ БРЕНДА
   ========================================================================== */
function initBrandConfig() {
  document.querySelectorAll('[data-brand="name"]').forEach((el) => {
    el.textContent = SITE_CONFIG.brandName;
  });
  document.querySelectorAll('[data-brand="short"]').forEach((el) => {
    el.textContent = SITE_CONFIG.brandShort;
  });
  document.querySelectorAll('[data-brand="accent"]').forEach((el) => {
    el.textContent = SITE_CONFIG.brandAccent;
  });
}

/* ==========================================================================
   3. ШАПКА САЙТА И МОБИЛЬНОЕ МЕНЮ (.Navbar — 1:1 механика Cuberto)
   ========================================================================== */
function initNavbar() {
  const navbar = document.querySelector('.Navbar');
  if (!navbar) return;

  const logo = navbar.querySelector('.logo');
  const navItems = Array.from(navbar.querySelectorAll('.nav'));
  const actionItems = Array.from(navbar.querySelectorAll('.action'));
  const toggleBtn = navbar.querySelector('.toggle');
  const navLinks = navbar.querySelectorAll('a[href^="#"]');
  let lastScrollY = window.scrollY;
  let isMenuOpen = false;

  // 1) Каскадное появление элементов шапки при загрузке (как tlEnter в Cuberto)
  if (logo) {
    logo.style.transform = 'scale(0)';
    logo.style.transformOrigin = 'center center';
    requestAnimationFrame(() => {
      setTimeout(() => {
        logo.style.transition = 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)';
        logo.style.transform = 'scale(1)';
        setTimeout(() => {
          logo.style.transition = '';
          logo.style.transform = '';
        }, 500);
      }, 60);
    });
  }

  const staggerEls = [...navItems, ...actionItems];
  staggerEls.forEach((el, idx) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    requestAnimationFrame(() => {
      setTimeout(() => {
        el.style.transition =
          'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        setTimeout(() => {
          el.style.transition = '';
          el.style.transform = '';
          el.style.opacity = '';
        }, 850);
      }, 90 + idx * 90);
    });
  });

  // 2) Мягкое магнитное притяжение пунктов меню и логотипа при наведении мыши (Desktop)
  if (window.matchMedia('(pointer: fine)').matches) {
    const magneticTargets = navbar.querySelectorAll('.logo, .nav__toggle, .CtaButton');
    magneticTargets.forEach((el) => {
      const strength = el.classList.contains('CtaButton') ? 0.18 : 0.24;
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
        el.style.transition = 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)';
        if (el.classList.contains('CtaButton')) {
          el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scaleX(1.02)`;
        } else {
          el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        }
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
        el.style.transform = '';
      });
    });
  }

  // 3) Открытие/закрытие мобильного меню
  function setMenuState(open) {
    isMenuOpen = open;
    navbar.classList.toggle('-open', isMenuOpen);
    document.documentElement.classList.toggle('menu-open', isMenuOpen);
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', String(isMenuOpen));
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      setMenuState(!isMenuOpen);
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (isMenuOpen) {
        setMenuState(false);
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMenuOpen) {
      setMenuState(false);
    }
  });

  // 4) Умное скрытие шапки при скролле вниз и показ стеклянной плашки при скролле вверх + подсветка активного пункта
  const sectionsMap = navItems
    .map((nav) => {
      const a = nav.querySelector('a[href^="#"]');
      if (!a) return null;
      const target = document.querySelector(a.getAttribute('href'));
      return target ? { nav, target } : null;
    })
    .filter(Boolean);

  function onScroll() {
    const currentScrollY = window.scrollY;
    navbar.classList.toggle('-fixed', currentScrollY > 20);
    navbar.classList.toggle('-visible', currentScrollY > 20 && lastScrollY > currentScrollY);
    lastScrollY = currentScrollY;

    // Активная линия под пунктом меню текущей секции
    const probeY = currentScrollY + window.innerHeight * 0.32;
    let activeItem = null;
    for (const item of sectionsMap) {
      const top = item.target.offsetTop;
      const bottom = top + item.target.offsetHeight;
      if (probeY >= top && probeY < bottom) {
        activeItem = item.nav;
        break;
      }
    }
    navItems.forEach((nav) => {
      nav.classList.toggle('-active', nav === activeItem);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ==========================================================================
   3.1. КАСТОМНЫЙ КУРСОР CUBERTO (Mouse Follower с mix-blend-mode: exclusion)
   ========================================================================== */
function initCustomCursor() {
  const cursor = document.getElementById('anim-custom-cursor');
  if (!cursor || !window.matchMedia('(pointer: fine)').matches) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let curX = mouseX;
  let curY = mouseY;
  let visible = false;

  cursor.classList.add('-hidden');

  window.addEventListener(
    'mousemove',
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        curX = mouseX;
        curY = mouseY;
        cursor.classList.remove('-hidden');
      }
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    visible = false;
    cursor.classList.add('-hidden');
  });

  const interactiveSelector = 'a, button, input, textarea, select, [role="button"]';
  document.addEventListener(
    'mouseover',
    (e) => {
      if (e.target && e.target.closest(interactiveSelector)) {
        cursor.classList.add('-pointer');
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'mouseout',
    (e) => {
      if (e.target && e.target.closest(interactiveSelector)) {
        cursor.classList.remove('-pointer');
      }
    },
    { passive: true }
  );

  function renderCursor() {
    curX += (mouseX - curX) * 0.18;
    curY += (mouseY - curY) * 0.18;
    cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
    requestAnimationFrame(renderCursor);
  }
  requestAnimationFrame(renderCursor);
}

/* ==========================================================================
   4. АНИМАЦИЯ ОКОН ВТОРОГО БЛОКА (.PreviewSection — Шоурил и 6 Bento-окон)
   ========================================================================== */
function initShowreelAnimation() {
  const section = document.querySelector('.PreviewSection');
  if (!section) return;

  const mainBox = section.querySelector('.main');
  const mediaBox = section.querySelector('.media');
  if (!mainBox || !mediaBox) return;

  // 1) Раскрытие контейнера через clip-path и scale при загрузке (как на Cuberto)
  mainBox.style.clipPath = 'inset(4% 7% round 2.8rem)';
  mainBox.style.transform = 'scale(0.94)';
  mainBox.style.transition =
    'clip-path 1.8s cubic-bezier(0.16, 1, 0.3, 1), transform 1.8s cubic-bezier(0.16, 1, 0.3, 1)';

  requestAnimationFrame(() => {
    setTimeout(() => {
      mainBox.style.clipPath = 'inset(0% 0% round 2.8rem)';
      mainBox.style.transform = 'scale(1)';
    }, 80);
  });

  // 2) Скролл-параллакс внутреннего медиа-слоя (как в PreviewSection на Cuberto)
  function updateParallax() {
    const rect = mainBox.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    if (rect.bottom < 0 || rect.top > vh) return;
    const progress = (vh - rect.top) / (vh + rect.height); // 0 .. 1
    const yShift = (progress - 0.5) * 10; // -5% .. +5%
    mediaBox.style.transform = `scale(1.06) translateY(${yShift.toFixed(2)}%)`;
  }
  updateParallax();
  window.addEventListener('scroll', updateParallax, { passive: true });

  // 3) Живой 60fps-Canvas поверх 6 окон шоурила (динамика графиков, 3D-частиц, пакетов данных и курсора)
  const canvas = document.createElement('canvas');
  canvas.className = 'showreel-canvas';
  canvas.width = 1920;
  canvas.height = 1080;
  mediaBox.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let mouseX = 960;
  let mouseY = 540;
  mainBox.addEventListener('mousemove', (e) => {
    const r = mainBox.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width) * 1920;
    mouseY = ((e.clientY - r.top) / r.height) * 1080;
  });

  // Частицы вокруг центральной 3D-сферы (Окно 5)
  const orbParticles = Array.from({ length: 28 }, (_, i) => ({
    angle: (i / 28) * Math.PI * 2,
    radiusX: 145 + (i % 3) * 28,
    radiusY: 48 + (i % 2) * 22,
    speed: 0.008 + (i % 4) * 0.003,
    size: 2.5 + (i % 3) * 1.5,
    tilt: -0.32 + (i % 2) * 0.64
  }));

  function renderShowreel(now) {
    const t = now * 0.001;
    ctx.clearRect(0, 0, 1920, 1080);

    // --- ОКНО 1 (Верхнее левое: E-Commerce UI) ---
    // Живые столбики конверсии и пульсирующий радар вокруг товара
    const w1x = 60;
    const w1y = -40;
    const pulseR = 44 + Math.sin(t * 3) * 8;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 122, 26, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(w1x + 121, w1y + 145, pulseR, 0, Math.PI * 2);
    ctx.stroke();

    // Мини-эквалайзер продаж в правом блоке Окна 1
    for (let i = 0; i < 6; i++) {
      const bh = 10 + Math.abs(Math.sin(t * 2.8 + i * 0.7)) * 22;
      ctx.fillStyle = i % 2 === 0 ? '#ff7a1a' : '#111215';
      ctx.beginPath();
      ctx.roundRect(w1x + 310 + i * 16, w1y + 172 - bh, 10, bh, 4);
      ctx.fill();
    }
    ctx.restore();

    // --- ОКНО 2 (Верхнее центральное: Тактильные контролы и телеметрия) ---
    // Живая бегущая волна графика в тёмном виджете (x: 620+465=1085, y: 5+55=60)
    ctx.save();
    ctx.beginPath();
    for (let x = 0; x <= 115; x += 5) {
      const px = 1098 + x;
      const py = 115 + Math.sin(t * 3.5 + x * 0.06) * 22 + Math.cos(t * 1.8 - x * 0.04) * 10;
      if (x === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#ffb84d';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Светящаяся точка на конце живого графика
    const endY = 115 + Math.sin(t * 3.5 + 115 * 0.06) * 22 + Math.cos(t * 1.8 - 115 * 0.04) * 10;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(1098 + 115, endY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- ОКНО 3 (Верхнее правое: AI Bot & CRM Automation) ---
    // Бегущие световые импульсы данных от AI-ядра к CRM-блокам
    ctx.save();
    const p1 = (t * 0.65) % 1;
    const p2 = (t * 0.65 + 0.5) % 1;
    // Верхняя ветка (к синему узлу CRM)
    const bx1 = 1490 + p1 * 160;
    const by1 = 125 - Math.sin(p1 * Math.PI) * 35 - p1 * 50;
    ctx.fillStyle = '#4f6ef7';
    ctx.shadowColor = '#4f6ef7';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(bx1, by1, 6, 0, Math.PI * 2);
    ctx.fill();

    // Нижняя ветка (к оранжевому узлу AI)
    const bx2 = 1490 + p2 * 160;
    const by2 = 125 + Math.sin(p2 * Math.PI) * 35 + p2 * 50;
    ctx.fillStyle = '#ff7a1a';
    ctx.shadowColor = '#ff7a1a';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(bx2, by2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- ОКНО 4 (Нижнее левое: Корпоративные системы и FinTech) ---
    // Вращающиеся орбитальные спутники вокруг сферы UZ и живой график PageSpeed
    ctx.save();
    const c4x = 236;
    const c4y = 605;
    for (let i = 0; i < 3; i++) {
      const a = t * 1.6 + (i * Math.PI * 2) / 3;
      const sx = c4x + Math.cos(a) * 90;
      const sy = c4y + Math.sin(a) * 90;
      ctx.fillStyle = i === 0 ? '#111215' : '#ff7a1a';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Живая полоса загрузки в чёрной плашке PageSpeed
    const speedW = 240 + Math.sin(t * 2.2) * 65;
    ctx.fillStyle = 'rgba(255, 184, 77, 0.85)';
    ctx.beginPath();
    ctx.roundRect(136, 1012, speedW, 5, 3);
    ctx.fill();
    ctx.restore();

    // --- ОКНО 5 (Центральная витрина: 3D-сфера и орбитальный рой частиц) ---
    ctx.save();
    const parX = (mouseX - 960) * 0.025;
    const parY = (mouseY - 540) * 0.025;
    const c5x = 950 + parX;
    const c5y = 600 + parY + Math.sin(t * 1.4) * 10;

    orbParticles.forEach((p) => {
      p.angle += p.speed;
      const lx = Math.cos(p.angle) * p.radiusX;
      const ly = Math.sin(p.angle) * p.radiusY;
      const rx = lx * Math.cos(p.tilt) - ly * Math.sin(p.tilt);
      const ry = lx * Math.sin(p.tilt) + ly * Math.cos(p.tilt);
      const alpha = 0.35 + (Math.sin(p.angle) + 1) * 0.32;

      ctx.fillStyle = `rgba(255, 122, 26, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(c5x + rx, c5y + ry, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // --- ОКНО 6 (Нижнее правое: Серверная стойка AI & Automation) ---
    // Восходящие энергетические кольца по 3D-цилиндру и живые импульсы
    ctx.save();
    const cylX = 1620;
    const scanY = 565 + ((t * 55) % 85);
    ctx.strokeStyle = 'rgba(255, 184, 77, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cylX, scanY, 95, 32, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Живые столбики активности нейросети в нижней части тёмного окна
    for (let i = 0; i < 12; i++) {
      const h = 8 + Math.abs(Math.sin(t * 4 + i * 0.5)) * 24;
      ctx.fillStyle = i % 3 === 0 ? '#ffb84d' : 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.roundRect(1495 + i * 21, 760 - h, 12, h, 4);
      ctx.fill();
    }
    ctx.restore();

    // Автономный демо-курсор интерфейса, плавно перемещающийся между окнами
    ctx.save();
    const curX = 950 + Math.cos(t * 0.7) * 520 + Math.sin(t * 0.35) * 140;
    const curY = 520 + Math.sin(t * 0.9) * 260;
    const clickWave = (t * 0.8) % 1;
    if (clickWave < 0.45) {
      ctx.strokeStyle = `rgba(255, 122, 26, ${(1 - clickWave / 0.45) * 0.6})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(curX, curY, 10 + clickWave * 55, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#111215';
    ctx.beginPath();
    ctx.arc(curX, curY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    requestAnimationFrame(renderShowreel);
  }

  requestAnimationFrame(renderShowreel);
}

/* ==========================================================================
   5. СКРОЛЛ-РАСКРЫТИЕ КАРТОЧЕК УСЛУГ (.FeatureSection — 1:1 механика Cuberto)
   Точная реализация index.astro_astro_type_script_index_0_lang.D3dz7I0X.js:
   - На мобильных (<= 767px): клик по карточке переключает класс .-active
   - На десктопе (>= 768px): замер полной высоты .items, фиксация main.style.height
     и плавный реверсивный скролл-скраббинг (scrub: 1) для карточек 02..05:
     * start: top+=${t[i].top} center+=20% (70% высоты экрана)
     * end:   top+=${t[i].bottom} center+=30% (80% высоты экрана)
     * синхронная интерполяция color (#000 -> #fff), .item__fill (#eee -> #000),
       .item__bg (opacity 0 -> 1), .item__accordion (0fr -> 1fr),
       .item__content (opacity 0 -> 1 с 0.4 до 1.0) и .item__num (opacity 0.2 -> 0.5).
   ========================================================================== */
function initFeatureCards() {
  const section = document.querySelector('.FeatureSection');
  if (!section) return;

  const mainEl = section.querySelector('.main');
  const itemsEl = section.querySelector('.items');
  const itemEls = Array.from(section.querySelectorAll('.item'));
  if (!mainEl || !itemsEl || !itemEls.length) return;

  // Кривая GSAP power1.out (дефолтный easing в таймлайне Cuberto)
  const power1Out = (x) => 1 - (1 - x) * (1 - x);
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  const cards = itemEls.map((el) => ({
    el,
    fill: el.querySelector('.item__fill'),
    bg: el.querySelector('.item__bg'),
    content: el.querySelector('.item__content'),
    accordion: el.querySelector('.item__accordion'),
    num: el.querySelector('.item__num'),
    top: 0,
    bottom: 0,
    targetP: 0,
    currentP: 0
  }));

  function clearDesktopInlineStyles() {
    mainEl.style.removeProperty('height');
    cards.forEach((c, idx) => {
      if (idx === 0) return;
      c.el.style.removeProperty('color');
      if (c.fill) c.fill.style.removeProperty('background');
      if (c.bg) c.bg.style.removeProperty('opacity');
      if (c.accordion) c.accordion.style.removeProperty('grid-template-rows');
      if (c.content) c.content.style.removeProperty('opacity');
      if (c.num) c.num.style.removeProperty('opacity');
    });
  }

  function renderCardProgress(card, p) {
    const eased = power1Out(p);
    const cVal = Math.round(255 * eased);
    const bgVal = Math.round(238 * (1 - eased));

    card.el.style.color = `rgb(${cVal}, ${cVal}, ${cVal})`;
    if (card.fill) {
      card.fill.style.background = `rgb(${bgVal}, ${bgVal}, ${bgVal})`;
    }
    if (card.bg) {
      card.bg.style.opacity = p.toFixed(4);
    }
    if (card.accordion) {
      card.accordion.style.gridTemplateRows = `${p.toFixed(4)}fr`;
    }
    if (card.content) {
      const contentRaw = p <= 0.4 ? 0 : Math.min(1, (p - 0.4) / 0.6);
      card.content.style.opacity = power1Out(contentRaw).toFixed(4);
    }
    if (card.num) {
      card.num.style.opacity = (0.2 + 0.3 * eased).toFixed(4);
    }
  }

  function computeTargetProgress(card, mainDocTop, vh, scrollY) {
    const startScroll = mainDocTop + card.top - vh * 0.7;
    const endScroll = mainDocTop + card.bottom - vh * 0.8;
    const span = Math.max(1, endScroll - startScroll);
    return clamp((scrollY - startScroll) / span, 0, 1);
  }

  let wasMobile = window.innerWidth < 768;

  function measureDesktopBounds(snapImmediately) {
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      clearDesktopInlineStyles();
      wasMobile = true;
      return;
    }

    if (wasMobile) {
      wasMobile = false;
      cards.forEach((c, idx) => {
        if (idx === 0) c.el.classList.add('-active');
        else c.el.classList.remove('-active');
      });
    }

    // Временно сбрасываем инлайн-стили, чтобы замерить полную высоту раскрытых карточек (1fr в CSS)
    clearDesktopInlineStyles();

    const itemsRect = itemsEl.getBoundingClientRect();
    cards.forEach((c) => {
      const r = c.el.getBoundingClientRect();
      c.top = r.top - itemsRect.top;
      c.bottom = r.bottom - itemsRect.top;
    });

    mainEl.style.height = `${itemsRect.height}px`;

    const scrollY = window.scrollY;
    const vh = window.innerHeight || 800;
    const mainDocTop = mainEl.getBoundingClientRect().top + scrollY;

    cards.forEach((c, idx) => {
      if (idx === 0) return;
      c.targetP = computeTargetProgress(c, mainDocTop, vh, scrollY);
      if (snapImmediately) {
        c.currentP = c.targetP;
      }
      renderCardProgress(c, c.currentP);
    });
  }

  // На мобильных (<= 767px) переключение по клику, как в Cuberto
  cards.forEach((c) => {
    c.el.addEventListener('click', (e) => {
      if (window.innerWidth >= 768) return;
      if (e.target && e.target.closest('a')) return;
      c.el.classList.toggle('-active');
    });
  });

  function updateTargetsOnScroll() {
    if (window.innerWidth < 768) return;
    const scrollY = window.scrollY;
    const vh = window.innerHeight || 800;
    const mainDocTop = mainEl.getBoundingClientRect().top + scrollY;

    cards.forEach((c, idx) => {
      if (idx === 0) return;
      c.targetP = computeTargetProgress(c, mainDocTop, vh, scrollY);
    });
  }

  // Плавный цикл интерполяции scrub: 1 (60fps)
  function tickScrub() {
    if (window.innerWidth >= 768) {
      cards.forEach((c, idx) => {
        if (idx === 0) return;
        const diff = c.targetP - c.currentP;
        if (Math.abs(diff) > 0.0005) {
          c.currentP += diff * 0.11;
          renderCardProgress(c, c.currentP);
        } else if (c.currentP !== c.targetP) {
          c.currentP = c.targetP;
          renderCardProgress(c, c.currentP);
        }
      });
    }
    requestAnimationFrame(tickScrub);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureDesktopBounds(true);
    });
  }
  measureDesktopBounds(true);

  window.addEventListener('scroll', updateTargetsOnScroll, { passive: true });
  window.addEventListener('resize', () => measureDesktopBounds(false));
  requestAnimationFrame(tickScrub);
}

/* ==========================================================================
   6. ЖИВЫЕ 60FPS-ПРЕВЬЮ В ОКНАХ ПРОЕКТОВ (.Card — Витрина решений)
   ========================================================================== */
function initProjectCardPreviews() {
  const cards = document.querySelectorAll('.Card');
  if (!cards.length) return;

  const accents = [
    'rgba(249, 238, 22, 0.22)',
    'rgba(165, 228, 190, 0.24)',
    'rgba(112, 184, 255, 0.26)'
  ];

  cards.forEach((card, index) => {
    const videoSlot = card.querySelector('.preview__media.-video');
    if (!videoSlot) return;

    const canvas = document.createElement('canvas');
    canvas.width = 500;
    canvas.height = 675;
    videoSlot.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const glowColor = accents[index % accents.length];
    let isHovered = false;
    let mouseX = 250;
    let mouseY = 337;

    card.addEventListener('mouseenter', () => {
      isHovered = true;
    });
    card.addEventListener('mouseleave', () => {
      isHovered = false;
      ctx.clearRect(0, 0, 500, 675);
    });
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 500;
      mouseY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 675;
      if (!isHovered) return;
      ctx.clearRect(0, 0, 500, 675);
      const grad = ctx.createRadialGradient(mouseX, mouseY, 10, mouseX, mouseY, 220);
      grad.addColorStop(0, glowColor);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 500, 675);
    });
  });
}

/* ==========================================================================
   7. УПРУГАЯ SVG-СТРУНА РАЗДЕЛИТЕЛЕЙ (.Divider — как на Cuberto)
   ========================================================================== */
function initElasticDividers() {
  const dividers = document.querySelectorAll('.Divider');
  if (!dividers.length) return;

  dividers.forEach((el) => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    const path = document.createElementNS(svgNS, 'path');
    svg.appendChild(path);
    el.style.background = 'transparent';
    el.style.opacity = '0.28';
    el.appendChild(svg);

    let width = el.offsetWidth || 1200;
    let targetX = width / 2;
    let targetY = 100;
    let currentX = width / 2;
    let currentY = 100;
    let vy = 0;
    let isPulling = false;

    function updatePath() {
      width = el.offsetWidth || 1200;
      if (!isPulling) {
        const force = (100 - currentY) * 0.14;
        vy = (vy + force) * 0.82;
        currentY += vy;
        currentX += (width / 2 - currentX) * 0.12;
      } else {
        currentX += (targetX - currentX) * 0.35;
        currentY += (targetY - currentY) * 0.35;
      }
      path.setAttribute('d', `M0,100 Q${currentX.toFixed(1)},${currentY.toFixed(1)} ${width},100`);
      if (isPulling || Math.abs(100 - currentY) > 0.2 || Math.abs(vy) > 0.2) {
        requestAnimationFrame(updatePath);
      } else {
        currentY = 100;
        path.setAttribute('d', `M0,100 Q${width / 2},100 ${width},100`);
      }
    }

    path.setAttribute('d', `M0,100 Q${width / 2},100 ${width},100`);

    el.addEventListener('mousemove', (e) => {
      const rect = svg.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      targetY = 100 + (relY - 100) * 1.45;
      if (!isPulling) {
        isPulling = true;
        requestAnimationFrame(updatePath);
      }
    });

    el.addEventListener('mouseleave', () => {
      isPulling = false;
      requestAnimationFrame(updatePath);
    });

    window.addEventListener('resize', () => {
      width = el.offsetWidth || 1200;
      path.setAttribute('d', `M0,100 Q${width / 2},100 ${width},100`);
    });
  });
}

/* ==========================================================================
   8. РАСКРЫТИЕ ВСЕХ ЛОГОТИПОВ КЛИЕНТОВ (#toggle-all-clients)
   ========================================================================== */
function initClientsToggle() {
  const btn = document.getElementById('toggle-all-clients');
  const grid = document.getElementById('anim-tech-grid');
  if (!btn || !grid) return;

  const titleSpan = btn.querySelector('.title span');
  let expanded = false;

  btn.addEventListener('click', () => {
    expanded = !expanded;
    grid.classList.toggle('-expanded', expanded);
    const label = expanded ? 'Свернуть список клиентов' : 'Показать всех клиентов (39)';
    if (titleSpan) {
      titleSpan.textContent = label;
      titleSpan.setAttribute('data-text', label);
    }
  });
}

/* ==========================================================================
   9. МОДАЛЬНОЕ ОКНО ШОУРИЛА (#anim-showreel-modal)
   ========================================================================== */
function initShowreelModal() {
  const modal = document.getElementById('anim-showreel-modal');
  if (!modal) return;

  const openers = document.querySelectorAll('[data-modal-open="#anim-showreel-modal"]');
  const closeBtn = modal.querySelector('.ShowreelModal__close');

  openers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      if (typeof modal.showModal === 'function') {
        modal.showModal();
      } else {
        modal.setAttribute('open', 'open');
      }
    });
  });

  function closeModal() {
    if (typeof modal.close === 'function') {
      modal.close();
    } else {
      modal.removeAttribute('open');
    }
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });
}

/* ==========================================================================
   9. ВЫБОР УСЛУГИ ПРИ КЛИКЕ НА КНОПКИ В КАРТОЧКАХ
   ========================================================================== */
function initServiceSelectorLinks() {
  const serviceTriggers = document.querySelectorAll('[data-select-service]');
  if (!serviceTriggers.length) return;

  serviceTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceValue = btn.getAttribute('data-select-service');
      if (serviceValue) {
        const radio = document.querySelector(
          `#lead-form input[name="service_type"][value="${serviceValue}"]`
        );
        if (radio) {
          radio.checked = true;
        }
      }

      const noteValue = btn.getAttribute('data-select-note');
      if (noteValue) {
        const msgField = document.getElementById('client_message');
        if (msgField && (!msgField.value.trim() || msgField.dataset.autofilled === 'true')) {
          msgField.value = noteValue;
          msgField.dataset.autofilled = 'true';
        }
      }
    });
  });

  const msgField = document.getElementById('client_message');
  if (msgField) {
    msgField.addEventListener('input', () => {
      msgField.dataset.autofilled = 'false';
    });
  }
}

/* ==========================================================================
   10. ОБРАБОТКА КОММЕРЧЕСКОЙ ФОРМЫ ЗАЯВКИ (Честный статус без фейковой отправки)
   ========================================================================== */
function initLeadForm() {
  const form = document.getElementById('lead-form');
  const statusBox = document.getElementById('lead-form-status');
  if (!form || !statusBox) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const service = formData.get('service_type') || 'Не выбрана';
    const name = (formData.get('client_name') || '').toString().trim();
    const contact = (formData.get('client_contact') || '').toString().trim();
    const region = (formData.get('client_region') || '').toString().trim();

    statusBox.classList.add('is-visible');
    statusBox.innerHTML = `
      <strong>Форма находится в режиме статической вёрстки (обработчик ещё не подключён).</strong><br>
      Данные вашей заявки проверены на стороне браузера (Услуга: <em>${escapeHtml(String(service))}</em>, Имя: <em>${escapeHtml(name || '—')}</em>, Контакт: <em>${escapeHtml(contact || '—')}</em>, Регион: <em>${escapeHtml(region || '—')}</em>), но <strong>не были отправлены</strong> на сервер.<br><br>
      <strong>Что требуется для подключения отправки на хостинге:</strong>
      1) Указать URL обработчика в атрибуте <code>action="send.php"</code> (или подключить отправку в Telegram Bot API / amoCRM / Bitrix24 webhook).
      2) До подключения обработчика свяжитесь с нами напрямую через кнопки <strong>Telegram / WhatsApp / Email</strong> ниже.
    `;
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ==========================================================================
   11. ИНДИКАТОР СКРОЛЛА В СТИЛЕ ERA RESIDENCE (.EraScroll + .ScrollTopBar)
   ========================================================================== */
function initScrollIndicator() {
  const topBar = document.getElementById('anim-scroll-top-bar');
  const topFill = topBar ? topBar.querySelector('.ScrollTopBar__fill') : null;
  const hud = document.getElementById('anim-scroll-hud');
  if (!topBar && !hud) return;

  const ringSvg = hud ? hud.querySelector('.EraScroll__ring') : null;
  const barEl = hud ? hud.querySelector('[data-era-bar]') : null;
  const countEl = hud ? hud.querySelector('[data-era-label]') : null;
  const downBtn = hud ? hud.querySelector('.EraScroll__down') : null;

  // Секции с собственным непрозрачным фоном в порядке наложения (DOM paint order)
  const themedSections = [
    { el: document.getElementById('projects'), dark: true },
    { el: document.getElementById('standards'), dark: false },
    { el: document.getElementById('formats'), dark: true },
    { el: document.getElementById('faq'), dark: true },
    { el: document.getElementById('contact-form'), dark: true },
    { el: document.querySelector('.Footer'), dark: true }
  ].filter((item) => Boolean(item.el));

  const prefersReducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  let targetP = 0;
  let currentP = 0;
  let progressRafId = null;

  // Физика вращения кругового текста DIGITAL COMPANY (как на era-residence.com)
  const BASE_SPIN_SPEED = 28; // градусов в секунду
  let spinDir = 1;
  let targetSpinSpeed = BASE_SPIN_SPEED;
  let currentSpinSpeed = BASE_SPIN_SPEED;
  let ringRotation = 0;
  let lastFrameTime = performance.now();
  let lastScrollY = window.scrollY || window.pageYOffset || 0;
  let lastScrollTime = performance.now();
  let spinDecayTimer = null;

  function isViewportYOnDark(viewportY) {
    for (let i = themedSections.length - 1; i >= 0; i -= 1) {
      const sec = themedSections[i];
      const fillEl = sec.el.querySelector(':scope > .fill') || sec.el;
      const r = fillEl.getBoundingClientRect();
      if (viewportY >= r.top + 6 && viewportY <= r.bottom) {
        return sec.dark;
      }
    }
    return false;
  }

  function updateThemes() {
    if (topBar && window.innerWidth < 1024) {
      topBar.classList.toggle('-on-dark', isViewportYOnDark(4));
    }
  }

  function applyProgress(p) {
    const clamped = Math.min(1, Math.max(0, p));
    const pctFloat = (clamped * 100).toFixed(3);
    const pctInt = Math.round(clamped * 100);

    if (topFill) {
      topFill.style.transform = `scaleX(${clamped.toFixed(4)})`;
    }
    if (barEl) {
      barEl.style.setProperty('--era-progress', `${pctFloat}%`);
      barEl.setAttribute('aria-valuenow', String(pctInt));
    }
    if (countEl) {
      countEl.textContent = String(pctInt).padStart(2, '0');
    }
  }

  function tickProgress() {
    const diff = targetP - currentP;
    if (Math.abs(diff) > 0.0004) {
      currentP += diff * 0.22;
      applyProgress(currentP);
      progressRafId = requestAnimationFrame(tickProgress);
    } else {
      currentP = targetP;
      applyProgress(currentP);
      progressRafId = null;
    }
  }

  function updateMetrics() {
    const now = performance.now();
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    const winHeight = window.innerHeight || 1;
    const maxScroll = Math.max(1, docHeight - winHeight);
    targetP = Math.min(1, Math.max(0, scrollY / maxScroll));

    // Реакция скорости и направления вращения кольца на скорость скролла
    const dy = scrollY - lastScrollY;
    const dtMs = Math.max(8, now - lastScrollTime);
    if (Math.abs(dy) > 0.5) {
      spinDir = dy > 0 ? 1 : -1;
      const velPxPerSec = Math.abs(dy) / (dtMs / 1000);
      const boost = Math.min(280, velPxPerSec * 0.11);
      targetSpinSpeed = spinDir * (BASE_SPIN_SPEED + boost);

      clearTimeout(spinDecayTimer);
      spinDecayTimer = setTimeout(() => {
        targetSpinSpeed = spinDir * BASE_SPIN_SPEED;
      }, 110);
    }
    lastScrollY = scrollY;
    lastScrollTime = now;

    if (hud) {
      const atTop = scrollY < 60;
      const atEnd = targetP >= 0.96 && !atTop;
      hud.classList.toggle('-at-top', atTop);
      hud.classList.toggle('-at-end', atEnd);

      if (downBtn) {
        downBtn.setAttribute(
          'aria-label',
          atEnd ? 'Наверх страницы' : 'Прокрутить вниз'
        );
      }
    }

    updateThemes();

    if (!progressRafId) {
      progressRafId = requestAnimationFrame(tickProgress);
    }
  }

  // Непрерывный 60fps-цикл вращения круговой надписи DIGITAL COMPANY
  function spinLoop(now) {
    const dt = Math.min(0.1, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (ringSvg && !prefersReducedMotion && window.innerWidth >= 1024 && !document.hidden) {
      const blend = 1 - Math.exp(-dt * 7.5);
      currentSpinSpeed += (targetSpinSpeed - currentSpinSpeed) * blend;
      ringRotation = (ringRotation + currentSpinSpeed * dt) % 360;
      ringSvg.style.transform = `rotate(${ringRotation.toFixed(2)}deg)`;
    }

    requestAnimationFrame(spinLoop);
  }

  if (ringSvg && !prefersReducedMotion) {
    requestAnimationFrame((t) => {
      lastFrameTime = t;
      requestAnimationFrame(spinLoop);
    });
  }

  // Перетаскивание и клик по вертикальной шкале 00–100 (как на era-residence.com)
  if (barEl) {
    let isDragging = false;

    const scrollToBarPointer = (clientY, smooth) => {
      const rect = barEl.getBoundingClientRect();
      if (!rect.height) return;
      const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      const maxScroll = Math.max(
        0,
        Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) -
          window.innerHeight
      );
      window.scrollTo({
        top: ratio * maxScroll,
        behavior: smooth ? 'smooth' : 'auto'
      });
    };

    barEl.addEventListener('pointerdown', (e) => {
      isDragging = true;
      barEl.classList.add('is-dragging');
      if (barEl.setPointerCapture) {
        try {
          barEl.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      scrollToBarPointer(e.clientY, false);
    });

    barEl.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      scrollToBarPointer(e.clientY, false);
    });

    const stopDragging = (e) => {
      if (!isDragging) return;
      isDragging = false;
      barEl.classList.remove('is-dragging');
      if (e && barEl.releasePointerCapture) {
        try {
          barEl.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
    };

    barEl.addEventListener('pointerup', stopDragging);
    barEl.addEventListener('pointercancel', stopDragging);

    barEl.addEventListener('keydown', (e) => {
      const maxScroll = Math.max(
        0,
        Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) -
          window.innerHeight
      );
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        window.scrollBy({ top: window.innerHeight * 0.25, behavior: 'smooth' });
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        window.scrollBy({ top: -window.innerHeight * 0.25, behavior: 'smooth' });
      } else if (e.key === 'Home') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (e.key === 'End') {
        e.preventDefault();
        window.scrollTo({ top: maxScroll, behavior: 'smooth' });
      }
    });
  }

  // Клик по нижнему указателю SCROLL: листает вниз (или наверх в самом конце страницы)
  if (downBtn) {
    downBtn.addEventListener('click', () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      if (targetP >= 0.95 && scrollY > 100) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (scrollY < 80) {
        const nextSection =
          document.getElementById('showreel') || document.getElementById('services');
        if (nextSection) {
          nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
        }
      } else {
        window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
      }
    });
  }

  window.addEventListener('scroll', updateMetrics, { passive: true });
  window.addEventListener('resize', updateMetrics);
  updateMetrics();
}

/* ==========================================================================
   11.5. ПАРАЛЛАКС ПЕРЕХОДА С ЧЁРНЫМИ ТУЧАМИ (.CloudBridge)
   ========================================================================== */
function initCloudBridgeParallax() {
  const bridge = document.querySelector('[data-cloud-bridge]');
  if (!bridge) return;
  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const layers = Array.from(bridge.querySelectorAll('[data-cloud-parallax]')).map(
    (el) => ({
      el,
      shift: parseFloat(el.getAttribute('data-cloud-parallax') || '0')
    })
  );
  if (!layers.length) return;

  function updateCloudParallax() {
    const rect = bridge.getBoundingClientRect();
    const winH = window.innerHeight || 1;
    if (rect.bottom < -120 || rect.top > winH + 120) return;

    // От 0 (внизу экрана) до 1 (вверху экрана)
    const p = Math.min(1, Math.max(0, 1 - rect.top / winH));
    for (const layer of layers) {
      const y = (p - 0.5) * 2 * layer.shift;
      layer.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    }
  }

  window.addEventListener('scroll', updateCloudParallax, { passive: true });
  window.addEventListener('resize', updateCloudParallax);
  updateCloudParallax();
}

/* ==========================================================================
   12. ГОРИЗОНТАЛЬНЫЙ ПИН-СКРОЛЛ БЛОКА «ИНСТРУМЕНТЫ РОСТА» (#formats)
   ========================================================================== */
function initFormatsHorizontalScroll() {
  const pinEl = document.querySelector('[data-formats-pin]');
  const stickyEl = document.querySelector('[data-formats-sticky]');
  const viewportEl = document.querySelector('[data-formats-viewport]');
  const trackEl = document.querySelector('[data-formats-track]');
  if (!pinEl || !stickyEl || !viewportEl || !trackEl) return;

  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const cards = Array.from(trackEl.querySelectorAll('.entry'));
  const totalCards = cards.length || 1;
  const counterEl = pinEl.querySelector('[data-formats-counter]');
  const progressFill = pinEl.querySelector('[data-formats-progress]');
  const prevBtn = pinEl.querySelector('[data-formats-prev]');
  const nextBtn = pinEl.querySelector('[data-formats-next]');

  let maxTranslate = 0;
  let targetX = 0;
  let currentX = 0;
  let targetProgress = 0;
  let rafId = null;
  let activeIndex = 0;

  const HOLD_START = 0.04;
  const HOLD_END = 0.96;

  function formatCounter(idx) {
    const cur = String(idx + 1).padStart(2, '0');
    const tot = String(totalCards).padStart(2, '0');
    return `${cur} / ${tot}`;
  }

  function recalcLayout() {
    const viewW = viewportEl.clientWidth || window.innerWidth;
    const trackW = trackEl.scrollWidth;
    maxTranslate = Math.max(0, trackW - viewW);

    const stickyH = stickyEl.offsetHeight || window.innerHeight;
    // Длина вертикального хода страницы = высота экрана + горизонтальный путь с мягким буфером
    const runwayH = Math.round(stickyH + maxTranslate * 1.06 + 160);
    pinEl.style.height = `${runwayH}px`;

    onScrollUpdate(true);
  }

  function renderFrame() {
    const diff = targetX - currentX;
    if (Math.abs(diff) > 0.25) {
      currentX += diff * 0.2;
      trackEl.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
      rafId = requestAnimationFrame(renderFrame);
    } else {
      currentX = targetX;
      trackEl.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
      rafId = null;
    }

    const p = maxTranslate > 0 ? currentX / maxTranslate : targetProgress;
    if (progressFill) {
      progressFill.style.transform = `scaleX(${Math.min(1, Math.max(0, p)).toFixed(4)})`;
    }

    const idx = Math.min(
      totalCards - 1,
      Math.max(0, Math.round(p * (totalCards - 1)))
    );
    if (idx !== activeIndex) {
      activeIndex = idx;
      if (counterEl) {
        counterEl.textContent = formatCounter(activeIndex);
      }
    }
    if (prevBtn) prevBtn.disabled = p <= 0.01;
    if (nextBtn) nextBtn.disabled = p >= 0.99;
  }

  function onScrollUpdate(immediate) {
    const rect = pinEl.getBoundingClientRect();
    const stickyH = stickyEl.offsetHeight || window.innerHeight;
    const scrollable = Math.max(1, pinEl.offsetHeight - stickyH);

    const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
    if (raw <= HOLD_START) {
      targetProgress = 0;
    } else if (raw >= HOLD_END) {
      targetProgress = 1;
    } else {
      targetProgress = (raw - HOLD_START) / (HOLD_END - HOLD_START);
    }

    targetX = targetProgress * maxTranslate;

    if (immediate) {
      currentX = targetX;
      trackEl.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
      if (progressFill) {
        progressFill.style.transform = `scaleX(${targetProgress.toFixed(4)})`;
      }
      activeIndex = Math.min(
        totalCards - 1,
        Math.max(0, Math.round(targetProgress * (totalCards - 1)))
      );
      if (counterEl) {
        counterEl.textContent = formatCounter(activeIndex);
      }
      if (prevBtn) prevBtn.disabled = targetProgress <= 0.01;
      if (nextBtn) nextBtn.disabled = targetProgress >= 0.99;
      return;
    }

    if (!rafId) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function scrollToCardIndex(nextIdx) {
    const clampedIdx = Math.min(totalCards - 1, Math.max(0, nextIdx));
    const desiredTrackP =
      totalCards > 1 ? clampedIdx / (totalCards - 1) : 0;
    const desiredRaw =
      HOLD_START + desiredTrackP * (HOLD_END - HOLD_START);

    const scrollY = window.scrollY || window.pageYOffset || 0;
    const pinTopAbs = pinEl.getBoundingClientRect().top + scrollY;
    const stickyH = stickyEl.offsetHeight || window.innerHeight;
    const scrollable = Math.max(1, pinEl.offsetHeight - stickyH);

    window.scrollTo({
      top: pinTopAbs + desiredRaw * scrollable,
      behavior: 'smooth'
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      scrollToCardIndex(activeIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      scrollToCardIndex(activeIndex + 1);
    });
  }

  if (counterEl) {
    counterEl.textContent = formatCounter(0);
  }

  window.addEventListener('scroll', () => onScrollUpdate(false), { passive: true });
  window.addEventListener('resize', recalcLayout);
  window.addEventListener('load', recalcLayout);

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => recalcLayout());
    ro.observe(trackEl);
  }

  recalcLayout();
}
