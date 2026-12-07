document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. CABECERA Y MENÚ HAMBURGUESA DINÁMICO
  // ==========================================
  const header = document.querySelector('.site-header');
  const toggleBtn = document.querySelector('.menu-toggle');
  const menuNav = document.querySelector('.nav-links');

  // Efecto traslúcido en scroll
  if (header) {
    const updateHeaderState = () => {
      header.classList.toggle('scrolled', window.scrollY > 30);
    };

    updateHeaderState();
    window.addEventListener('scroll', updateHeaderState, { passive: true });
  }

  // Apertura y cierre del menú móvil
  if (toggleBtn && menuNav) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = menuNav.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', isOpen);
      toggleBtn.classList.remove('arrow'); // Detiene la animación pendular al abrir
    });

    // Cierre al seleccionar un enlace
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => {
        menuNav.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Temporizador para alternar la animación de hojas en estado reposo
    setInterval(() => {
      if (!menuNav.classList.contains('open')) {
        toggleBtn.classList.toggle('arrow');
      }
    }, 3500);
  }

  // Año dinámico para el footer
  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ==========================================
  // 2. CARGA DINÁMICA DE FEED DE INSTAGRAM
  // ==========================================
  const instaContainer = document.getElementById("insta-feed");
  if (instaContainer) {
    fetch("/.netlify/functions/instagram")
      .then((res) => res.json())
      .then((data) => {
        const posts = data.data || data.media?.data || [];

        if (posts.length === 0) {
          instaContainer.innerHTML = "<p class='insta-loading'>Aucune publication récente n’a été trouvée.</p>";
          return;
        }

        instaContainer.innerHTML = "";

        posts.slice(0, 4).forEach((post) => {
          const imageUrl = post.media_type === "VIDEO" ? post.thumbnail_url : post.media_url;
          const date = new Date(post.timestamp).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "short",
            year: "numeric"
          });
          const caption = post.caption || "Voir la publication sur Instagram";

          const card = document.createElement("article");
          card.className = "insta-card";
          card.innerHTML = `
            <img src="${imageUrl}" alt="Publication de Legado Botánico" class="insta-media" loading="lazy">
            <div class="insta-body">
              <span class="insta-date">${date}</span>
              <p class="insta-caption">${caption}</p>
              <a href="${post.permalink}" target="_blank" rel="noopener noreferrer" class="insta-link">Voir sur Instagram →</a>
            </div>
          `;
          instaContainer.appendChild(card);
        });
      })
      .catch(() => {
        instaContainer.innerHTML = "<p class='insta-loading'>Suivez nos dernières actualités sur Instagram.</p>";
      });
  }

  // ==========================================
  // 3. GESTIÓN DE MODALES POP-UP (AJAX)
  // ==========================================
  const setupModal = (btnAbrirId, btnCerrarId, modalId, formName, exitoTitulo, exitoTexto, btnFooterId) => {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    const form = modal.querySelector(`form[name="${formName}"]`);
    const btnCerrar = document.getElementById(btnCerrarId);
    const btnAbrir = document.getElementById(btnAbrirId);
    const btnFooter = document.getElementById(btnFooterId);

    if (!form) return;

    // Crear contenedor para mensaje de respuesta AJAX
    let exitoContainer = modal.querySelector('.modal-exito-mensaje');
    if (!exitoContainer) {
      exitoContainer = document.createElement('div');
      exitoContainer.className = 'modal-exito-mensaje';
      exitoContainer.style.display = 'none';
      exitoContainer.style.textAlign = 'center';
      exitoContainer.style.padding = '30px 10px';
      modal.querySelector('.modal-content').appendChild(exitoContainer);
    }

    const abrir = () => {
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const cerrarModal = () => {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      
      setTimeout(() => {
        form.reset();
        form.style.display = 'block';
        const header = modal.querySelector('.form-header');
        if (header) header.style.display = 'block';
        exitoContainer.style.display = 'none';
      }, 300);
    };

    if (btnAbrir) btnAbrir.addEventListener('click', abrir);
    if (btnFooter) btnFooter.addEventListener('click', abrir);
    if (btnCerrar) btnCerrar.addEventListener('click', cerrarModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) cerrarModal();
    });

    
