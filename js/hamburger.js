/* Componente independiente del menú hamburguesa — Legado Botánico */
(() => {

  const updateSeasonalAppearance = () => {
    const now = new Date();
    const month = now.getMonth(); // 0 = enero, 11 = diciembre
    const day = now.getDate();
    const isSeasonal = month === 11 || (month === 0 && day <= 8);

    document.documentElement.classList.toggle('seasonal-menu', isSeasonal);
  };

  // Se actualiza al cargar y periódicamente, incluso si la página permanece abierta.
  updateSeasonalAppearance();
  window.setInterval(updateSeasonalAppearance, 60000);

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
