const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

// 1. Мобильное меню в стеклянной шапке
const menuToggle = document.getElementById('menu-toggle');
const mobileNav = document.getElementById('mobile-nav');

if (menuToggle && mobileNav) {
  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
    mobileNav.hidden = true;
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeMenu();
    } else {
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Закрыть меню');
      mobileNav.hidden = false;
    }
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuToggle.focus();
    }
  });
}

// 2. Плавное появление секций при прокрутке (сдвиг до 16 px, 750 мс)
const revealSections = document.querySelectorAll('.reveal-section');

if (!reducedMotionQuery.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: '0px 0px -24px 0px',
      threshold: 0.01
    }
  );

  revealSections.forEach((section) => {
    section.classList.add('is-armed');
    observer.observe(section);
  });
}

// 3. Деликатный параллакс экранов приложения на первом экране
const parallaxPhones = document.querySelectorAll('[data-parallax]');

if (!reducedMotionQuery.matches && parallaxPhones.length > 0) {
  let ticking = false;

  const updateParallax = () => {
    const scrollY = Math.min(window.scrollY, 720);
    const progress = scrollY / 720;

    parallaxPhones.forEach((el) => {
      const factor = Number(el.getAttribute('data-parallax')) || 0;
      const offset = Math.round(progress * factor);
      if (el.classList.contains('app-phone-back')) {
        const isMobile = window.innerWidth <= 639;
        el.style.transform = isMobile
          ? `scale(0.95) translate3d(0, ${offset}px, 0)`
          : `scale(0.92) translate3d(0, ${16 + offset}px, 0)`;
      } else {
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      }
    });

    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
      }
    },
    { passive: true }
  );
}

reducedMotionQuery.addEventListener('change', (e) => {
  if (e.matches) {
    revealSections.forEach((section) => {
      section.classList.remove('is-armed');
      section.classList.add('is-visible');
    });
    parallaxPhones.forEach((el) => {
      el.style.transform = '';
    });
  }
});
