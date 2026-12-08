/* =========================================================
   Fênix Academia · orquestração da página
   Three.js (cena) + GSAP/ScrollTrigger (timelines) + Lenis (scroll)
   ========================================================= */
import { createPhoenixScene } from './scene.js';

/* ---------- Configuração (troque aqui) ----------
   Cliente real. Só entra contato confirmado; o resto fica vazio até a academia passar. */
const CONFIG = {
  business: 'Fênix Academia',
  instagram: 'https://www.instagram.com/academiafenix_ce/',
  // Direct do Instagram (confirmado: perfil @academiafenix_ce)
  dm: 'https://ig.me/m/academiafenix_ce',
  // PENDENTE: WhatsApp com DDI + DDD, só dígitos (ex.: 5588999990000). Vazio = botões de WhatsApp escondidos.
  whatsapp: '',
  // PENDENTE: horários de funcionamento (ex.: 'Seg a sex, 5h às 22h · Sáb, 7h às 12h'). Vazio = "confirme com a equipe".
  hours: '',
  address: 'Rua 27 de Dezembro, 520, Hidrolândia - CE, 62270-000',
  // PENDENTE: fotos reais em assets/fotos/ (musculacao.jpg, funcional.jpg, desafio.jpg, aulao.jpg). false = arte de fallback.
  photos: false,
  // true mostra o aviso de depoimentos ilustrativos.
  demo: true,
};

const { gsap, ScrollTrigger, Lenis } = window;
const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 768px)').matches;
const lowPower = (navigator.hardwareConcurrency || 8) <= 4;

const cleanups = [];
const on = (target, type, fn, opts) => {
  target.addEventListener(type, fn, opts);
  cleanups.push(() => target.removeEventListener(type, fn, opts));
};

/* ---------- Conteúdo vindo do CONFIG ---------- */
root.classList.toggle('is-demo', CONFIG.demo);
root.classList.toggle('reduced', reducedMotion);
document.getElementById('year').textContent = new Date().getFullYear();

const hasWhats = /^\d{12,13}$/.test(CONFIG.whatsapp);
const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

// botões "Quero treinar": WhatsApp quando houver, senão o direct do Instagram
document.querySelectorAll('[data-contact]').forEach((a) => {
  a.href = hasWhats ? waLink(a.dataset.msg) : CONFIG.dm;
  a.target = '_blank';
  a.rel = 'noopener';
});
document.querySelectorAll('[data-wa]').forEach((a) => {
  if (hasWhats) a.href = waLink('Olá! Vim pelo site e quero saber mais sobre a Fênix Academia.');
  else a.remove();
});
// com WhatsApp, o direct vira opção secundária
if (hasWhats) document.querySelectorAll('[data-dm]').forEach((a) => a.classList.replace('btn--fire', 'btn--ghost'));
const floatBtn = document.querySelector('[data-float]');
if (hasWhats) {
  floatBtn.href = waLink('Olá! Vim pelo site e quero saber mais sobre a Fênix Academia.');
  floatBtn.setAttribute('aria-label', 'Chamar a Fênix Academia no WhatsApp');
  floatBtn.querySelector('use').setAttribute('href', '#i-wa');
}
document.querySelectorAll('[data-ig]').forEach((a) => { a.href = CONFIG.instagram; });

if (CONFIG.hours) {
  document.querySelectorAll('[data-hours]').forEach((el) => { el.textContent = CONFIG.hours; });
  document.querySelectorAll('[data-hours-answer]').forEach((el) => { el.textContent = `${CONFIG.hours}. Em feriados, confira os avisos no Instagram.`; });
}

// fotos: só carregam se existirem; senão fica a arte da fênix
if (CONFIG.photos) {
  document.querySelectorAll('.shot img[data-src]').forEach((img) => {
    img.decoding = 'async';
    img.loading = 'lazy';
    img.onload = () => img.closest('.shot').classList.add('has-img');
    img.onerror = () => img.remove();
    img.src = img.dataset.src;
  });
} else {
  document.querySelectorAll('.shot img[data-src]').forEach((img) => img.remove());
}

/* ---------- Planos: troca a forma de pagamento ---------- */
const pay = document.querySelector('.pay');
const payBtns = [...pay.querySelectorAll('button')];
const prices = [...document.querySelectorAll('[data-price]')];
const setPay = (i, focus = false) => {
  payBtns.forEach((b, j) => {
    b.setAttribute('aria-checked', String(i === j));
    b.tabIndex = i === j ? 0 : -1;
  });
  pay.dataset.i = i;
  if (focus) payBtns[i].focus();
  const key = payBtns[i].dataset.pay;
  prices.forEach((el) => {
    const to = Number(el.dataset[key]);
    if (gsap && !reducedMotion) {
      const obj = { v: Number(el.textContent) };
      gsap.to(obj, { v: to, duration: 0.6, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(obj.v); } });
    } else el.textContent = to;
  });
};
payBtns.forEach((b, i) => {
  on(b, 'click', () => setPay(i));
  on(b, 'keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setPay((i + 1) % 3, true); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setPay((i + 2) % 3, true); }
  });
});
setPay(1);

/* ---------- Mapa: só carrega o iframe perto da seção ---------- */
const mapBox = document.querySelector('.map');
const mapFrame = mapBox.querySelector('iframe');
const mapIo = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  mapFrame.src = mapFrame.dataset.mapSrc;
  mapFrame.addEventListener('load', () => mapBox.classList.add('is-loaded'), { once: true });
  mapIo.disconnect();
}, { rootMargin: '400px' });
mapIo.observe(mapBox);
cleanups.push(() => mapIo.disconnect());

