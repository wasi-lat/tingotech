(() => {
  /* ---------- menú sólido fuera del hero + galería ---------- */
  const REDUCED_UI = matchMedia('(prefers-reduced-motion: reduce)').matches,
    heroEl = document.querySelector('.hero');
  const siteHeader = document.querySelector('.site-header');
  function headerState() {
    siteHeader.classList.toggle('is-solid', heroEl.getBoundingClientRect().bottom < 90);
  }
  addEventListener('scroll', headerState, { passive: true });
  headerState();
})();

/* nav: marca la sección en la que está el visitante */
(() => {
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const items = links.map(a => [a, document.querySelector(a.getAttribute('href'))]).filter(([, s]) => s);
  let ticking = false;
  function update() {
    ticking = false;
    const y = window.scrollY + 140;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let current = null;
    for (const [a, s] of items) if (s.getBoundingClientRect().top + window.scrollY <= y) current = a;
    if (atBottom) current = items[items.length - 1][0];
    for (const [a] of items) {
      if (a === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  }
  addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  addEventListener('resize', update);
  update();
})();

/* ---------- movimiento debajo del hero: entradas, laptop de Venta y arrastre del carrusel ---------- */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  if (!('IntersectionObserver' in window)) return;

  /* 1 · marcar qué entra y en qué orden */
  const mark = (el, kind, i) => {
    if (!el) return;
    el.dataset.rv = kind || '';
    if (i != null) el.style.setProperty('--i', i);
  };
  document.querySelectorAll('main > section:not(#inicio)').forEach(sec => {
    sec.querySelectorAll('.eyebrow').forEach(e => mark(e, '', 0));
    sec.querySelectorAll('h2.h-2').forEach(e => mark(e, 'title', 0));
    sec.querySelectorAll('.sec-head .lead, .sale .lead').forEach(e => mark(e, '', 2));
    sec
      .querySelectorAll('.services, .locs, .quotes, .partners, .team, .sale-list')
      .forEach(g => [...g.children].forEach((c, i) => mark(c, '', i + 1)));
    sec.querySelectorAll('.sale .actions, .sec-head .g-ctrl').forEach(e => mark(e, '', 3));
    sec.querySelectorAll('.gallery-wrap:not(.sale-wrap)').forEach(e => mark(e, '', 1));
  });
  const vis = document.querySelector('.sale-visual');
  root.classList.add('motion');

  // los títulos están recortados (clip-path) al inicio: se observa su contenedor para detectar la entrada
  const watch = new Map();
  const io = new IntersectionObserver(
    entries =>
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        (watch.get(en.target) || []).forEach(reveal);
      }),
    { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
  );
  function reveal(el) {
    el.classList.add('is-in');
    // al terminar la entrada se suelta el control, así los hover y transiciones propias vuelven a mandar
    setTimeout(() => {
      el.removeAttribute('data-rv');
      el.classList.remove('is-in');
    }, 1400);
  }
  document.querySelectorAll('[data-rv]').forEach(el => {
    const t = el.dataset.rv === 'title' ? el.parentElement : el;
    if (!watch.has(t)) {
      watch.set(t, []);
      io.observe(t);
    }
    watch.get(t).push(el);
  });

  /* 3 · Trabajos: carrusel cilíndrico 3D — gira solo (32 s por vuelta), se pausa con el mouse encima,
         se arrastra con inercia y se acomoda en la card más cercana con resorte */
  /*     (el mismo componente se usa en Venta: con menos de 8 imágenes se repiten para completar el cilindro) */
  function cylinder(gal, prevBtn, nextBtn) {
    const wrap = gal.parentElement;
    const own = [...gal.querySelectorAll('.shot')];
    for (let k = 0; own.length && (gal.children.length < 8 || gal.children.length % own.length); k++) {
      const c = own[k % own.length].cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      gal.appendChild(c);
    }
    const cards = [...gal.querySelectorAll('.shot')],
      N = cards.length,
      STEP = 360 / N;
    const SPEED = RM ? 0 : -360 / 32; // grados por segundo
    let R = 0,
      a = 0,
      v = 0,
      target = null,
      raf = 0,
      last = 0;
    let hovering = false,
      dragging = false,
      visible = false,
      resumeAt = 0,
      autoF = 1;

    function layout() {
      const cw = cards[0].offsetWidth;
      R = Math.round(cw / 2 / Math.tan(Math.PI / N)) + 54; // +20 px por lado respecto a la versión anterior
      cards.forEach((c, i) => (c.style.transform = `rotateY(${i * STEP}deg) translateZ(${R}px)`));
      paint();
    }
    function paint() {
      gal.style.transform = `translateZ(${-R}px) rotateY(${a}deg)`;
      cards.forEach((c, i) => {
        const cos = Math.cos(((i * STEP + a) * Math.PI) / 180); // 1 = de frente
        c.style.opacity = (0.25 + 0.75 * Math.max(0, cos) ** 1.5).toFixed(3);
        c.setAttribute('aria-hidden', cos > 0.95 ? 'false' : 'true');
      });
    }
    const nearest = () => Math.round(a / STEP) * STEP;
    function go(delta) {
      target = (target ?? nearest()) + delta;
      resumeAt = performance.now() + 3000;
      kick();
    }

    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (!dragging) {
        if (target !== null) {
          // resorte hacia la card elegida (rigidez 170, amortiguación 26)
          v += (170 * (target - a) - 26 * v) * dt;
          a += v * dt;
          if (Math.abs(target - a) < 0.05 && Math.abs(v) < 0.05) {
            a = target;
            v = 0;
            target = null;
          }
        } else if (Math.abs(v) > 2) {
          // inercia después de soltar
          a += v * dt;
          v *= Math.pow(0.012, dt);
          if (Math.abs(v) <= 2) {
            target = nearest();
          }
        } else {
          // giro automático, retoma suave
          const run = !hovering && visible && now > resumeAt && !document.hidden;
          autoF += ((run ? 1 : 0) - autoF) * Math.min(1, dt * 3);
          a += SPEED * autoF * dt;
        }
      }
      paint();
      const busy = dragging || target !== null || Math.abs(v) > 2 || (SPEED && visible);
      raf = busy ? requestAnimationFrame(tick) : 0;
    }
    function kick() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    // arrastre (mouse y táctil; en táctil el scroll vertical sigue funcionando)
    let sx = 0,
      sa = 0,
      lx = 0,
      lt = 0,
      moved = false,
      pid = null;
    const DEG_PER_PX = () => STEP / cards[0].offsetWidth;
    gal.addEventListener('pointerdown', e => {
      if (pid !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
      pid = e.pointerId;
      sx = lx = e.clientX;
      sa = a;
      lt = performance.now();
      moved = false;
    });
    gal.addEventListener('pointermove', e => {
      if (e.pointerId !== pid) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) < 5) return;
      if (!moved) {
        moved = true;
        dragging = true;
        target = null;
        gal.setPointerCapture(pid);
        gal.classList.add('is-dragging');
        kick();
      }
      const now = performance.now();
      v = ((e.clientX - lx) * DEG_PER_PX()) / Math.max(0.001, (now - lt) / 1000);
      lx = e.clientX;
      lt = now;
      a = sa + dx * DEG_PER_PX();
    });
    const end = e => {
      if (e.pointerId !== pid) return;
      pid = null;
      if (!moved) return;
      dragging = false;
      gal.classList.remove('is-dragging');
      resumeAt = performance.now() + 3000;
      v = Math.max(-STEP * 6, Math.min(STEP * 6, v)); // tope de inercia
      if (RM || Math.abs(v) <= 2) {
        v = 0;
        target = nearest();
      }
      kick();
    };
    gal.addEventListener('pointerup', end);
    gal.addEventListener('pointercancel', end);
    gal.addEventListener('dragstart', e => e.preventDefault());

    // botones y teclado
    prevBtn?.addEventListener('click', () => go(STEP));
    nextBtn?.addEventListener('click', () => go(-STEP));
    gal.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(STEP);
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(-STEP);
      }
    });

    // pausa con el mouse encima, fuera de pantalla y con la pestaña oculta
    if (FINE) {
      wrap.addEventListener('pointerenter', () => (hovering = true));
      wrap.addEventListener('pointerleave', () => {
        hovering = false;
        kick();
      });
    }
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) kick();
    }).observe(wrap);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) kick();
    });
    gal.setAttribute('aria-roledescription', 'carrusel');
    addEventListener('resize', layout);
    layout();
    kick();
  }
  const gal = document.getElementById('gallery');
  if (gal) cylinder(gal, document.getElementById('g-prev'), document.getElementById('g-next'));
  const saleGal = document.getElementById('sale-gallery');
  if (saleGal) cylinder(saleGal, document.getElementById('s-prev'), document.getElementById('s-next'));
})();

