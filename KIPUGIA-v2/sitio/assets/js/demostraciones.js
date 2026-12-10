(() => {
  const demos = document.querySelector('#demostraciones');
  if (!demos) return;

  const tablist = demos.querySelector('[data-demo-tabs]');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  function activateTab(index, focus = false) {
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
    });
    if (focus) tabs[index].focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(index));
    tab.addEventListener('keydown', (event) => {
      const positions = {
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(positions, event.key)) return;
      event.preventDefault();
      activateTab(positions[event.key], true);
    });
  });

  panels.forEach((panel, index) => {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabs[index].id);
    panel.tabIndex = 0;
    const screens = [...panel.querySelectorAll('[data-demo-screen]')];
    const steps = [...panel.querySelectorAll('.software-demo__steps li')];
    const count = panel.querySelector('[data-demo-count]');
    const controls = panel.querySelector('[data-demo-controls]');
    const next = panel.querySelector('[data-demo-next]');
    const back = panel.querySelector('[data-demo-back]');
    const reset = panel.querySelector('[data-demo-reset]');
    const announcement = panel.querySelector('[data-demo-announcement]');
    let active = 0;

    function showStage(position, trigger) {
      active = position;
      const screen = screens[active];
      const completed = active === screens.length - 1;
      screens.forEach((section, stage) => { section.hidden = stage !== active; });
      steps.forEach((step, stage) => {
        if (stage === active && !completed) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
        step.classList.toggle('is-complete', stage < active);
      });
      count.textContent = completed
        ? 'Recorrido completado'
        : 'Etapa ' + (active + 1) + ' de ' + steps.length;
      next.textContent = screen.dataset.next;
      next.hidden = completed;
      controls.toggleAttribute('data-complete', completed);
      back.disabled = reset.disabled = active === 0;

      if (trigger) {
        announcement.textContent = count.textContent;
        screen.querySelector('h4').focus();
      }
    }

    next.addEventListener('click', () => showStage(active + 1, next));
    back.addEventListener('click', () => showStage(active - 1, back));
    reset.addEventListener('click', () => showStage(0, reset));
    showStage(0);
    panel.querySelector('[data-demo-progress]').hidden = false;
    controls.hidden = false;
  });

  activateTab(0);
  tablist.hidden = false;
})();
