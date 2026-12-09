/* Selector de idiomas móvil — Legado Botánico */
(() => {
  const tools = document.querySelector('.language-tools');
  const toggle = document.querySelector('.language-switcher-toggle');
  const selector = document.querySelector('.language-selector');

  if (!tools || !toggle || !selector) return;

  const closeSelector = () => {
    tools.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = tools.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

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
