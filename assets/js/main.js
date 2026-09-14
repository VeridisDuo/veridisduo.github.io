/* Veridis Duo — main.js */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    document.documentElement.classList.add('loaded');

    /* ---------- 1. mobile menu ---------- */
    var toggle = document.getElementById('menuToggle');
    var navLinks = document.getElementById('navLinks');

    if (toggle && navLinks) {
      var setMenu = function (open) {
        navLinks.classList.toggle('active', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      };

      toggle.addEventListener('click', function () {
        setMenu(toggle.getAttribute('aria-expanded') !== 'true');
      });

      navLinks.addEventListener('click', function (e) {
        if (e.target.closest('a')) setMenu(false);
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
          setMenu(false);
          toggle.focus();
        }
      });
    }

    /* ---------- 2. sticky nav shadow ---------- */
    var navbar = document.getElementById('navbar');
    if (navbar) {
      var ticking = false;
      var onScroll = function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          navbar.classList.toggle('stuck', window.scrollY > 8);
          ticking = false;
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    /* ---------- 3. scroll reveal ---------- */
    var revealTargets = document.querySelectorAll(
      '.section-header, .service-card, .nfc-text, .nfc-visual, .how li,' +
      '.project-card, .github-showcase-box, .about-box, .contact-info, .contact-form-wrapper'
    );

    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach(function (el) { el.classList.add('active'); });
    } else {
      revealTargets.forEach(function (el, i) {
        el.classList.add('reveal');
        el.style.transitionDelay = (Math.min(i % 4, 3) * 0.07) + 's';
      });

      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('active');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

      revealTargets.forEach(function (el) { revealObserver.observe(el); });
    }

    /* ---------- 4. NFC card tilt ---------- */
    var card = document.querySelector('.nfc-card-mockup');
    var stage = document.querySelector('.nfc-visual');

    if (card && stage && finePointer.matches && !reduceMotion.matches) {
      var frame = null;
      var pending = null;

      var apply = function () {
        frame = null;
        if (!pending) return;
        card.style.transform =
          'rotateX(' + pending.x + 'deg) rotateY(' + pending.y + 'deg) scale3d(1.03,1.03,1.03)';
      };

      stage.addEventListener('mousemove', function (e) {
        var r = stage.getBoundingClientRect();
        var dx = e.clientX - r.left - r.width / 2;
        var dy = e.clientY - r.top - r.height / 2;
        pending = {
          x: (-(dy / (r.height / 2)) * 9).toFixed(2),
          y: ((dx / (r.width / 2)) * 9).toFixed(2)
        };
        if (frame === null) frame = requestAnimationFrame(apply);
      });

      stage.addEventListener('mouseleave', function () {
        pending = null;
        if (frame !== null) { cancelAnimationFrame(frame); frame = null; }
        card.style.transform = '';
      });
    }

    /* ---------- 5. file upload & remove logic ---------- */
    var fileInput = document.getElementById('attachment');
    var fileNameSpan = document.getElementById('fileName');
    var removeFileBtn = document.getElementById('removeFileBtn');

    if (fileInput && fileNameSpan && removeFileBtn) {
      fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files.length > 0) {
          fileNameSpan.textContent = fileInput.files[0].name;
          fileNameSpan.style.color = 'var(--text-dark)';
          removeFileBtn.style.display = 'flex';
        } else {
          fileNameSpan.textContent = 'Επιλέξτε αρχείο (προαιρετικό)';
          fileNameSpan.style.color = '';
          removeFileBtn.style.display = 'none';
        }
      });

      removeFileBtn.addEventListener('click', function () {
        fileInput.value = '';
        fileNameSpan.textContent = 'Επιλέξτε αρχείο (προαιρετικό)';
        fileNameSpan.style.color = '';
        removeFileBtn.style.display = 'none';
      });
    }

    /* ---------- 6. contact form ---------- */
    var form = document.getElementById('contactForm');
    var feedback = document.getElementById('formFeedback');
    var submitBtn = document.getElementById('submitBtn');

    if (form && feedback && submitBtn) {
      var label = submitBtn.querySelector('span');
      var idleText = label ? label.textContent : 'Αποστολή';

      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        submitBtn.disabled = true;
        if (label) label.textContent = 'Αποστολή…';
        feedback.textContent = '';
        feedback.style.color = '';

        try {
          var res = await fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { Accept: 'application/json' }
          });
          var data = await res.json();

          if (data.success) {
            feedback.style.color = 'var(--accent-green)';
            feedback.textContent = 'Ευχαριστούμε! Το μήνυμά σας στάλθηκε — απαντάμε αυθημερόν.';
            form.reset();
            if (fileNameSpan && removeFileBtn) {
              fileNameSpan.textContent = 'Επιλέξτε αρχείο (προαιρετικό)';
              fileNameSpan.style.color = '';
              removeFileBtn.style.display = 'none';
            }
          } else {
            feedback.style.color = '#b3261e';
            feedback.textContent = 'Το μήνυμα δεν στάλθηκε. Δοκιμάστε ξανά ή γράψτε μας στο Instagram.';
          }
        } catch (err) {
          feedback.style.color = '#b3261e';
          feedback.textContent = 'Δεν υπάρχει σύνδεση. Ελέγξτε το internet και δοκιμάστε ξανά.';
        } finally {
          submitBtn.disabled = false;
          if (label) label.textContent = idleText;
        }
      });
    }

    /* ---------- 7. fullscreen flashlight effect ---------- */
    var flashlight = document.getElementById('flashlight');
    if (flashlight) {
      flashlight.style.left = '50vw';
      flashlight.style.top = '50vh';

      window.addEventListener('pointermove', function (e) {
        flashlight.style.left = e.clientX + 'px';
        flashlight.style.top = e.clientY + 'px';
      }, { passive: true });
    }
  });
})();
