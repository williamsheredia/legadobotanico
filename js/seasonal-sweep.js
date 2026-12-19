/* Barrido festivo de bienvenida — Legado Botánico
   Se activa una sola vez después de window.load y de una acción
   explícita de desplazamiento del visitante. */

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
    let touchStartY = null;

    const cleanupInputListeners = () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };

    const runSweep = () => {
      if (hasRun) return;
      hasRun = true;
      cleanupInputListeners();

      window.setTimeout(() => {
        const overlay = document.createElement('div');
        overlay.className = 'seasonal-sweep';
        overlay.setAttribute('aria-hidden', 'true');

        const ribbon = document.createElement('div');
        ribbon.className = 'seasonal-sweep__ribbon';

        const backgroundParticles = document.createElement('div');
        backgroundParticles.className =
          'seasonal-sweep__particles seasonal-sweep__particles--background';

        const foregroundParticles = document.createElement('div');
        foregroundParticles.className =
          'seasonal-sweep__particles seasonal-sweep__particles--foreground';

        const palette = [
          { color: 'rgba(38, 190, 76, 1)', halo: 'rgba(38, 190, 76, .86)' },
          { color: 'rgba(220, 48, 62, 1)', halo: 'rgba(220, 48, 62, .86)' },
          { color: 'rgba(255, 190, 54, 1)', halo: 'rgba(255, 190, 54, .84)' },
          { color: 'rgba(91, 210, 128, 1)', halo: 'rgba(91, 210, 128, .82)' },
          { color: 'rgba(242, 104, 111, 1)', halo: 'rgba(242, 104, 111, .84)' },
          { color: 'rgba(224, 164, 65, 1)', halo: 'rgba(224, 164, 65, .82)' }
        ];

        const isMobile = window.innerWidth < 700;
        const foregroundCount = isMobile ? 42 : 58;
        const backgroundCount = isMobile ? 76 : 116;

        const addParticle = (layer, index, isBackground) => {
          const particle = document.createElement('span');
          const isGlint = !isBackground && index % 6 === 0;
          const tone = palette[Math.floor(Math.random() * palette.length)];

          particle.className = isBackground
            ? 'seasonal-sweep__particle seasonal-sweep__particle--background'
            : (isGlint
                ? 'seasonal-sweep__particle seasonal-sweep__particle--glint'
                : 'seasonal-sweep__particle');

          // Las partículas del fondo son más pequeñas, con luminosidad equivalente.
          const size = isBackground
            ? 1.8 + Math.random() * 1.1
            : (isGlint ? 3.8 + Math.random() * 2 : 2.7 + Math.random() * 2);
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
          particle.style.setProperty('--peak', isGlint ? .99 : .94 + Math.random() * .06);

          layer.appendChild(particle);
        };

        for (let i = 0; i < backgroundCount; i++) {
          addParticle(backgroundParticles, i, true);
        }

        for (let i = 0; i < foregroundCount; i++) {
          addParticle(foregroundParticles, i, false);
        }

        overlay.appendChild(ribbon);
        overlay.appendChild(backgroundParticles);
        overlay.appendChild(foregroundParticles);
        document.body.appendChild(overlay);

        const removeOverlay = () => {
          if (overlay.isConnected) overlay.remove();
        };

        ribbon.addEventListener('animationend', removeOverlay, { once: true });
        window.setTimeout(removeOverlay, 2600);
      }, 150);
    };

    // La rueda o el panel táctil cuentan solo si hay desplazamiento vertical.
    function onWheel(event) {
      if (Math.abs(event.deltaY) > 0) runSweep();
    }

    // En móvil se exige un gesto vertical real, no el simple contacto con la pantalla.
    function onTouchStart(event) {
      if (event.touches && event.touches.length) {
        touchStartY = event.touches[0].clientY;
      }
    }

    function onTouchMove(event) {
      if (!event.touches || !event.touches.length || touchStartY === null) return;
      const currentY = event.touches[0].clientY;
      if (Math.abs(currentY - touchStartY) >= 8) runSweep();
    }

    // También admite teclas habituales de desplazamiento.
    function onKeyDown(event) {
      const scrollKeys = [
        'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp',
        ' ', 'Home', 'End'
      ];
      if (scrollKeys.includes(event.key)) runSweep();
    }

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
  }, { once: true });
})();
