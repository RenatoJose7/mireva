const PROJECT_20_CONFIG = window.PROJECT_20_CONFIG;

const remaining = Math.max(0, PROJECT_20_CONFIG.totalVacancies - PROJECT_20_CONFIG.filledVacancies);
document.querySelectorAll('[data-vacancies]').forEach(el => el.textContent = remaining);
document.querySelectorAll('[data-filled]').forEach(el => el.textContent = PROJECT_20_CONFIG.filledVacancies);
document.querySelectorAll('[data-progress]').forEach(el => el.style.width = `${(PROJECT_20_CONFIG.filledVacancies / PROJECT_20_CONFIG.totalVacancies) * 100}%`);
document.querySelectorAll('[role="progressbar"]').forEach(el => el.setAttribute('aria-valuenow', PROJECT_20_CONFIG.filledVacancies));

document.querySelectorAll('.p20-whatsapp').forEach(link => {
  link.href = `https://wa.me/${PROJECT_20_CONFIG.whatsapp}?text=${encodeURIComponent(link.dataset.message || 'Olá, Mireva! Quero saber mais sobre o Projeto 20.')}`;
  link.target = '_blank'; link.rel = 'noopener';
});

const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
}), { threshold: .12, rootMargin: '0px 0px -30px 0px' });
document.querySelectorAll('.p20-reveal').forEach(el => revealObserver.observe(el));

const modelVideoObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  const video = entry.target;
  if (entry.isIntersecting) video.play().catch(() => {});
  else video.pause();
}), { threshold: .2 });
document.querySelectorAll('.p20-model video, .p20-plan-slide video, .p20-pro-page video').forEach(video => modelVideoObserver.observe(video));

const hero = document.querySelector('.p20-hero');
const particleCanvas = document.querySelector('.p20-hero-particles');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarsePointer = window.matchMedia('(pointer: coarse)');

if (hero && particleCanvas && !reduceMotion && !window.mirevaWebGLParticles) {
  const context = particleCanvas.getContext('2d');
  const pointer = { x: 0, y: 0, active: false };
  let particles = [];
  let width = 0;
  let height = 0;

  const createParticles = () => {
    const count = width < 781 ? 260 : 620;
    const colors = ['131,185,221', '106,151,224', '169,141,221', '208,220,245'];
    particles = Array.from({ length: count }, () => ({
      angle: Math.random() * Math.PI * 2,
      distance: Math.sqrt(Math.random()),
      speed: .000018 + Math.random() * .000025,
      size: .55 + Math.random() * 1.05,
      color: colors[Math.floor(Math.random() * colors.length)],
      phase: Math.random() * Math.PI * 2
    }));
  };

  const resizeParticles = () => {
    const bounds = hero.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    particleCanvas.width = Math.round(width * pixelRatio);
    particleCanvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    createParticles();
  };

  let visible = true;
  let lastTime = 0;
  const animateParticles = time => {
    if (visible) {
      const delta = Math.min(time - (lastTime || time), 40);
      context.clearRect(0, 0, width, height);
      const centerX = width * .5;
      const centerY = height * .48;
      particles.forEach(p => {
        p.distance += p.speed * delta;
        if (p.distance > 1.15) p.distance = .05 + Math.random() * .08;
        const radius = p.distance * Math.max(width * .72, height * .8);
        let x = centerX + Math.cos(p.angle) * radius;
        let y = centerY + Math.sin(p.angle) * radius * .72;
        if (pointer.active && !coarsePointer.matches) {
          const dx = x - pointer.x, dy = y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          const push = Math.max(0, 1 - distance / 120) * 24;
          x += dx / distance * push; y += dy / distance * push;
        }
        const alpha = Math.min(.75, .18 + p.distance * .6) * (.8 + .2 * Math.sin(time * .001 + p.phase));
        context.save();
        context.translate(x, y);
        context.rotate(p.angle);
        context.fillStyle = 'rgba(' + p.color + ',' + alpha + ')';
        context.beginPath();
        context.ellipse(0, 0, p.size * (1 + p.distance), p.size * .55, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
      });
    }
    lastTime = time;
    requestAnimationFrame(animateParticles);
  };
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }).observe(hero);

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const bounds = hero.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
    pointer.active = true;
  });
  hero.addEventListener('pointerleave', () => { pointer.active = false; });
  window.addEventListener('resize', resizeParticles, { passive: true });
  resizeParticles();
  requestAnimationFrame(animateParticles);
}

