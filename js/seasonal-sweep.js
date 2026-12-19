/* Barrido festivo de bienvenida — Legado Botánico
   Una sola ejecución por carga, después de window.load y del primer
   scroll posterior. No utiliza librerías ni modifica otros scripts. */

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

        const glints = document.createElement('div');
        glints.className = 'seasonal-sweep__glints';

        overlay.appendChild(ribbon);
        overlay.appendChild(sparkles);
        overlay.appendChild(glints);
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
