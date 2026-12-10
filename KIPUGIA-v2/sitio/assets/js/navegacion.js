const menu = document.querySelector('.mobile-nav');

if (menu) {
  const button = menu.querySelector('summary');
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => { menu.open = false; });
  });

  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      event.preventDefault();
      menu.open = false;
      button.focus();
    }
  });

  const desktop = matchMedia('(min-width: 901px)');
  desktop.addEventListener('change', ({ matches }) => {
    if (matches) menu.open = false;
  });
}