// Envío de formularios
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(form);

  // Procesamiento del formulario de voluntariado en Hosting Perú
  if (formName === 'voluntarios') {
    const botonEnviar = form.querySelector('button[type="submit"]');

    if (botonEnviar) {
      botonEnviar.disabled = true;
      botonEnviar.textContent = 'Envoi en cours…';
    }

    try {
      const response = await fetch('/enviar-voluntariado.php', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      const resultado = await response.json();

      if (!response.ok || resultado.success !== true) {
        throw new Error(
          resultado.message || 'Votre inscription n’a pas pu être envoyée.'
        );
      }

      // Mostrar confirmación únicamente si el servidor confirma el envío
      form.style.display = 'none';

      const header = modal.querySelector('.form-header');
      if (header) header.style.display = 'none';

      exitoContainer.innerHTML = `
        <span style="font-size: 3rem;">🌱</span>
        <h3 style="font-family: 'Playfair Display', serif; font-size: 1.8rem; margin: 15px 0 10px; color: var(--ink);">${exitoTitulo}</h3>
        <p style="color: var(--muted); line-height: 1.5;">${exitoTexto}</p>
      `;

      exitoContainer.style.display = 'block';

    } catch (error) {
      alert(error.message || 'Une erreur s’est produite lors de l’envoi de votre inscription.');

      if (botonEnviar) {
        botonEnviar.disabled = false;
        botonEnviar.textContent = 'Envoyer l’inscription comme bénévole';
      }

      console.error('Erreur lors de l’envoi de l’inscription bénévole :', error);
    }

    return;
  }




  // Procesamiento del formulario de donaciones en Hosting Perú
  if (formName === 'donaciones') {
    const botonEnviar = form.querySelector('button[type="submit"]');

    if (botonEnviar) {
      botonEnviar.disabled = true;
      botonEnviar.textContent = 'Envoi en cours…';
    }

    try {
      const response = await fetch('/enviar-donaciones.php', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      const resultado = await response.json();

      if (!response.ok || resultado.success !== true) {
        throw new Error(
          resultado.message || 'Votre proposition n’a pas pu être envoyée.'
        );
      }

      // Mostrar confirmación únicamente si el servidor confirma el envío
      form.style.display = 'none';

      const header = modal.querySelector('.form-header');
      if (header) header.style.display = 'none';

      exitoContainer.innerHTML = `
        <span style="font-size: 3rem;">🌱</span>
        <h3 style="font-family: 'Playfair Display', serif; font-size: 1.8rem; margin: 15px 0 10px; color: var(--ink);">${exitoTitulo}</h3>
        <p style="color: var(--muted); line-height: 1.5;">${exitoTexto}</p>
      `;

      exitoContainer.style.display = 'block';

    } catch (error) {
      alert(error.message || 'Une erreur s’est produite lors de l’envoi de votre proposition.');

      if (botonEnviar) {
        botonEnviar.disabled = false;
        botonEnviar.textContent = 'Envoyer la proposition de contribution';
      }

      console.error('Erreur lors de l’envoi de la contribution :', error);
    }

    return;
  }






  // Procesamiento del formulario de alianzas en Hosting Perú
  if (formName === 'alianzas') {
    const botonEnviar = form.querySelector('button[type="submit"]');

    if (botonEnviar) {
      botonEnviar.disabled = true;
      botonEnviar.textContent = 'Envoi en cours…';
    }

    try {
      const response = await fetch('/enviar-alianzas.php', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      const resultado = await response.json();

      if (!response.ok || resultado.success !== true) {
        throw new Error(
          resultado.message || 'La proposition de partenariat n’a pas pu être envoyée.'
        );
      }

      // Mostrar confirmación únicamente si el servidor confirma el envío
      form.style.display = 'none';

      const header = modal.querySelector('.form-header');
      if (header) header.style.display = 'none';

      exitoContainer.innerHTML = `
        <span style="font-size: 3rem;">🌱</span>
        <h3 style="font-family: 'Playfair Display', serif; font-size: 1.8rem; margin: 15px 0 10px; color: var(--ink);">${exitoTitulo}</h3>
        <p style="color: var(--muted); line-height: 1.5;">${exitoTexto}</p>
      `;

      exitoContainer.style.display = 'block';

    } catch (error) {
      alert(error.message || 'Une erreur s’est produite lors de l’envoi de la proposition de partenariat.');

      if (botonEnviar) {
        botonEnviar.disabled = false;
        botonEnviar.textContent = 'Envoyer la proposition de partenariat';
      }

      console.error('Erreur lors de l’envoi du partenariat :', error);
    }

    return;
  }




  // Los demás formularios conservan temporalmente el envío Netlify
  fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(formData).toString()
  })
  .then(() => {
    form.style.display = 'none';

    const header = modal.querySelector('.form-header');
    if (header) header.style.display = 'none';

    exitoContainer.innerHTML = `
      <span style="font-size: 3rem;">🌱</span>
      <h3 style="font-family: 'Playfair Display', serif; font-size: 1.8rem; margin: 15px 0 10px; color: var(--ink);">${exitoTitulo}</h3>
      <p style="color: var(--muted); line-height: 1.5;">${exitoTexto}</p>
    `;

    exitoContainer.style.display = 'block';
  })
  .catch((error) => {
    console.error('Error al enviar formulario:', error);
  });
});
 };


  // Inicialización de Modales
  setupModal(
    'btn-abrir-aporte',
    'btn-cerrar-aporte',
    'modal-aporte',
    'donaciones',
    'Merci pour votre proposition !',
    'Nous avons bien reçu vos informations. Nous vous contacterons bientôt pour organiser cela.',
    'btn-abrir-aporte-footer'
  );

  setupModal(
    'btn-abrir-voluntario',
    'btn-cerrar-voluntario',
    'modal-voluntario',
    'voluntarios',
    'Bienvenue dans notre communauté !',
    'Votre inscription comme bénévole a bien été envoyée. Nous vous contacterons bientôt pour organiser votre participation.',
    'btn-abrir-voluntario-footer'
  );

  setupModal(
    'btn-abrir-aliado',
    'btn-cerrar-aliado',
    'modal-aliado',
    'alianzas',
    'Merci pour votre proposition de partenariat !',
    'Nous avons bien reçu la proposition de votre organisation. Nous vous contacterons bientôt pour engager la discussion.'
  );

  // Cierre con la tecla ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Esc') {
      const modalAporte = document.getElementById('modal-aporte');
      const modalVoluntario = document.getElementById('modal-voluntario');

      if (modalAporte?.classList.contains('active')) {
        document.getElementById('btn-cerrar-aporte')?.click();
      }
      if (modalVoluntario?.classList.contains('active')) {
        document.getElementById('btn-cerrar-voluntario')?.click();
      }
    }
  });

 
  // ==========================================
  // 4. SUSCRIPCIÓN AL BOLETÍN INFORMATIVO
  // ==========================================
  const newsletterForm = document.querySelector('form[name="boletin"]');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(newsletterForm);
      const botonEnviar = newsletterForm.querySelector('button[type="submit"]');

      if (botonEnviar) {
        botonEnviar.disabled = true;
        botonEnviar.textContent = 'Envoi en cours…';
      }

      try {
        const response = await fetch('/enviar-boletin.php', {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        const resultado = await response.json();

        if (!response.ok || resultado.success !== true) {
          throw new Error(
            resultado.message || 'Votre inscription à la lettre d’information n’a pas pu être traitée.'
          );
        }

        newsletterForm.innerHTML = `
          <p style="color: #76d577; font-weight: bold; margin-top: 10px;">
            Thank you for joining us! 🌱
          </p>
        `;

      } catch (error) {
        alert(error.message || 'Une erreur s’est produite lors de l’inscription.');

        if (botonEnviar) {
          botonEnviar.disabled = false;
          botonEnviar.textContent = 'S’inscrire';
        }

        console.error('Erreur lors de l’inscription à la lettre d’information :', error);
      }
    });
  }




  // ==========================================
  // 5. POSTULACIONES A PROGRAMAS
  // ==========================================
  const programasForm = document.querySelector('form[name="alianzas_programas"]');

  if (programasForm) {
    programasForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(programasForm);
      const botonEnviar = programasForm.querySelector('button[type="submit"]');

      if (botonEnviar) {
        botonEnviar.disabled = true;
        botonEnviar.textContent = 'Envoi en cours…';
      }

      try {
        const response = await fetch('/enviar-programas.php', {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        const resultado = await response.json();

        if (!response.ok || resultado.success !== true) {
          throw new Error(
            resultado.message || 'Votre proposition n’a pas pu être envoyée.'
          );
        }

        programasForm.innerHTML = `
          <div style="text-align: center; padding: 20px;">
            <span style="font-size: 3rem;">🌱</span>
            <h3 style="color: var(--forest); margin: 15px 0 10px;">
              Thank you for your interest!
            </h3>
            <p style="color: var(--muted); line-height: 1.5;">
              We've received your proposal. We'll be in touch soon.
            </p>
          </div>
        `;

      } catch (error) {
        alert(error.message || 'Une erreur s’est produite lors de l’envoi de votre proposition.');

        if (botonEnviar) {
          botonEnviar.disabled = false;
          botonEnviar.textContent = 'Envoyer la proposition de partenariat →';
        }

        console.error('Erreur lors de l’envoi de la candidature aux programmes :', error);
      }
    });
  }





});