const mobileCta = document.querySelector('.p20-mobile-cta');
window.addEventListener('scroll', () => mobileCta?.classList.toggle('is-visible', scrollY > 420), { passive: true });

const caseCarousel = document.getElementById('p20CaseCarousel');
if (caseCarousel) {
  const caseCards = Array.from(caseCarousel.children);
  const createCaseClone = card => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    return clone;
  };
  const leadingClones = caseCards.map(createCaseClone);
  const trailingClones = caseCards.map(createCaseClone);
  caseCarousel.prepend(...leadingClones);
  caseCarousel.append(...trailingClones);

  let originalStart = 0;
  let cycleWidth = 0;
  const measureCaseLoop = () => {
    const firstOriginal = caseCards[0];
    const lastOriginal = caseCards.at(-1);
    if (!firstOriginal || !lastOriginal) return;
    const gap = Number.parseFloat(getComputedStyle(caseCarousel).gap) || 0;
    originalStart = firstOriginal.offsetLeft;
    cycleWidth = lastOriginal.offsetLeft + lastOriginal.offsetWidth - originalStart + gap;
    caseCarousel.scrollLeft = originalStart;
  };

  requestAnimationFrame(measureCaseLoop);
  window.addEventListener('resize', measureCaseLoop, { passive: true });
  caseCarousel.addEventListener('scroll', () => {
    if (!cycleWidth) return;
    if (caseCarousel.scrollLeft < originalStart - 1) caseCarousel.scrollLeft += cycleWidth;
    if (caseCarousel.scrollLeft > originalStart + cycleWidth + 1) caseCarousel.scrollLeft -= cycleWidth;
  }, { passive: true });

  const moveCases = direction => caseCarousel.scrollBy({ left: direction * Math.min(caseCarousel.clientWidth * .82, 382), behavior: 'smooth' });
  document.querySelector('.p20-case-prev')?.addEventListener('click', () => moveCases(-1));
  document.querySelector('.p20-case-next')?.addEventListener('click', () => moveCases(1));
}

const planCarousel = document.getElementById('p20PlanCarousel');
if (planCarousel) {
  const planSlides = Array.from(planCarousel.children);
  const planDots = Array.from(document.querySelectorAll('.p20-plan-dots button'));
  const updatePlanDots = () => {
    const closestIndex = planSlides.reduce((closest, slide, index) => (
      Math.abs(slide.offsetLeft - planCarousel.scrollLeft) < Math.abs(planSlides[closest].offsetLeft - planCarousel.scrollLeft) ? index : closest
    ), 0);
    planDots.forEach((dot, index) => dot.classList.toggle('is-active', index === closestIndex));
  };
  const movePlan = direction => {
    const current = planSlides.reduce((closest, slide, index) => (
      Math.abs(slide.offsetLeft - planCarousel.scrollLeft) < Math.abs(planSlides[closest].offsetLeft - planCarousel.scrollLeft) ? index : closest
    ), 0);
    const next = Math.max(0, Math.min(planSlides.length - 1, current + direction));
    planSlides[next]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };
  document.querySelector('.p20-plan-prev')?.addEventListener('click', () => movePlan(-1));
  document.querySelector('.p20-plan-next')?.addEventListener('click', () => movePlan(1));
  planDots.forEach((dot, index) => dot.addEventListener('click', () => planSlides[index]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })));
  planCarousel.addEventListener('scroll', updatePlanDots, { passive: true });
  requestAnimationFrame(updatePlanDots);
}
