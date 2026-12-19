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

        const particles = document.createElement('div');
        particles.className = 'seasonal-sweep__particles';

        const palette = [
          'rgba(48, 92, 54, .96)',
          'rgba(150, 63, 67, .96)',
          'rgba(197, 166, 106, .98)',
          'rgba(224, 190, 112, .92)',
          'rgba(117, 151, 105, .94)',
          'rgba(191, 112, 105, .94)'
        ];

        // Posiciones independientes: evita las cuadrículas de los fondos repetidos.
        const particleCount = window.innerWidth < 700 ? 34 : 48;

        for (let i = 0; i < particleCount; i++) {
          const particle = document.createElement('span');
          const isGlint = i % 7 === 0;
          particle.className = isGlint
            ? 'seasonal-sweep__particle seasonal-sweep__particle--glint'
            : 'seasonal-sweep__particle';

          const size = isGlint ? 2.8 + Math.random() * 1.5 : 1.8 + Math.random() * 1.8;
          const duration = 1.15 + Math.random() * .65;
          const delay = Math.random() * .38;

          particle.style.setProperty('--x', (Math.random() * 100) + '%');
          particle.style.setProperty('--y', (Math.random() * 100) + '%');
          particle.style.setProperty('--size', size + 'px');
          particle.style.setProperty('--tone', palette[Math.floor(Math.random() * palette.length)]);
          particle.style.setProperty('--duration', duration + 's');
          particle.style.setProperty('--delay', delay + 's');
          particle.style.setProperty('--drift', (-16 + Math.random() * 32) + 'px');
          particle.style.setProperty('--glow', (isGlint ? 8 : 4) + 'px');
          particle.style.setProperty('--peak', (isGlint ? .98 : .78 + Math.random() * .18));

          particles.appendChild(particle);
        }

        overlay.appendChild(ribbon);
        overlay.appendChild(particles);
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