// ==========================================
  // 5. ROTACIÓN AUTOMÁTICA DE GALERÍA (CADA 3 SEGUNDOS)
  // ==========================================
  const galleryGrid = document.getElementById('dynamic-gallery');
  if (galleryGrid) {
    const mainImg = galleryGrid.querySelector('.item-main img');
    const mainCaption = galleryGrid.querySelector('.item-main .gallery-caption');
    const secondaryItems = Array.from(galleryGrid.querySelectorAll('.gallery-item:not(.item-main)'));

    let currentRotationIndex = 0;

    const rotateGalleryImage = () => {
      // Solo ejecutar rotación automática en pantallas de escritorio (> 768px)
      if (window.innerWidth <= 768 || secondaryItems.length === 0) return;

      const targetItem = secondaryItems[currentRotationIndex];
      const targetImg = targetItem.querySelector('img');
      const targetCaption = targetItem.querySelector('.gallery-caption');

      if (!targetImg || !mainImg) return;

      // Efecto suave de transición por opacidad
      mainImg.style.opacity = '0.3';
      targetImg.style.opacity = '0.3';

      setTimeout(() => {
        // Intercambio de rutas de imagen y leyendas
        const tempSrc = mainImg.src;
        const tempAlt = mainImg.alt;
        const tempText = mainCaption ? mainCaption.textContent : '';

        mainImg.src = targetImg.src;
        mainImg.alt = targetImg.alt;
        if (mainCaption && targetCaption) mainCaption.textContent = targetCaption.textContent;

        targetImg.src = tempSrc;
        targetImg.alt = tempAlt;
        if (targetCaption) targetCaption.textContent = tempText;

        mainImg.style.opacity = '1';
        targetImg.style.opacity = '1';
      }, 300);

      currentRotationIndex = (currentRotationIndex + 1) % secondaryItems.length;
    };

    // Rotación automática cada 3000 ms (3 segundos)
    let galleryInterval = setInterval(rotateGalleryImage, 3000);

    // Pausar rotación si el usuario pasa el cursor sobre la galería
    galleryGrid.addEventListener('mouseenter', () => clearInterval(galleryInterval));
    galleryGrid.addEventListener('mouseleave', () => {
      galleryInterval = setInterval(rotateGalleryImage, 3000);
    });
  }







