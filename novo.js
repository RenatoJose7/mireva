/* MIREVA — interações da prévia da nova versão */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Títulos: divide em palavras para a animação de máscara
  document.querySelectorAll('.nv-split').forEach(title => {
    let i = 0;
    const wrap = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span');
            w.className = 'nv-w';
            w.innerHTML = `<span style="--i:${i++}">${part}</span>`;
            frag.append(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') wrap(child);
      });
    };
    wrap(title);
    title.classList.add('nv-reveal-split');
  });

  // Revela elementos ao entrar na tela
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: .18, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.nv-reveal, .nv-split, [data-meters]').forEach(el => revealObserver.observe(el));

  // Busca no Google: digita, mostra resultados e a Mireva sobe para o topo
  const search = document.querySelector('[data-search]');
  if (search) {
    const query = search.querySelector('[data-search-query]');
    const list = search.querySelector('[data-results]');
    const items = [...list.children];
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const run = async () => {
      while (true) {
        list.classList.remove('swap');
        items.forEach(li => li.classList.remove('show'));
        query.textContent = '';
        await wait(500);
        for (const ch of 'manicure perto de mim') { query.textContent += ch; await wait(reduced ? 0 : 70); }
        await wait(400);
        for (const li of items) { li.classList.add('show'); await wait(260); }
        await wait(1600);
        const gap = 4;
        const h = items[0].offsetHeight + gap;
        list.style.setProperty('--up', `${-h * (items.length - 1)}px`);
        list.style.setProperty('--down', `${h}px`);
        list.classList.add('swap');
        await wait(4200);
      }
    };
    const startObs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); startObs.disconnect(); } }, { threshold: .4 });
    startObs.observe(search);
  }

  // Notificações de WhatsApp empilhando em loop
  const toastBox = document.querySelector('[data-toasts]');
  if (toastBox) {
    const toasts = [...toastBox.children];
    let head = 0;
    const layout = () => {
      toasts.forEach((t, i) => {
        const pos = (i - head + toasts.length) % toasts.length;
        t.style.zIndex = String(10 - pos);
        t.style.opacity = pos > 2 ? '0' : String(1 - pos * .25);
        t.style.transform = `translateY(${pos * 30}px) scale(${1 - pos * .06})`;
      });
    };
    layout();
    if (!reduced) setInterval(() => { head = (head - 1 + toasts.length) % toasts.length; layout(); }, 2400);
  }

  // Brilho que segue o mouse
  document.querySelectorAll('[data-spot]').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Cases: inclinação 3D
  if (!reduced && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      const img = card.querySelector('.nv-case-img');
      card.addEventListener('pointermove', e => {
        const r = img.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        img.style.setProperty('--ry', `${x * 10}deg`);
        img.style.setProperty('--rx', `${-y * 10}deg`);
      });
      card.addEventListener('pointerleave', () => { img.style.setProperty('--ry', '0deg'); img.style.setProperty('--rx', '0deg'); });
    });
  }

  // Texto que "acende" palavra por palavra conforme a rolagem
  const scrub = document.querySelector('[data-scrub]');
  let words = [];
  if (scrub) {
    scrub.innerHTML = scrub.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    words = [...scrub.querySelectorAll('.w')];
  }

  // Processo com tela fixa
  const process = document.querySelector('.nv-process');
  const steps = [...document.querySelectorAll('.nv-step')];
  const screens = [...document.querySelectorAll('.nv-screens img')];
  const current = document.querySelector('[data-step-current]');
  const label = document.querySelector('[data-step-label]');
  const big = document.querySelector('[data-step-big]');
  const bar = document.querySelector('[data-step-bar]');
  const stacked = window.matchMedia('(max-width: 980px)');
  const laptop = process?.querySelector('.nv-laptop');
  const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)');
  let scrollTilt = 0;
  let scrollLift = 0;
  let pointerX = 0;
  let pointerY = 0;
  let stepTilt = 0;
  const updateLaptop = () => {
    if (!laptop || reduced || stacked.matches) return;
    laptop.style.transform = `perspective(900px) translateY(${scrollLift}px) rotateX(${-14 + pointerY}deg) rotateY(${stepTilt + scrollTilt + pointerX}deg)`;
  };
  if (laptop && canTilt.matches && !reduced) {
    laptop.addEventListener('pointermove', event => {
      const rect = laptop.getBoundingClientRect();
      pointerX = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1)) * 14;
      pointerY = -Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1)) * 6;
      updateLaptop();
    });
    laptop.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; updateLaptop(); });
  }
  let active = -1;

  const setStep = index => {
    if (index === active) return;
    active = index;
    stepTilt = index % 2 === 0 ? -10 : 10;
    const n = String(index + 1).padStart(2, '0');
    steps.forEach((s, i) => s.classList.toggle('is-active', i === index));
    screens.forEach((s, i) => s.classList.toggle('is-active', i === index));
    if (current) current.textContent = n;
    if (big) big.textContent = n;
    if (label) label.textContent = steps[index]?.dataset.label || '';
    if (bar) bar.style.width = `${((index + 1) / steps.length) * 100}%`;
  };

  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const vh = window.innerHeight;

    if (words.length) {
      const r = scrub.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
      const lit = reduced ? words.length : Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < lit));
    }

    if (process && steps.length && !stacked.matches) {
      const target = vh * .5;
      let nearest = 0;
      let distance = Infinity;
      steps.forEach((step, index) => {
        const rect = step.getBoundingClientRect();
        const d = Math.abs(rect.top + rect.height / 2 - target);
        if (d < distance) { distance = d; nearest = index; }
      });
      setStep(nearest);
      const processRect = process.getBoundingClientRect();
      document.documentElement.classList.toggle('nv-process-snapping', !reduced && processRect.top < vh * .45 && processRect.bottom > vh * .55);
      if (laptop && !reduced) {
        const rect = steps[nearest].getBoundingClientRect();
        const progress = Math.max(-1, Math.min(1, (target - (rect.top + rect.height / 2)) / (vh * .6)));
        scrollLift = progress * -12;
        scrollTilt = progress * 7;
        updateLaptop();
      }
    } else {
      document.documentElement.classList.remove('nv-process-snapping');
      if (laptop) laptop.style.transform = '';
    }
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // Alternância de preço do Site Pronto
  const serviceCarousel = document.querySelector('[data-services]');
  const serviceMove = direction => {
    const card = serviceCarousel?.querySelector('.service-item');
    if (card) serviceCarousel.scrollBy({ left: direction * (card.offsetWidth + 16), behavior: reduced ? 'auto' : 'smooth' });
  };
  document.querySelector('[data-service-prev]')?.addEventListener('click', () => serviceMove(-1));
  document.querySelector('[data-service-next]')?.addEventListener('click', () => serviceMove(1));
  document.querySelectorAll('.nv-toggle button').forEach(btn => {
    btn.addEventListener('click', () => {
      const plan = btn.dataset.plan;
      btn.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      document.querySelectorAll('[data-price]').forEach(el => { el.hidden = el.dataset.price !== plan; });
      document.querySelectorAll('[data-only-own]').forEach(el => { el.hidden = plan !== 'own'; });
    });
  });

  // Setas do carrossel de cases
  const track = document.querySelector('[data-cases]');
  const step = () => (track.querySelector('.nv-case')?.offsetWidth || 400) + 22;
  document.querySelector('[data-cases-next]')?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  document.querySelector('[data-cases-prev]')?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
})();