/* ---------- nav spotlight ---------- */
(() => {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = [...nav.querySelectorAll('a')];
  // resorte con integración por tiempo: rigidez 200, amortiguación 20, masa 1
  function spring(prop, init) {
    let x = init,
      v = 0,
      target = init,
      raf = 0,
      last = 0;
    const set = val => nav.style.setProperty(prop, val.toFixed(1) + 'px');
    const tick = now => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      v += (200 * (target - x) - 20 * v) * dt;
      x += v * dt;
      set(x);
      raf = Math.abs(target - x) > 0.1 || Math.abs(v) > 0.1 ? requestAnimationFrame(tick) : (set((x = target)), 0);
    };
    return {
      to(val) {
        target = val;
        if (RM) {
          cancelAnimationFrame(raf);
          raf = 0;
          set((x = val));
          return;
        }
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      },
      jump(val) {
        cancelAnimationFrame(raf);
        raf = 0;
        v = 0;
        set((x = target = val));
      },
    };
  }
  const spot = spring('--spot-x', nav.clientWidth / 2),
    amb = spring('--amb-x', -200);
  const center = a => a.offsetLeft + a.offsetWidth / 2;
  const active = () => links.find(a => a.getAttribute('aria-current') === 'true');
  let first = true;
  function syncActive() {
    const a = active();
    nav.classList.toggle('has-active', !!a);
    if (!a) return;
    first ? amb.jump(center(a)) : amb.to(center(a));
    first = false;
  }
  nav.addEventListener('pointermove', e => {
    // sigue al cursor sin resorte: respuesta inmediata
    if (e.pointerType !== 'mouse') return;
    spot.jump(e.clientX - nav.getBoundingClientRect().left);
  });
  nav.addEventListener('pointerleave', () => {
    const a = active();
    spot.to(a ? center(a) : nav.clientWidth / 2);
  });
  new MutationObserver(syncActive).observe(nav, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  addEventListener('resize', () => {
    const a = active();
    if (a) amb.jump(center(a));
  });
  syncActive();
})();

