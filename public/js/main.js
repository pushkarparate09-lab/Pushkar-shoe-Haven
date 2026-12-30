(() => {
  'use strict';

  // 1. Mobile Navigation Drawer
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const expanded = mobileBtn.getAttribute('aria-expanded') === 'true';
      mobileBtn.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.hidden = expanded;
    });
  }

  // 2. Native <dialog> Size Guide + closedby="any" progressive enhancement fallback
  const sizeDialog = document.getElementById('size-guide-dialog');
  document.querySelectorAll('[data-open-size-guide]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (sizeDialog && typeof sizeDialog.showModal === 'function') {
        sizeDialog.showModal();
      }
    });
  });

  if (sizeDialog && !('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    sizeDialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, sizeDialog); });
    sizeDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, sizeDialog)) sizeDialog.close();
    });
  }

  // 3. Hero Floating Shoe Pause/Play Accessibility Control (WCAG 2.2.2)
  const heroToggleBtn = document.getElementById('hero-motion-toggle');
  const heroFloatEl = document.querySelector('.hero-shoe-float');
  if (heroToggleBtn && heroFloatEl) {
    heroToggleBtn.addEventListener('click', () => {
      const paused = heroFloatEl.classList.toggle('is-paused');
      heroToggleBtn.textContent = paused ? 'Resume motion' : 'Pause motion';
    });
  }

  // 4. Scroll Reveal Fallback for browsers without CSS view() scroll-driven animations
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  ) {
    const reveals = document.querySelectorAll('.reveal-on-scroll');
    if (reveals.length && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12 }
      );
      reveals.forEach((el) => observer.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }
  }

  // 5. Cookie Consent Banner (Accept / Reject)
  const COOKIE_KEY = 'psh_cookie_consent';
  const banner = document.getElementById('cookie-banner');
  const acceptBtn = document.getElementById('cookie-accept');
  const rejectBtn = document.getElementById('cookie-reject');
  const manageBtn = document.getElementById('manage-cookie-prefs');

  const getConsent = () => {
    try {
      return localStorage.getItem(COOKIE_KEY);
    } catch {
      return null;
    }
  };

  const setConsent = (choice) => {
    try {
      localStorage.setItem(COOKIE_KEY, choice);
    } catch {
      // ignore storage failure
    }
    document.cookie = `${COOKIE_KEY}=${choice}; Path=/; Max-Age=${60 * 60 * 24 * 180}; SameSite=Lax`;
    if (banner) banner.hidden = true;
  };

  if (banner && !getConsent()) {
    banner.hidden = false;
  }
  if (acceptBtn) acceptBtn.addEventListener('click', () => setConsent('accepted'));
  if (rejectBtn) rejectBtn.addEventListener('click', () => setConsent('rejected'));
  if (manageBtn && banner) {
    manageBtn.addEventListener('click', () => {
      banner.hidden = false;
      acceptBtn?.focus();
    });
  }

  // 6. Accessible Form Validation & ARIA Sync (:user-invalid + fallback)
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyState = new WeakMap();

  const syncControl = (el) => {
    if (!el.matches?.('input, select, textarea')) return;
    const invalid = supportsUserInvalid
      ? el.matches(':user-invalid')
      : el.classList.contains('user-invalid-fallback');
    el.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    linkError(el, invalid);
  };

  document.querySelectorAll('input, select, textarea').forEach((el) => {
    if (!el.hasAttribute('aria-invalid')) el.setAttribute('aria-invalid', 'false');
  });

  if (!supportsUserInvalid) {
    document.addEventListener(
      'blur',
      (e) => {
        const el = e.target;
        if (!el.checkValidity) return;
        const st = dirtyState.get(el) || { interacted: false, blurred: false };
        st.blurred = true;
        dirtyState.set(el, st);
        if (st.interacted) {
          el.classList.toggle('user-invalid-fallback', !el.validity.valid);
          syncControl(el);
        }
      },
      true
    );
    document.addEventListener('input', (e) => {
      const el = e.target;
      if (!el.checkValidity) return;
      const st = dirtyState.get(el) || { interacted: false, blurred: false };
      st.interacted = true;
      dirtyState.set(el, st);
      if (st.blurred) {
        el.classList.toggle('user-invalid-fallback', !el.validity.valid);
        syncControl(el);
      }
    });
  } else {
    document.addEventListener('blur', (e) => syncControl(e.target), true);
    document.addEventListener('input', (e) => syncControl(e.target));
    document.addEventListener('change', (e) => syncControl(e.target), true);
  }

  document.addEventListener(
    'invalid',
    (e) => {
      const el = e.target;
      if (!supportsUserInvalid) el.classList.add('user-invalid-fallback');
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
    },
    true
  );

  // 7. Password visibility toggle
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle-password');
      const input = document.getElementById(targetId);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(isHidden));
      btn.textContent = isHidden ? 'Hide' : 'Show';
    });
  });
})();
