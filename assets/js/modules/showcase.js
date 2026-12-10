// Pestañas de industrias, mapa de integraciones, simuladores.
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Pestañas accesibles: clic y flechas izquierda/derecha.
function initTabs(list, onChange) {
  const tabs = $$('[role="tab"]', list);
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    onChange?.(tab);
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });
  select(tabs[0]);
}

// Cuenta hasta el número de una meta conservando signo y unidad: "−45%", "< 2 min".
function countTarget(el) {
  el.dataset.text ??= el.textContent;
  const match = el.dataset.text.match(/^(\D*)(\d+)(.*)$/);
  if (!match || reduced) return;
  const [, before, number, after] = match;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / 1200, 1);
    el.textContent = before + Math.round(number * (1 - (1 - p) ** 3)) + after;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function initDemo(demo) {
  const screens = $$('.demo__screen', demo);
  const steps = $$('.demo__steps li', demo);
  const button = (name) => demo.querySelector(`[data-demo="${name}"]`);
  let current = 0;
  const show = (index, focus) => {
    current = index;
    screens.forEach((s, i) => { s.hidden = i !== index; });
    steps.forEach((s, i) => {
      s.classList.toggle('is-done', i < index);
      s.classList.toggle('is-current', i === index);
    });
    const action = screens[index].dataset.next;
    button('next').textContent = action;
    button('next').hidden = !action;
    button('back').disabled = index === 0;
    if (focus) {
      const title = screens[index].querySelector('h4');
      title.focus({ preventScroll: true });
      demo.querySelector('[role="status"]').textContent = title.textContent;
    }
  };
  button('next').addEventListener('click', () => show(current + 1, true));
  button('back').addEventListener('click', () => show(current - 1, true));
  button('reset').addEventListener('click', () => show(0, true));
  show(0);
}

// Portada: un pedido recorre los cuatro pasos en bucle; se puede pausar.
function initHeroFlow(card) {
  const steps = $$('.flowcard__track li', card);
  const scenes = $$('.flowcard__scene', card);
  const track = card.querySelector('.flowcard__track');
  const button = card.querySelector('button');
  let current = 0, timer = 0, paused = false, visible = false;
  const show = (index) => {
    current = index;
    steps.forEach((s, i) => {
      s.classList.toggle('is-done', i < index);
      s.classList.toggle('is-current', i === index);
    });
    scenes.forEach((s, i) => s.classList.toggle('is-active', i === index));
    track.style.setProperty('--p', index / (steps.length - 1));
  };
  const run = () => {
    clearInterval(timer);
    if (!paused && visible && !reduced) timer = setInterval(() => show((current + 1) % steps.length), 2800);
  };
  button.addEventListener('click', () => {
    paused = !paused;
    card.classList.toggle('is-paused', paused);
    button.setAttribute('aria-label', paused ? 'Reanudar la animación' : 'Pausar la animación');
    run();
  });
  button.hidden = reduced;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }).observe(card);
  show(0);
}

export function initShowcase() {
  initHeroFlow(document.getElementById('heroFlow'));

  const industries = document.querySelector('.industries__tabs');
  let first = true;
  initTabs(industries, (tab) => {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    const targets = $$('[data-target]', panel);
    if (first) {
      // La primera ficha cuenta cuando llega a la pantalla, no al cargar la página.
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        targets.forEach(countTarget);
        observer.disconnect();
      });
      observer.observe(targets[0]);
      first = false;
    } else {
      targets.forEach(countTarget);
    }
  });
  $$('[data-industry]').forEach((link) => link.addEventListener('click', () => {
    document.getElementById(`tab-${link.dataset.industry}`).click();
  }));

  const nodes = $$('.node');
  const selectNode = (key) => {
    nodes.forEach((n) => n.setAttribute('aria-pressed', n.dataset.node === key));
    $$('.hubmap__detail').forEach((d) => { d.hidden = d.id !== `int-${key}`; });
    $$('[data-wire]').forEach((w) => w.classList.toggle('is-active', w.dataset.wire === key));
  };
  // Los chips de cada industria (a[data-node]) eligen el mismo nodo del mapa.
  $$('[data-node]').forEach((el) => el.addEventListener('click', () => selectNode(el.dataset.node)));
  selectNode(nodes[0].dataset.node);

  initTabs(document.querySelector('.demos__tabs'));
  $$('.demo').forEach(initDemo);
}
