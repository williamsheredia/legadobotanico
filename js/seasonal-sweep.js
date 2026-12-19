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
          { color: 'rgba(38, 190, 76, 1)', halo: 'rgba(38, 190, 76, .78)' },
          { color: 'rgba(220, 48, 62, 1)', halo: 'rgba(220, 48, 62, .78)' },
          { color: 'rgba(255, 190, 54, 1)', halo: 'rgba(255, 190, 54, .76)' },
          { color: 'rgba(91, 210, 128, 1)', halo: 'rgba(91, 210, 128, .72)' },
          { color: 'rgba(242, 104, 111, 1)', halo: 'rgba(242, 104, 111, .74)' },
          { color: 'rgba(224, 164, 65, 1)', halo: 'rgba(224, 164, 65, .72)' }
        ];

        // Cada partícula recibe coordenadas propias; no hay mosaicos ni filas.
        const particleCount = window.innerWidth < 700 ? 42 : 58;

        for (let i = 0; i < particleCount; i++) {
          const particle = document.createElement('span');
          const isGlint = i % 6 === 0;
          const tone = palette[Math.floor(Math.random() * palette.length)];
          particle.className = isGlint
            ? 'seasonal-sweep__particle seasonal-sweep__particle--glint'
            : 'seasonal-sweep__particle';

          const size = isGlint ? 3.8 + Math.random() * 2 : 2.7 + Math.random() * 2;
          const duration = 1.75 + Math.random() * .35;
          const delay = Math.random() * .12;

          particle.style.setProperty('--x', (Math.random() * 98 + 1) + '%');
          particle.style.setProperty('--y', (Math.random() * 96 + 2) + '%');
          particle.style.setProperty('--size', size + 'px');
          particle.style.setProperty('--tone', tone.color);
          particle.style.setProperty('--halo', tone.halo);
          particle.style.setProperty('--duration', duration + 's');
          particle.style.setProperty('--delay', delay + 's');
          particle.style.setProperty('--drift', (-12 + Math.random() * 24) + 'px');
          particle.style.setProperty('--peak', (isGlint ? .99 : .88 + Math.random() * .12));

          particles.appendChild(particle);
        }

        overlay.appendChild(ribbon);
        overlay.appendChild(particles);
        document.body.appendChild(overlay);

        const removeOverlay = () => {
          if (overlay.isConnected) overlay.remove();
        };

        ribbon.addEventListener('animationend', removeOverlay, { once: true });
        window.setTimeout(removeOverlay, 2600);
      }, 150);
    };

    function onFirstScroll() {
      runSweep();
    }

    window.addEventListener('scroll', onFirstScroll, { passive: true });
  }, { once: true });
})();
