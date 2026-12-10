(() => {
  const root = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');
  const icon = document.querySelector('.theme-icon');
  const label = document.querySelector('.theme-label');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('relationship-site-theme');
  } catch {
    // O tema continua funcionando mesmo quando o navegador bloqueia o armazenamento local.
  }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    root.dataset.theme = theme;
    toggle.setAttribute('aria-pressed', String(isDark));
    toggle.setAttribute('aria-label', isDark ? 'Ativar tema claro' : 'Ativar tema escuro');
    icon.textContent = isDark ? '☀' : '☾';
    label.textContent = isDark ? 'Modo claro' : 'Modo escuro';
    themeColor.setAttribute('content', isDark ? '#151115' : '#fff8fb');
  }

  function animateTheme(theme) {
    root.classList.add('theme-transitioning');
    applyTheme(theme);
    window.setTimeout(() => root.classList.remove('theme-transitioning'), 980);
  }

  applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));
  toggle.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('relationship-site-theme', nextTheme);
    } catch {
      // A animação e a troca de tema não dependem de salvar a preferência.
    }
    animateTheme(nextTheme);
  });

  const moreButton = document.querySelector('.more-button');
  const letterExtra = document.querySelector('#letter-extra');
  moreButton.addEventListener('click', () => {
    const isExpanded = moreButton.getAttribute('aria-expanded') === 'true';
    moreButton.setAttribute('aria-expanded', String(!isExpanded));
    letterExtra.hidden = isExpanded;
    moreButton.innerHTML = isExpanded
      ? 'Ver mais <span aria-hidden="true">↓</span>'
      : 'Ver menos <span aria-hidden="true">↑</span>';

    if (!isExpanded) {
      letterExtra.classList.remove('letter-revealed');
      void letterExtra.offsetWidth;
      letterExtra.classList.add('letter-revealed');
    }
  });

  let arrivalTimer;
  let scrollAnimationFrame = null;
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (!target) return;

      event.preventDefault();
      window.cancelAnimationFrame(scrollAnimationFrame);
      const topbar = document.querySelector('.topbar');
      const headerOffset = topbar ? topbar.getBoundingClientRect().height : 0;
      const scroller = document.scrollingElement || document.documentElement;
      const startPosition = scroller.scrollTop;
      const targetPosition = Math.max(0, startPosition + target.getBoundingClientRect().top - headerOffset - 16);
      const travelDistance = Math.abs(targetPosition - startPosition);
      const duration = 1250;
      const startedAt = performance.now();

      function animateScroll(now) {
        const progress = Math.min((now - startedAt) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        scroller.scrollTop = startPosition + (targetPosition - startPosition) * easedProgress;

        if (progress < 1) {
          scrollAnimationFrame = window.requestAnimationFrame(animateScroll);
        } else {
          scrollAnimationFrame = null;
        }
      }

      scrollAnimationFrame = window.requestAnimationFrame(animateScroll);

      if (window.location.hash !== link.hash) {
        try {
          window.history.pushState(null, '', link.hash);
        } catch {
          // A falha ao atualizar a URL não deve interromper a rolagem.
        }
      }

      window.clearTimeout(arrivalTimer);
      const arrivalDelay = Math.min(duration, 220 + travelDistance * 0.5);
      arrivalTimer = window.setTimeout(() => {
        target.classList.remove('scroll-arrival');
        void target.offsetWidth;
        target.classList.add('scroll-arrival');
      }, arrivalDelay);
    });
  });

  document.addEventListener('animationend', (event) => {
    if (event.animationName === 'section-arrival') {
      event.target.classList.remove('scroll-arrival');
    }
  });
})();
