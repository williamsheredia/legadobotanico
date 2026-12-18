/* Barrido festivo de bienvenida — Legado Botánico
   Se ejecuta una sola vez por carga, tras window.load y el primer scroll
   posterior a esa carga. No utiliza librerías ni modifica otros scripts. */

(() => {
  'use strict';

  const isSeasonalDate = () => {
    const now = new Date();
    const month = now.getMonth(); // 0 = enero, 11 = diciembre
    const day = now.getDate();
    return month === 11 || (month === 0 && day <= 8);
  };

  const motionPreference = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!isSeasonalDate() || motionPreference) return;

  window.addEventListener('load', () => {
    let hasRun = false;

    const runSweep = () => {
      if (hasRun) return;
      hasRun = true;
      window.removeEventListener('scroll', onFirstScroll);

      window.setTimeout(() => {
        const overlay = document.createElement('div');
        overlay.className = 'seasonal-sweep';
        overlay.setAttribute('aria-hidden', 'true');

        const ribbon = document.createElement('div');
        ribbon.className = 'seasonal-sweep__ribbon';

        const sparkles = document.createElement('div');
        sparkles.className = 'seasonal-sweep__sparkles';

        ribbon.appendChild(sparkles);
        overlay.appendChild(ribbon);
        document.body.appendChild(overlay);

        const removeOverlay = () => {
          if (overlay.isConnected) overlay.remove();
        };

        ribbon.addEventListener('animationend', removeOverlay, { once: true });
        window.setTimeout(removeOverlay, 2400);
      }, 150);
    };

    function onFirstScroll() {
      runSweep();
    }

    window.addEventListener('scroll', onFirstScroll, { passive: true });
  }, { once: true });
})();