/* ---------- menú móvil: se arma con los mismos enlaces del nav ---------- */
(() => {
  const hdr = document.querySelector('.site-header'),
    btn = hdr?.querySelector('.menu-btn'),
    menu = document.getElementById('m-menu');
  if (!btn || !menu) return;
  const list = menu.querySelector('nav');
  document.querySelectorAll('.nav a').forEach(a => {
    const c = a.cloneNode(true);
    c.removeAttribute('aria-current');
    list.appendChild(c);
  });
  const wa = hdr.querySelector('.bar > .btn');
  if (wa) menu.appendChild(wa.cloneNode(true));
  const setOpen = open => {
    hdr.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) list.querySelector('a')?.focus({ preventScroll: true });
  };
  const isOpen = () => hdr.classList.contains('menu-open');
  btn.addEventListener('click', () => setOpen(!isOpen()));
  menu.addEventListener('click', e => {
    if (e.target.closest('a')) setOpen(false);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      btn.focus();
    }
  });
  document.addEventListener('pointerdown', e => {
    if (isOpen() && !hdr.contains(e.target)) setOpen(false);
  });
  matchMedia('(min-width: 1025px)').addEventListener('change', e => {
    if (e.matches && isOpen()) setOpen(false);
  });
})();

/* ---------- carruseles deslizables (móvil): Testimonios y Entidades ---------- */
(() => {
  const mq = matchMedia('(max-width: 720px)');
  document.querySelectorAll('.quotes, .partners, .services').forEach(track => {
    const items = [...track.children].filter(el => el.nodeType === 1 && !el.matches('script'));
    const dots = document.createElement('div');
    dots.className = 'snap-dots';
    const label = track.classList.contains('quotes')
      ? 'Ver testimonio'
      : track.classList.contains('services')
        ? 'Ver servicio'
        : 'Ver entidad';
    items.forEach((it, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `${label} ${i + 1}`);
      b.addEventListener('click', () =>
        track.scrollTo({
          left: it.offsetLeft - track.offsetLeft - 16,
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        }),
      );
      dots.appendChild(b);
    });
    track.after(dots);
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!mq.matches) return;
      const max = track.scrollWidth - track.clientWidth;
      let idx = items.findIndex(it => it.offsetLeft - track.offsetLeft - 16 >= track.scrollLeft - 4);
      if (track.scrollLeft >= max - 4) idx = items.length - 1;
      if (idx < 0) idx = 0;
      [...dots.children].forEach((d, i) => d.setAttribute('aria-current', i === idx ? 'true' : 'false'));
    };
    track.addEventListener(
      'scroll',
      () => {
        if (!raf) raf = requestAnimationFrame(update);
      },
      { passive: true },
    );
    mq.addEventListener('change', update);
    update();
  });
})();
