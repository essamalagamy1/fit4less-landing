/* ============================================================
   Fit4Less Landing Page – main.js
   - Bilingual i18n Engine (AR / EN) with RTL/LTR & Font switching
   - Motion.dev Animations (Hero entrance, inView reveal, Counters)
   - Interactive Branch Explorer & Dynamic Map Pan
   - Mobile Menu & Navbar scroll states
   - Smooth anchor navigation & FAQ Accordion
   ============================================================ */

(function () {
  'use strict';

  /* ---- Utilities ---- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     1. BILINGUAL i18n ENGINE (AR / EN)
     ============================================================ */
  function getTranslationsDict() {
    if (typeof window !== 'undefined' && window.translations) return window.translations;
    if (typeof translations !== 'undefined') return translations;
    return null;
  }

  let currentLang = 'ar';
  try {
    const saved = localStorage.getItem('fit4less_lang');
    if (saved === 'ar' || saved === 'en') currentLang = saved;
  } catch (e) {
    /* localStorage disabled/restricted */
  }

  function getTranslation(obj, keyPath) {
    if (!obj || !keyPath) return null;
    return keyPath.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
  }

  function setLanguage(lang, persist = true) {
    const allDicts = getTranslationsDict();
    if (!allDicts || !allDicts[lang]) {
      console.warn(`[i18n] Translation dictionary not available for: ${lang}`);
      return;
    }

    currentLang = lang;
    const isAr = lang === 'ar';
    const dict = allDicts[lang];

    // 1. Set document direction, language, and typography
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';

    if (isAr) {
      document.body.style.fontFamily = 'var(--font-arabic)';
    } else {
      document.body.style.fontFamily = 'var(--font-latin)';
    }

    // 2. Meta title & description
    if (dict.meta) {
      if (dict.meta.title) document.title = dict.meta.title;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && dict.meta.description) {
        metaDesc.setAttribute('content', dict.meta.description);
      }
    }

    // 3. Update all [data-i18n] elements
    const i18nElements = document.querySelectorAll('[data-i18n]');
    i18nElements.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const text = getTranslation(dict, key);
      if (text !== null) {
        el.innerHTML = text;
      }
    });

    // 4. Update Language Toggle Button Labels
    const switchLabel = dict.nav ? dict.nav.langSwitch : (isAr ? 'English' : 'العربية');
    const desktopLangLabel = document.querySelector('#lang-toggle-btn .lang-label');
    if (desktopLangLabel) desktopLangLabel.textContent = switchLabel;

    const mobileNavLangLabel = document.querySelector('#mobile-nav-lang-btn .mobile-nav-lang-label');
    if (mobileNavLangLabel) mobileNavLangLabel.textContent = switchLabel;

    const ariaLabel = isAr ? 'Switch language to English' : 'التحويل للغة العربية';
    const desktopLangBtn = document.getElementById('lang-toggle-btn');
    if (desktopLangBtn) desktopLangBtn.setAttribute('aria-label', ariaLabel);
    const mobileNavLangBtn = document.getElementById('mobile-nav-lang-btn');
    if (mobileNavLangBtn) mobileNavLangBtn.setAttribute('aria-label', ariaLabel);

    // 5. Update Interactive Branch Explorer & live open/closed status
    updateBranchDisplay(currentBranchIndex);
    updateBranchOpenStatus();

    // 6. Persist preference
    if (persist) {
      try {
        localStorage.setItem('fit4less_lang', lang);
      } catch (err) {
        /* storage unavailable */
      }
    }

    window.dispatchEvent(new CustomEvent('fit4less:langChange', { detail: { lang } }));
  }

  function toggleLanguage() {
    const targetLang = currentLang === 'ar' ? 'en' : 'ar';
    setLanguage(targetLang, true);
  }

  // Bind desktop & mobile toggle buttons
  const desktopToggleBtn = document.getElementById('lang-toggle-btn');
  if (desktopToggleBtn) {
    desktopToggleBtn.addEventListener('click', toggleLanguage);
  }
  const mobileToggleBtn = document.getElementById('mobile-nav-lang-btn');
  if (mobileToggleBtn) {
    mobileToggleBtn.addEventListener('click', toggleLanguage);
  }

  // Initialize language on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setLanguage(currentLang, false));
  } else {
    setLanguage(currentLang, false);
  }


  /* ============================================================
     2. NAVBAR SCROLL & ACTIVE PAGE/SECTION HIGHLIGHT
     ============================================================ */
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('#mobile-menu nav a');
  const sections = document.querySelectorAll('section[id]');

  function handleNavbarScroll() {
    if (!navbar) return;
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  function highlightActiveNavigation() {
    const rawPath = window.location.pathname.split('/').pop() || 'index.html';
    const currentFile = (rawPath === '' || rawPath === '/') ? 'index.html' : rawPath;
    const isIndexPage = currentFile === 'index.html';

    // 1. Reset all desktop nav links to default white
    navLinks.forEach((link) => {
      link.classList.remove('text-primary-light', 'font-bold');
      link.classList.add('text-white/85');
    });

    mobileNavLinks.forEach((link) => {
      link.classList.remove('text-primary-light');
    });

    // 2. Determine active link
    if (isIndexPage) {
      const scrollPos = window.scrollY + 160;
      let activeSectionId = null;

      sections.forEach((sec) => {
        const top = sec.offsetTop;
        const height = sec.offsetHeight;
        const id = sec.getAttribute('id');
        if (id && scrollPos >= top && scrollPos < top + height) {
          activeSectionId = id;
        }
      });

      let matchedHashLink = false;
      if (activeSectionId && window.scrollY >= 300) {
        navLinks.forEach((link) => {
          const href = link.getAttribute('href') || '';
          if (href === `#${activeSectionId}` || href === `index.html#${activeSectionId}`) {
            link.classList.add('text-primary-light');
            link.classList.remove('text-white/85');
            matchedHashLink = true;
          }
        });
      }

      // If at top or no hash section matched, highlight "الرئيسية"
      if (!matchedHashLink) {
        navLinks.forEach((link) => {
          const href = link.getAttribute('href') || '';
          const filePart = href.split('#')[0].split('?')[0];
          if (!href.includes('#') && (filePart === 'index.html' || filePart === '')) {
            link.classList.add('text-primary-light');
            link.classList.remove('text-white/85');
          }
        });
      }
    } else {
      // On subpages (about.html, menu.html, branches.html, terms.html)
      navLinks.forEach((link) => {
        const href = link.getAttribute('href') || '';
        const filePart = href.split('#')[0].split('?')[0];
        if (filePart === currentFile && !href.includes('#')) {
          link.classList.add('text-primary-light', 'font-bold');
          link.classList.remove('text-white/85');
        }
      });
    }
  }

  window.addEventListener('scroll', highlightActiveNavigation, { passive: true });
  highlightActiveNavigation();


  /* ============================================================
     3. MOBILE MENU TOGGLE
     ============================================================ */
  const menuBtn = document.getElementById('menu-btn');
  const closeBtn = document.getElementById('menu-close');
  const mobileMenu = document.getElementById('mobile-menu');

  function openMenu() {
    if (!mobileMenu) return;
    document.body.classList.add('menu-open');
    if (navbar) {
      navbar.classList.add('opacity-0', 'pointer-events-none');
      navbar.style.display = 'none';
    }
    mobileMenu.classList.remove('hidden');
    requestAnimationFrame(() => {
      mobileMenu.classList.add('visible');
    });
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    if (!mobileMenu) return;
    document.body.classList.remove('menu-open');
    mobileMenu.classList.remove('visible');
    if (navbar) {
      navbar.style.display = '';
      navbar.classList.remove('opacity-0', 'pointer-events-none');
    }
    setTimeout(() => {
      mobileMenu.classList.add('hidden');
    }, 250);
    document.body.style.overflow = '';
  }

  if (menuBtn) menuBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  document.querySelectorAll('#mobile-menu a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024 && mobileMenu && mobileMenu.classList.contains('visible')) {
      closeMenu();
    }
  });


  /* ============================================================
     4. SMOOTH SCROLLING (ANCHORS & CROSS-PAGE ANCHORS)
     ============================================================ */
  document.querySelectorAll('a[href*="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.startsWith('http') || href.startsWith('tel:') || href.startsWith('mailto:')) return;

      const rawPath = window.location.pathname.split('/').pop() || 'index.html';
      const isIndexPage = (rawPath === '' || rawPath === '/' || rawPath === 'index.html');
      const hashIndex = href.indexOf('#');

      if (hashIndex !== -1) {
        const pagePart = href.substring(0, hashIndex);
        const hashPart = href.substring(hashIndex);

        if (hashPart && hashPart !== '#') {
          // If already on index page and clicking index.html#section or #section
          if (pagePart === '' || (isIndexPage && (pagePart === 'index.html' || pagePart === './index.html'))) {
            const target = document.querySelector(hashPart);
            if (target) {
              e.preventDefault();
              const offset = (navbar ? navbar.offsetHeight : 70) + 12;
              const top = target.getBoundingClientRect().top + window.scrollY - offset;
              window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
              history.pushState(null, '', hashPart);
            }
          }
        }
      }
    });
  });


  /* ============================================================
     5. FAQ ACCORDION
     ============================================================ */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((o) => o.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });


  /* ============================================================
     6. INTERACTIVE BRANCH EXPLORER & MAP
     ============================================================ */
  const branchesData = [
    {
      id: "naseem",
      nameAr: "فرع النسيم الشرقي",
      nameEn: "Al-Naseem Al-Sharqi Branch",
      descAr: "شارع حسان بن ثابت (النخيل سابقاً)، بجانب وقت اللياقة",
      descEn: "Hassan Bin Thabit St. (formerly Al-Nakheel), Next to Fitness Time",
      lat: 24.74728,
      lng: 46.82336,
      phone: "0114516498",
      mapUrl: "https://maps.app.goo.gl/PdyMU8kPUAwuvphDA",
      embedUrl: "https://maps.google.com/maps?q=24.74728,46.82336&hl=ar&z=15&output=embed"
    },
    {
      id: "nadwa",
      nameAr: "فرع حي الندوة",
      nameEn: "Al-Nadwa District Branch",
      descAr: "طريق خريص، بجانب وقت اللياقة",
      descEn: "Khurais Road, Next to Fitness Time",
      lat: 24.79351,
      lng: 46.86318,
      phone: "0114516498",
      mapUrl: "https://maps.app.goo.gl/S2XiSoMCiKGhnKi37",
      embedUrl: "https://maps.google.com/maps?q=24.79351,46.86318&hl=ar&z=15&output=embed"
    },
    {
      id: "hamra",
      nameAr: "فرع الحمراء",
      nameEn: "Al-Hamra Branch",
      descAr: "شارع خالد بن الوليد، بجانب بيور جيم",
      descEn: "Khalid Bin Al-Waleed St., Next to PureGym",
      lat: 24.78443,
      lng: 46.74766,
      phone: "0114516498",
      mapUrl: "https://maps.app.goo.gl/QW7D49hJGPh6BUcK9",
      embedUrl: "https://maps.google.com/maps?q=24.78443,46.74766&hl=ar&z=15&output=embed"
    },
    {
      id: "qadisiyyah",
      nameAr: "فرع القادسية",
      nameEn: "Al-Qadisiyyah Branch",
      descAr: "الطريق الدائري الشمالي، بجانب الصالة الاقتصادية",
      descEn: "Northern Ring Road, Next to Economic Hall",
      lat: 24.82878,
      lng: 46.81038,
      phone: "0114516498",
      mapUrl: "https://maps.app.goo.gl/CkhzzUD9667PZ1nN6",
      embedUrl: "https://maps.google.com/maps?q=24.82878,46.81038&hl=ar&z=15&output=embed"
    },
    {
      id: "qurtubah",
      nameAr: "فرع قرطبة",
      nameEn: "Qurtubah Branch",
      descAr: "طريق الثمامة، بجوار جيمنيشن",
      descEn: "Al-Thumamah Road, Next to Gym Nation",
      lat: 24.83595,
      lng: 46.73807,
      phone: "0114516498",
      mapUrl: "https://maps.google.com/?q=24.83595,46.73807",
      embedUrl: "https://maps.google.com/maps?q=24.83595,46.73807&hl=ar&z=15&output=embed"
    },
    {
      id: "maseef",
      nameAr: "فرع المصيف",
      nameEn: "Al-Maseef Branch",
      descAr: "الطريق الدائري الشمالي الفرعي، بجوار مجمع سجايا الطبي",
      descEn: "Northern Ring Branch Road, Next to Sajaya Medical Complex",
      lat: 24.77588,
      lng: 46.68379,
      phone: "0114516498",
      mapUrl: "https://maps.app.goo.gl/Qq22PZMe3ZnBPGwx8",
      embedUrl: "https://maps.google.com/maps?q=24.77588,46.68379&hl=ar&z=15&output=embed"
    },
    {
      id: "rayan",
      nameAr: "فرع الريان",
      nameEn: "Al-Rayan Branch",
      descAr: "طريق خريص الفرعي، بين بي فت الرجالي والنسائي",
      descEn: "Khurais Branch Road, Between B-Fit Men & Women Gyms",
      lat: 24.71791,
      lng: 46.76792,
      phone: "0114516498",
      mapUrl: "https://maps.app.goo.gl/3ziims4Yvn3D9XH69",
      embedUrl: "https://maps.google.com/maps?q=24.71791,46.76792&hl=ar&z=15&output=embed"
    },
    {
      id: "suwaidi",
      nameAr: "فرع حي السويدي",
      nameEn: "Al-Suwaidi District Branch",
      descAr: "طريق المدينة – بعد محطة المترو على اليمين",
      descEn: "Al-Madinah Road – Right after the Metro Station",
      lat: 24.5850556,
      lng: 46.6190833,
      phone: "0114516498",
      mapUrl: "https://maps.app.goo.gl/VxpzZrGeMfUvckB88?g_st=iw",
      embedUrl: "https://maps.google.com/maps?q=24.5850556,46.6190833&hl=ar&z=15&output=embed"
    }
  ];

  // Live branch open/closed status (Riyadh time: closed 04:00–06:00 AM, open otherwise)
  function isBranchOpenNow() {
    let hour;
    try {
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Riyadh',
        hour: 'numeric',
        hour12: false
      }).format(new Date());
      hour = parseInt(formatted, 10) % 24;
    } catch (e) {
      hour = (new Date().getUTCHours() + 3) % 24;
    }
    return !(hour >= 4 && hour < 6);
  }

  function updateBranchOpenStatus() {
    const isOpen = isBranchOpenNow();
    const allDicts = getTranslationsDict();
    const dict = allDicts && allDicts[currentLang] ? allDicts[currentLang] : null;
    const isAr = currentLang === 'ar';
    const label = isOpen
      ? ((dict && dict.locations && dict.locations.openNow) || (isAr ? 'مفتوح الآن' : 'Open Now'))
      : ((dict && dict.locations && dict.locations.closedNow) || (isAr ? 'مغلق الآن' : 'Closed Now'));

    // Update homepage status indicator
    document.querySelectorAll('[data-branch-status-wrapper]').forEach((wrapper) => {
      wrapper.classList.toggle('text-primary', isOpen);
      wrapper.classList.toggle('text-red-600', !isOpen);
      const dot = wrapper.querySelector('[data-branch-status-dot]');
      if (dot) {
        dot.classList.toggle('bg-primary', isOpen);
        dot.classList.toggle('animate-pulse', isOpen);
        dot.classList.toggle('bg-red-500', !isOpen);
      }
      const textEl = wrapper.querySelector('[data-branch-status-text]');
      if (textEl) textEl.textContent = label;
    });

    // Update branch list status badges (branches.html)
    document.querySelectorAll('[data-branch-status-badge]').forEach((badge) => {
      badge.textContent = label;
      badge.classList.toggle('text-primary', isOpen);
      badge.classList.toggle('bg-primary-pale', isOpen);
      badge.classList.toggle('text-red-600', !isOpen);
      badge.classList.toggle('bg-red-50', !isOpen);
    });
  }

  let currentBranchIndex = 0;

  function updateBranchDisplay(index) {
    if (index < 0 || index >= branchesData.length) index = 0;
    currentBranchIndex = index;
    const branch = branchesData[index];
    const isAr = currentLang === 'ar';

    // Highlight active pill
    document.querySelectorAll('.branch-pill').forEach((pill, i) => {
      if (i === index) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });

    // Update details card elements (supports both index.html and branches.html)
    const nameEl = document.getElementById('active-branch-name') || document.getElementById('current-name');
    const descEl = document.getElementById('active-branch-desc') || document.getElementById('current-desc');
    const dirBtn = document.getElementById('active-branch-dir') || document.getElementById('current-directions');
    const callBtn = document.getElementById('active-branch-call') || document.getElementById('current-call');
    const mapIframe = document.getElementById('active-branch-map-iframe') || document.getElementById('branch-map-frame');

    if (nameEl) nameEl.textContent = isAr ? branch.nameAr : branch.nameEn;
    if (descEl) descEl.textContent = isAr ? branch.descAr : branch.descEn;
    if (dirBtn) dirBtn.setAttribute('href', branch.mapUrl);
    if (callBtn) callBtn.setAttribute('href', `tel:${branch.phone}`);
    if (mapIframe) {
      const googleEmbed = branch.embedUrl.replace('hl=ar', isAr ? 'hl=ar' : 'hl=en');
      if (mapIframe.src !== googleEmbed) {
        mapIframe.src = googleEmbed;
      }
    }
  }

  // Bind branch pill clicks
  document.querySelectorAll('.branch-pill').forEach((pill, idx) => {
    pill.addEventListener('click', () => {
      updateBranchDisplay(idx);
    });
  });

  // Initial trigger
  updateBranchDisplay(0);
  updateBranchOpenStatus();
  setInterval(updateBranchOpenStatus, 60000);


  /* ============================================================
     7. ANIMATIONS (Motion.dev + Fallback)
     ============================================================ */
  function animateCounter(el, target, duration = 1500) {
    const suffix = el.getAttribute('data-suffix') || '';
    const prefix = el.getAttribute('data-prefix') || '';
    const formatComma = el.hasAttribute('data-format-comma') || target >= 10000;
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(ease * target);
      const formatted = formatComma ? current.toLocaleString('en-US') : current;
      el.textContent = `${prefix}${formatted}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        const finalFormatted = formatComma ? target.toLocaleString('en-US') : target;
        el.textContent = `${prefix}${finalFormatted}${suffix}`;
      }
    }
    requestAnimationFrame(update);
  }

  const motionLib = (typeof window.Motion !== 'undefined') ? window.Motion : (typeof window.motion !== 'undefined' ? window.motion : null);

  if (!prefersReducedMotion && motionLib && motionLib.animate && motionLib.inView) {
    const { animate, inView } = motionLib;

    // Hero entrance
    const heroEls = document.querySelectorAll('[data-hero-animate]');
    heroEls.forEach((el, i) => {
      animate(el,
        { opacity: [0, 1], y: [24, 0] },
        { duration: 0.55, delay: 0.1 + i * 0.08, easing: [0.25, 0.46, 0.45, 0.94] }
      );
    });

    // Generic reveals
    document.querySelectorAll('[data-animate]').forEach((el) => {
      const delay = parseFloat(el.dataset.delay || 0);
      inView(el, () => {
        animate(el,
          { opacity: [0, 1], y: [22, 0] },
          { duration: 0.5, delay, easing: [0.25, 0.46, 0.45, 0.94] }
        );
        return false;
      }, { margin: '-40px' });
    });

    // Stagger parents
    document.querySelectorAll('[data-stagger-parent]').forEach((parent) => {
      const children = parent.querySelectorAll('[data-stagger-child]');
      const staggerDelay = parseFloat(parent.dataset.staggerDelay || 0.06);
      inView(parent, () => {
        children.forEach((child, i) => {
          animate(child,
            { opacity: [0, 1], y: [22, 0] },
            { duration: 0.45, delay: i * staggerDelay, easing: [0.25, 0.46, 0.45, 0.94] }
          );
        });
        return false;
      }, { margin: '-30px' });
    });

    // Scale-in
    document.querySelectorAll('[data-scale-in]').forEach((el, i) => {
      inView(el, () => {
        animate(el,
          { opacity: [0, 1], scale: [0.94, 1] },
          { duration: 0.45, delay: i * 0.1, easing: [0.34, 1.56, 0.64, 1] }
        );
        return false;
      }, { margin: '-30px' });
    });

    // Number counters
    document.querySelectorAll('[data-counter]').forEach((el) => {
      const target = parseFloat(el.getAttribute('data-counter'));
      if (isNaN(target)) return;
      inView(el, () => {
        animateCounter(el, target, 1400);
        return false;
      }, { margin: '-30px' });
    });

  } else if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.style.opacity = '1';
          el.style.transform = 'translateY(0) scale(1)';

          if (el.hasAttribute('data-counter')) {
            const target = parseFloat(el.getAttribute('data-counter'));
            if (!isNaN(target)) animateCounter(el, target, 1400);
          }
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('[data-animate], [data-hero-animate], [data-stagger-child], [data-scale-in], [data-counter]').forEach((el, idx) => {
      el.style.transition = 'opacity 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      if (el.hasAttribute('data-hero-animate')) {
        setTimeout(() => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, 80 + idx * 80);
      } else {
        observer.observe(el);
      }
    });
  } else {
    document.querySelectorAll('[data-animate], [data-hero-animate], [data-stagger-child], [data-scale-in]').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }

  // ------------------------------------------------------------
  // Subscription Duration Tabs
  // ------------------------------------------------------------
  const subTabButtons = document.querySelectorAll('.sub-tab-btn');
  const subTabPanels = document.querySelectorAll('.sub-tab-panel');

  if (subTabButtons.length > 0 && subTabPanels.length > 0) {
    subTabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetDays = btn.getAttribute('data-target-tab');

        // Update button states
        subTabButtons.forEach((b) => {
          const isActive = b === btn;
          b.setAttribute('aria-selected', isActive ? 'true' : 'false');
          if (isActive) {
            b.classList.remove('text-gray-600', 'hover:text-gray-900');
            b.classList.add('bg-primary', 'text-white', 'shadow-md');
          } else {
            b.classList.remove('bg-primary', 'text-white', 'shadow-md');
            b.classList.add('text-gray-600', 'hover:text-gray-900');
          }
        });

        // Show matching panel
        subTabPanels.forEach((panel) => {
          if (panel.id === `sub-panel-${targetDays}`) {
            panel.classList.remove('hidden');
            // Ensure animated children are visible
            panel.querySelectorAll('[data-scale-in], [data-animate]').forEach((child) => {
              child.style.opacity = '1';
              child.style.transform = 'none';
            });
          } else {
            panel.classList.add('hidden');
          }
        });
      });
    });
  }


  // ------------------------------------------------------------
  // Creative Page Transition Loader
  // ------------------------------------------------------------
  const pageLoader = document.getElementById('page-loader');
  if (pageLoader) {
    const hideLoader = () => {
      pageLoader.classList.add('loader-hidden');
    };

    // Hide loader when DOM is ready or after brief transition
    if (document.readyState === 'complete') {
      setTimeout(hideLoader, 200);
    } else {
      window.addEventListener('load', () => setTimeout(hideLoader, 200));
      // Fallback safeguard in case window.load hangs
      setTimeout(hideLoader, 1500);
    }

    // Intercept clicks on links leading to other internal pages
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;

      const href = link.getAttribute('href');
      const target = link.getAttribute('target');

      // Skip anchors, empty links, external targets, and javascript
      if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('tel:') || href.startsWith('mailto:') || href.startsWith('https://wa.me')) {
        return;
      }
      if (target === '_blank') return;

      // Check if it's an internal HTML link or same-origin link
      const isInternal = href.endsWith('.html') || (!href.includes('://') && !href.startsWith('//'));
      if (isInternal) {
        // Prevent instant jump, show loader, then navigate
        e.preventDefault();
        pageLoader.classList.remove('loader-hidden');
        setTimeout(() => {
          window.location.href = href;
        }, 220);
      }
    });

    // Handle browser back/forward cache (pageshow)
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        hideLoader();
      }
    });
  }

})();
