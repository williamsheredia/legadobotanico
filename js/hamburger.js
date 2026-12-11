/* Componente independiente del menú hamburguesa — Legado Botánico */
(() => {
  const initializeHamburger = () => {
    const toggleBtn = document.querySelector('.menu-toggle');
    const menuNav = document.querySelector('.nav-links');
    if (!toggleBtn || !menuNav) return;

    toggleBtn.addEventListener('click', () => {
      const isOpen = menuNav.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.classList.remove('arrow');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => {
        menuNav.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Animación de reposo existente; la apariencia estacional se añadirá en CSS.
    window.setInterval(() => {
      if (!menuNav.classList.contains('open')) {
        toggleBtn.classList.toggle('arrow');
      }
    }, 3500);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeHamburger, { once: true });
  } else {
    initializeHamburger();
  }
})();