// ==========================================
  // 6. VISOR AMPLIADO (LIGHTBOX) PARA LA GALERÍA
  // ==========================================
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (galleryItems.length > 0) {
    // Crear la estructura modal dinámicamente si no existe
    let lightbox = document.querySelector('.gallery-lightbox');
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.className = 'gallery-lightbox';
      lightbox.setAttribute('aria-hidden', 'true');
      lightbox.innerHTML = `
        <div class="lightbox-content">
          <button type="button" class="lightbox-close" aria-label="Fermer l’image">&times;</button>
          <img src="" alt="" class="lightbox-img">
          <div class="lightbox-caption"></div>
        </div>
      `;
      document.body.appendChild(lightbox);
    }

    const lbImg = lightbox.querySelector('.lightbox-img');
    const lbCaption = lightbox.querySelector('.lightbox-caption');
    const lbClose = lightbox.querySelector('.lightbox-close');

    const openLightbox = (imgSrc, imgAlt, captionText) => {
      lbImg.src = imgSrc;
      lbImg.alt = imgAlt;
      lbCaption.textContent = captionText || '';
      lightbox.classList.add('active');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden'; // Evita scroll de fondo
    };

    const closeLightbox = () => {
      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      setTimeout(() => {
        lbImg.src = '';
      }, 300);
    };

    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        const caption = item.querySelector('.gallery-caption');
        if (img) {
          openLightbox(img.src, img.alt, caption ? caption.textContent : '');
        }
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if ((e.key === 'Escape' || e.key === 'Esc') && lightbox.classList.contains('active')) {
        closeLightbox();
      }
    });
  }
  
  



    
