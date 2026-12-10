(() => {
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let stop = () => {};

  function configure() {
    stop();
    if (preference.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    stop = start();
  }

  function start() {
    const styles = getComputedStyle(root);
    const value = (name) => styles.getPropertyValue('--motion-' + name).trim();
    const time = (name) => parseFloat(value(name));
    const timing = {
      reveal: time('reveal'),
      activate: time('activate'),
      scan: time('scan'),
      trace: time('trace'),
      signal: time('signal'),
      stagger: time('stagger'),
      step: time('step'),
      feedback: time('feedback'),
      travel: time('travel'),
    };
    const enter = value('enter');
    const travel = value('flow');
    const active = new Map();
    const watched = new Map();
    let selectedNode;
    let shownScreen;
    const map = document.querySelector('.integration-map');
    const demos = document.querySelector('#demostraciones');

    root.classList.add('motion-enabled');

    // Every effect returns to the SVG or UI's approved static state.
    function play(scope, element, frames, duration, {
      delay = 0, easing = enter, fill = 'none', cleanup,
    } = {}) {
      if (!element) return;
      const group = active.get(scope) || new Set();
      active.set(scope, group);
      const animation = element.animate(frames, { duration, delay, easing, fill });
      group.add(animation);
      const release = () => {
        cleanup?.();
        group.delete(animation);
        if (!group.size && active.get(scope) === group) active.delete(scope);
      };
      animation.finished.then(release, release);
    }

    function cancel(scope) {
      active.get(scope)?.forEach((animation) => animation.cancel());
      active.delete(scope);
    }

    function appear(scope, element, delay, opacity = 0.48, distance = timing.travel) {
      play(scope, element, [
        { opacity, transform: 'translateY(' + distance + 'px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], timing.reveal, { delay, fill: 'backwards' });
    }

    function highlight(scope, element, delay) {
      play(scope, element, [{ opacity: 0.25 }, { opacity: 1 }],
        timing.activate, { delay, fill: 'backwards' });
    }

    function pulse(scope, element, delay, duration = timing.activate) {
      play(scope, element, [{ opacity: 0 }, { opacity: 1, offset: 0.34 }, { opacity: 0 }],
        duration, { delay });
    }

    function trace(scope, path, delay, overlay) {
      if (!path) return;
      const length = path.getTotalLength() + 2;
      const strokeDasharray = length + ' ' + length;
      const frames = overlay ? [
        { strokeDasharray, strokeDashoffset: -length, opacity: 0 },
        { strokeDasharray, strokeDashoffset: -length * 0.83, opacity: 1, offset: 0.16 },
        { strokeDasharray, strokeDashoffset: 0, opacity: 0.85, offset: 0.77 },
        { strokeDasharray, strokeDashoffset: 0, opacity: 0 },
      ] : [
        { strokeDasharray, strokeDashoffset: length },
        { strokeDasharray, strokeDashoffset: 0 },
      ];
      play(scope, overlay || path, frames, timing.trace, { delay, fill: 'backwards' });
    }

    // Sample the real path once. The browser interpolates the frames.
    function signal(scope, path, delay, { reversed = false, radius = 4, tone = 'diagram-active' } = {}) {
      if (!path) return;
      const dot = document.createElementNS(path.namespaceURI, 'circle');
      const svg = path.ownerSVGElement;
      dot.setAttribute('r', radius);
      dot.setAttribute('aria-hidden', 'true');
      dot.setAttribute('class', 'motion-signal');
      dot.style.fill = 'var(--' + tone + ')';
      svg.append(dot);
      const length = path.getTotalLength();
      const frames = Array.from({ length: 25 }, (_, index) => {
        const offset = index / 24;
        const point = path.getPointAtLength(length * (reversed ? 1 - offset : offset));
        return {
          offset,
          transform: 'translate(' + point.x + 'px,' + point.y + 'px)',
          opacity: Math.min(1, offset * 10, (1 - offset) * 10),
        };
      });
      play(scope, dot, frames, timing.signal, {
        delay, easing: 'linear', fill: 'backwards', cleanup: () => dot.remove(),
      });
    }

    function hero(figure) {
      const layer = (id) => figure.querySelector('#oa-' + id);
      pulse(figure, layer('activar-nucleo'), 0, timing.reveal);
      const modules = ['inventario', 'automatizacion', 'procesos', 'activos'];
      const drawAt = timing.step + modules.length * timing.stagger;
      modules.forEach((id, index) => {
        const path = layer('ruta-' + id);
        const offset = index * timing.stagger;
        pulse(figure, layer('activar-' + id), timing.step + offset);
        trace(figure, path, drawAt + offset, layer('trazo-' + id));
        signal(figure, path, drawAt + timing.trace + offset, {
          reversed: index % 2 === 0, radius: 4.8,
          tone: index % 2 === 0 ? 'diagram-active' : 'diagram-complete',
        });
      });
      pulse(figure, layer('activar-estados'), drawAt + timing.trace + timing.signal + 3 * timing.stagger);
    }

    function businessLine(figure) {
      const layer = (id) => figure.querySelector('#' + id);
      const beat = timing.step;
      const accent = 'text-link';

      if (layer('wm-lector')) {
        play(figure, layer('wm-barrido'), [
          { transform: 'translateY(-24px)' }, { transform: 'translateY(24px)' },
          { transform: 'translateY(0)' },
        ], timing.scan, { easing: travel });
        signal(figure, layer('wm-enlace'), beat, { reversed: true });
        highlight(figure, layer('wm-lote'), beat + timing.signal);
        signal(figure, layer('wm-progreso'), 2 * beat + timing.signal, { tone: 'diagram-complete' });
      } else if (layer('ia-art-entrada')) {
        appear(figure, layer('ia-art-entrada'), 0);
        signal(figure, layer('ia-art-ingreso'), timing.stagger, { tone: accent });
        highlight(figure, layer('ia-art-clasificar'), beat);
        highlight(figure, layer('ia-art-consultar'), 2 * beat);
        const branchAt = 2 * beat + timing.activate;
        signal(figure, layer('ia-art-borrador'), branchAt, { tone: accent });
        signal(figure, layer('ia-art-revision'), branchAt + timing.stagger, { tone: accent });
        appear(figure, layer('ia-art-resultados'), branchAt + timing.signal - timing.stagger, 0.65);
      } else if (layer('cp-mapa')) {
        signal(figure, layer('cp-recorrido'), 0, { tone: accent });
        highlight(figure, layer('cp-validacion'), beat);
        signal(figure, layer('cp-espera'), beat + timing.stagger, { tone: accent });
        appear(figure, layer('cp-nota'), beat + timing.signal, 0.6);
        appear(figure, layer('cp-indicadores'), 2 * beat + timing.trace, 0.6);
      } else {
        trace(figure, layer('ta-identificador'), 0);
        signal(figure, layer('ta-enlace'), beat);
        appear(figure, layer('ta-registro'), beat + timing.signal - timing.stagger, 0.65);
        signal(figure, layer('ta-progreso'), 2 * beat + timing.signal, { tone: 'diagram-complete' });
      }
    }

    function inView(element) {
      const box = element.getBoundingClientRect();
      return box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth;
    }

    function integrationSelection(node) {
      const graph = node.closest('.integration-map__graph');
      if (!inView(graph)) return;
      const route = document.getElementById(node.hash.slice(1));
      const streak = document.createElement('span');
      streak.className = 'motion-route';
      streak.setAttribute('aria-hidden', 'true');
      node.append(streak);

      const compact = matchMedia('(max-width: 760px)').matches;
      if (compact) {
        const hub = graph.querySelector('.integration-map__hub');
        const start = hub.getBoundingClientRect().bottom;
        const end = node.getBoundingClientRect();
        const spine = document.createElement('span');
        spine.className = 'motion-route-spine';
        spine.setAttribute('aria-hidden', 'true');
        spine.style.top = (start - graph.getBoundingClientRect().top) + 'px';
        spine.style.height = (end.top + end.height / 2 - start) + 'px';
        graph.append(spine);
        play(map, spine, [
          { transform: 'scaleY(0.06)', opacity: 1 },
          { transform: 'scaleY(1)', opacity: 1, offset: 0.48 },
          { transform: 'scaleY(1)', opacity: 0 },
        ], timing.feedback, { cleanup: () => spine.remove() });
      }

      const portStart = compact ? 0.45 : 0;
      play(map, streak, [
        { transform: 'scaleX(0.08)', opacity: 0, offset: 0 },
        { transform: 'scaleX(0.08)', opacity: 1, offset: portStart + 0.02 },
        { transform: 'scaleX(1)', opacity: 1, offset: 0.76 },
        { transform: 'scaleX(1)', opacity: 0, offset: 1 },
      ], timing.feedback, { cleanup: () => streak.remove() });
      if (route && inView(route)) {
        play(map, route, [{ opacity: 0.84 }, { opacity: 1 }], timing.feedback);
      }
    }

    const observer = new IntersectionObserver((entries) => {
      if (document.hidden) return;
      for (const entry of entries) {
        const element = entry.target;
        const task = watched.get(element);
        if (!task) continue;
        if (!entry.isIntersecting) {
          if (task.started) {
            cancel(element);
            observer.unobserve(element);
            watched.delete(element);
          }
          continue;
        }
        if (entry.intersectionRatio >= 0.2 && !task.started) {
          task.started = true;
          task.run(element);
        }
      }
    }, { threshold: [0, 0.2] });

    function watch(selector, run) {
      document.querySelectorAll(selector).forEach((element) => {
        watched.set(element, { run, started: false });
        observer.observe(element);
      });
    }

    watch('.art-map', hero);
    watch('.art-line__visual', businessLine);
    watch('.art-lines .section-head, .industry-catalog .section-head, .experience-heading, ' +
      '.methodology .corporate-intro, .company__intro, .contact__intro', (element) => {
      const heading = element.querySelector('h2, h1');
      if (heading) appear(element, heading, 0, 0.9, timing.travel);
    });

    if (map) {
      selectedNode = map.querySelector('.integration-node[aria-current]');
      watch('.integration-map__graph', () => {
        if (selectedNode) {
          cancel(map);
          integrationSelection(selectedNode);
        }
      });
    }

    if (demos) shownScreen = demos.querySelector('.software-demo:not([hidden]) .demo-screen:not([hidden])');
    const changes = new MutationObserver(() => {
      if (document.hidden) return;
      if (map) {
        const node = map.querySelector('.integration-node[aria-current]');
        if (node && node !== selectedNode) {
          selectedNode = node;
          cancel(map);
          integrationSelection(node);
        }
      }
      if (demos) {
        const screen = demos.querySelector('.software-demo:not([hidden]) .demo-screen:not([hidden])');
        if (screen && screen !== shownScreen) {
          shownScreen = screen;
          cancel(demos);
          const workspace = screen.querySelector('.demo-screen__workspace');
          if (workspace && inView(workspace)) {
            play(demos, workspace, [{ opacity: 0.84 }, { opacity: 1 }], timing.feedback);
          }
        }
      }
    });
    if (map) changes.observe(map, { subtree: true, attributeFilter: ['aria-current'] });
    if (demos) changes.observe(demos, { subtree: true, attributeFilter: ['hidden'] });

    function settleWhenHidden() {
      if (document.hidden) active.forEach((_, scope) => cancel(scope));
    }

    document.addEventListener('visibilitychange', settleWhenHidden);

    return () => {
      observer.disconnect();
      changes.disconnect();
      document.removeEventListener('visibilitychange', settleWhenHidden);
      active.forEach((_, scope) => cancel(scope));
      root.classList.remove('motion-enabled');
    };
  }

  configure();
  preference.addEventListener('change', configure);
})();