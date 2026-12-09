/* Selector de idiomas móvil — Legado Botánico */
(() => {
  const tools = document.querySelector('.language-tools');
  const toggle = document.querySelector('.language-switcher-toggle');
  const selector = document.querySelector('.language-selector');
  const menuToggle = document.querySelector('.menu-toggle');
  const menuNav = document.querySelector('.nav-links');

  if (!tools || !toggle || !selector) return;

  const closeSelector = () => {
    tools.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', (event) => {
    event.stopPropagation();

    // Los dos desplegables son excluyentes: cerrar el menú hamburguesa.
    if (menuNav && menuToggle) {
      menuNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }

    const isOpen = tools.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Si se abre el menú hamburguesa, cerrar el selector de idiomas.
  if (menuToggle && menuNav) {
    menuToggle.addEventListener('click', () => {
      closeSelector();
    });
  }

  selector.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeSelector();
  });

  document.addEventListener('click', (event) => {
    if (!tools.contains(event.target)) closeSelector();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeSelector();
      toggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1120) closeSelector();
  });
})();