// ==========================================
// GOATCOUNTER - ESTADÍSTICAS Y CONTADOR PÚBLICO ALEBO
// ==========================================
(function () {

    // 1. REGISTRO DE VISITAS EN GOATCOUNTER
    if (!document.querySelector('script[data-goatcounter]')) {
        const script = document.createElement('script');
        script.dataset.goatcounter =
            'https://legadobotanico.goatcounter.com/count';
        script.async = true;
        script.src = 'https://gc.zgo.at/count.js';

        document.body.appendChild(script);
    }

    // 2. CONTADOR VISIBLE EN EL FOOTER
    const footer = document.querySelector('.footer-bottom');
    if (!footer) return;

    // Evitar duplicar el contador
    if (document.getElementById('alebo-visitor-counter')) return;

    
    const counter = document.createElement('div');
    counter.id = 'alebo-visitor-counter';

    counter.style.cssText = `
        margin: 16px auto 0;
        padding: 14px 12px 22px;
        border-top: 1px solid #718A70;
        background: transparent;
        color: #D7E5D0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        flex-wrap: wrap;
        text-align: left;
        max-width: 340px;
        box-sizing: border-box;
    `;

    counter.innerHTML = `
        <span style="font-size:23px;color:#A9C99A;">♧</span>
        <div>
            <div style="font-size:13px;color:#D7E5D0;">
                Notre communauté nous rend visite
            </div>
            <div style="font-size:11px;color:#AFC7A5;">
                Grandissons ensemble
            </div>
        </div>
        <strong id="alebo-visitor-count"
            style="font-size:21px;color:#C5DEA9;">
            ...
        </strong>
    `;

    footer.appendChild(counter);


    // 3. CONSULTAR TOTAL HISTÓRICO DE VISITAS
    fetch('https://legadobotanico.goatcounter.com/counter/TOTAL.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Impossible de récupérer le compteur de visites');
            }
            return response.json();
        })
        .then(data => {
            const number = document.getElementById('alebo-visitor-count');
            if (number) number.textContent = data.count;
        })
        .catch(error => {
            console.error('ALEBO visitor counter error:', error);
        });

})();
