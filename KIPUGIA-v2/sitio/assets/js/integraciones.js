(() => {
  const map = document.querySelector('.integration-map');
  if (!map) return;

  const nodes = [...map.querySelectorAll('.integration-node')];
  const routes = [...map.querySelectorAll('.integration-route')];
  const status = map.querySelector('[role="status"]');

  function showRoute(id, announce = false) {
    const selected = routes.find((route) => route.id === id);
    if (!selected) return false;

    nodes.forEach((node) => {
      if (node.hash === '#' + id) node.setAttribute('aria-current', 'location');
      else node.removeAttribute('aria-current');
    });
    routes.forEach((route) => { route.hidden = route !== selected; });
    if (announce) {
      const recap = [...selected.querySelectorAll('p')].map((p) => p.textContent).join(' ');
      status.textContent = selected.querySelector('h3').textContent + '. ' + recap;
    }
    return true;
  }

  nodes.forEach((node) => {
    node.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== node.hash) history.pushState(null, '', node.hash);
      showRoute(node.hash.slice(1), true);
    });
  });

  window.addEventListener('hashchange', () => {
    if (!showRoute(location.hash.slice(1)) && !location.hash) showRoute(routes[0].id);
  });

  const fragment = location.hash.slice(1);
  if (showRoute(fragment)) {
    requestAnimationFrame(() => document.getElementById(fragment).scrollIntoView());
  } else {
    showRoute(routes[0].id);
  }
})();
