/* ================================================================
   MARENCO & ASOCIADOS - Interactividad
   ================================================================ */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };

  // ----- Año dinámico en footer ---------------------------------
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ----- Nav móvil ---------------------------------------------
  var navToggle = $('.nav-toggle');
  var primaryNav = $('#primary-nav');

  if (navToggle && primaryNav) {
    var siteHeader = $('#siteHeader');
    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      primaryNav.classList.toggle('open');
      if (siteHeader) siteHeader.classList.toggle('nav-open', !isOpen);
      document.body.style.overflow = !isOpen ? 'hidden' : '';
    });

    // Cerrar nav móvil al clickear en un link
    $$('.primary-nav a').forEach(function (link) {
      link.addEventListener('click', function () {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('open');
        if (siteHeader) siteHeader.classList.remove('nav-open');
        document.body.style.overflow = '';
      });
    });
  }

  // ----- Reveal on scroll ---------------------------------------
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var delay = parseInt(entry.target.dataset.delay || '0', 10);
          setTimeout(function () {
            entry.target.classList.add('is-visible');
          }, delay);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -50px 0px', threshold: 0.05 });

    reveals.forEach(function (el) { io.observe(el); });
  } else {
    // Fallback: mostrar todo
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // ----- Lang switch (visual only para demo) --------------------
  $$('.lang-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('.lang-btn').forEach(function (b) {
        b.classList.remove('active');
        b.removeAttribute('aria-current');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-current', 'true');
    });
  });

  // ----- Form validation + envío --------------------------------
  var form = $('#contactForm');
  var formStatus = $('#formStatus');

  function setStatus(msg, type) {
    if (!formStatus) return;
    formStatus.textContent = msg;
    formStatus.classList.remove('success', 'error');
    if (type) formStatus.classList.add(type);
  }

  function markError(field, hasError) {
    var wrapper = field.closest('.form-field');
    if (!wrapper) return;
    wrapper.classList.toggle('error', hasError);
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function validateForm() {
    var ok = true;
    var firstError = null;

    var required = $$('[required]', form);
    required.forEach(function (field) {
      var value = (field.value || '').trim();
      var isOk = !!value;
      if (field.type === 'email') isOk = validateEmail(value);

      markError(field, !isOk);

      if (!isOk) {
        ok = false;
        if (!firstError) firstError = field;
      }
    });

    if (firstError) {
      firstError.focus({ preventScroll: false });
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return ok;
  }

  if (form) {
    // Limpiar errores al editar
    $$('input, select, textarea', form).forEach(function (field) {
      field.addEventListener('input', function () {
        var wrapper = field.closest('.form-field');
        if (wrapper && wrapper.classList.contains('error')) {
          wrapper.classList.remove('error');
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm()) {
        setStatus('Por favor revise los campos marcados.', 'error');
        return;
      }

      // Honeypot: si está lleno, ignorar (es un bot)
      var gotcha = form.querySelector('[name="_gotcha"]');
      if (gotcha && gotcha.value) return;

      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.6';
      }

      setStatus('Enviando…');

      // Demo: simular envío exitoso después de 1.2s
      // En producción reemplazar por fetch a Formspree o backend.
      setTimeout(function () {
        setStatus('Solicitud recibida. Le respondemos en un día hábil.', 'success');
        form.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = '1';
        }
      }, 1200);
    });
  }

  // ----- Smooth scroll para anchors (con offset del header) -----
  $$('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (href === '#' || href === '#!') return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      var headerOffset = 80;
      var rect = target.getBoundingClientRect();
      var top = rect.top + window.pageYOffset - headerOffset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

})();