/* ---------- Header e botão flutuante ---------- */
const header = document.querySelector('.site-header');
const hero = document.getElementById('topo');
const cta = document.getElementById('endereco');
const onScrollUi = () => {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 40);
  // aparece depois do hero e some no CTA final, onde os botões já estão na tela
  const r = cta.getBoundingClientRect();
  const inCta = r.top < window.innerHeight * 0.6 && r.bottom > 0;
  floatBtn.classList.toggle('is-hidden', y < hero.offsetHeight - window.innerHeight * 0.5 || inCta);
};
onScrollUi();
on(window, 'scroll', onScrollUi, { passive: true });

/* ---------- Lema Foque · Treine · Supere ---------- */
const mottoItems = [...document.querySelectorAll('.motto li')];
const updateMotto = (p) => {
  const steps = [0.08, 0.38, 0.62];
  mottoItems.forEach((li, i) => li.classList.toggle('is-on', p >= steps[i]));
};

/* ---------- Cena 3D ---------- */
const canvas = document.getElementById('scene');
let scene = null;
try {
  scene = createPhoenixScene(canvas, { mobile: isMobile, lowPower, reducedMotion });
} catch (err) {
  console.warn('WebGL indisponível, usando a fênix estática.', err);
  root.classList.add('no-webgl');
  canvas.remove();
}

/* ---------- Sem bibliotecas de animação: página estática e funcional ---------- */
if (!gsap || !ScrollTrigger) {
  console.warn('GSAP não carregou; animações desativadas.');
  root.classList.add('no-gsap');
  scene?.setProgress(1);
  scene?.renderOnce();
  updateMotto(1);
} else {
  init();
}

function init() {
  gsap.registerPlugin(ScrollTrigger);

  /* Lenis + ScrollTrigger num ticker só */
  let lenis = null;
  if (!reducedMotion && Lenis) {
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      on(a, 'click', (e) => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: id === '#topo' ? 0 : -60 });
        if (id !== '#topo') el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      });
    });
  }

  /* Render: só com o hero visível e a aba aberta */
  let heroVisible = true;
  let pageVisible = !document.hidden;
  const io = new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }, { rootMargin: '80px' });
  io.observe(hero);
  cleanups.push(() => io.disconnect());
  on(document, 'visibilitychange', () => { pageVisible = !document.hidden; });

  const tick = (time, deltaMs) => {
    if (lenis) lenis.raf(time * 1000);
    if (scene && heroVisible && pageVisible && !reducedMotion) scene.frame(deltaMs / 1000);
  };
  gsap.ticker.add(tick);
  cleanups.push(() => gsap.ticker.remove(tick));

  /* Mouse: a fênix acompanha o cursor de leve */
  if (scene && !isMobile && !reducedMotion) {
    on(window, 'pointermove', (e) => {
      scene.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    }, { passive: true });
  }

  /* Resize */
  let rz;
  on(window, 'resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { scene?.resize(); ScrollTrigger.refresh(); }, 120);
  });

  if (reducedMotion) {
    scene?.setProgress(1);
    updateMotto(1);
    return;
  }

  /* Entrada do hero: linhas sobem de dentro da máscara */
  const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
  intro
    .from('.hero__title .ln__in', { yPercent: 118, duration: 1.1, stagger: 0.1 })
    .from('.hero__content .kicker', { y: 14, autoAlpha: 0, duration: 0.7 }, 0.1)
    .from(['.hero__lead', '.hero__cta .btn'], { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.07 }, 0.45)
    .from(['.motto', '.scroll-hint'], { autoAlpha: 0, duration: 0.8 }, 0.9)
    .from('.site-header', { y: -20, autoAlpha: 0, duration: 0.8, clearProps: 'transform' }, 0.2);

  /* Scroll do hero: as cinzas viram fênix */
  const heroST = ScrollTrigger.create({
    trigger: hero,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => { scene?.setProgress(self.progress); updateMotto(self.progress); },
  });
  cleanups.push(() => heroST.kill());

  gsap.to('.hero__content', {
    yPercent: -6, autoAlpha: 0, ease: 'none',
    scrollTrigger: { trigger: hero, start: '62% bottom', end: '78% bottom', scrub: true },
  });
  const heroEnd = document.querySelector('.hero__end');
  const endBtn = heroEnd.querySelector('.btn');
  gsap.fromTo(heroEnd, { autoAlpha: 0, y: 30 }, {
    autoAlpha: 1, y: 0, ease: 'power2.out',
    scrollTrigger: {
      trigger: hero, start: '80% bottom', end: '95% bottom', scrub: true,
      onUpdate: (self) => {
        const shown = self.progress > 0.5;
        endBtn.tabIndex = shown ? 0 : -1;
        heroEnd.setAttribute('aria-hidden', String(!shown));
      },
    },
  });
  gsap.to('.scroll-hint', {
    autoAlpha: 0, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: '+=260', scrub: true },
  });

  /* Revelação das seções (uma vez) */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 30, autoAlpha: 0, duration: 0.85, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  /* Faixa: acelera com a velocidade do scroll */
  const band = document.querySelector('.band__track');
  ScrollTrigger.create({
    trigger: '.band', start: 'top bottom', end: 'bottom top',
    onUpdate: (self) => {
      const v = Math.min(4, 1 + Math.abs(self.getVelocity()) / 800);
      band.getAnimations().forEach((a) => { a.playbackRate = v; });
    },
  });

  /* Limpeza */
  on(window, 'pagehide', (e) => {
    if (e.persisted) return;
    ScrollTrigger.getAll().forEach((t) => t.kill());
    lenis?.destroy();
    cleanups.forEach((fn) => fn());
    scene?.dispose();
  });
}
