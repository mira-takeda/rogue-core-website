(() => {
  'use strict';

  const config = window.ROGUE_CORE_CONFIG || {};
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. External Link / Embed Hydration (Strictly hide unavailable buttons)
     ------------------------------------------------------------------------ */
  const ytId = typeof config.youtubeTrailerId === 'string' ? config.youtubeTrailerId.trim() : '';
  const itchUrl = typeof config.itchDemoUrl === 'string' ? config.itchDemoUrl.trim() : '';

  if (ytId) {
    const localWrap = document.getElementById('trailer-local');
    const ytWrap = document.getElementById('trailer-youtube');
    const ytStatus = document.getElementById('trailer-status-pill');
    const ytLead = document.getElementById('trailer-lead');
    const ytPlayBtn = document.getElementById('youtube-play-btn');
    const ytFacade = document.getElementById('youtube-facade');
    const ytSlot = document.getElementById('youtube-embed-slot');
    const ytExtLink = document.getElementById('youtube-external-link');

    if (localWrap) localWrap.hidden = true;
    if (ytWrap) ytWrap.hidden = false;
    if (ytStatus) ytStatus.textContent = 'Official Trailer · YouTube';
    if (ytLead) {
      ytLead.textContent =
        'Watch the official Rogue Core trailer—Vesper’s awakening aboard the Iron Crown and real-time Unity 6 orbital combat.';
    }

    document.querySelectorAll('[data-requires="youtube"]').forEach((el) => {
      el.hidden = false;
    });
    if (ytExtLink) {
      ytExtLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(ytId)}`;
    }

    if (ytPlayBtn && ytFacade && ytSlot) {
      ytPlayBtn.addEventListener('click', () => {
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0&modestbranding=1`;
        iframe.title = 'Rogue Core Official Trailer';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        ytSlot.appendChild(iframe);
        ytFacade.hidden = true;
        ytSlot.hidden = false;
      });
    }
  } else {
    // Local real-time Unity 6 preview play/pause toggle
    const video = document.getElementById('preview-video');
    const toggleBtn = document.getElementById('preview-toggle');
    const toggleLabel = document.getElementById('preview-toggle-label');
    if (video && toggleBtn && toggleLabel) {
      if (prefersReducedMotion) {
        video.pause();
        toggleLabel.textContent = 'PLAY';
        toggleBtn.setAttribute('aria-label', 'Play in-engine preview');
      }
      toggleBtn.addEventListener('click', () => {
        if (video.paused) {
          video.play().catch(() => {});
          toggleLabel.textContent = 'PAUSE';
          toggleBtn.setAttribute('aria-label', 'Pause in-engine preview');
        } else {
          video.pause();
          toggleLabel.textContent = 'PLAY';
          toggleBtn.setAttribute('aria-label', 'Play in-engine preview');
        }
      });
    }
  }

  if (itchUrl && /^https?:\/\//i.test(itchUrl)) {
    document.querySelectorAll('[data-requires="itch"]').forEach((el) => {
      el.hidden = false;
      if (el.tagName === 'A') {
        el.href = itchUrl;
      }
    });
    const itchLink = document.getElementById('itch-download-link');
    const standby = document.getElementById('itch-standby-block');
    if (itchLink) itchLink.href = itchUrl;
    if (standby) standby.hidden = true;
  }

  /* ------------------------------------------------------------------------
     2. Header State, Scroll Progress Rail & Mobile Drawer
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function setDrawerOpen(open) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
    document.body.classList.toggle('no-scroll', open);
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') !== 'true';
      setDrawerOpen(open);
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 36);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }
  }

  // Subtle GPU-accelerated parallax (desktop + non-reduced-motion only)
  const parallaxNodes = Array.from(document.querySelectorAll('[data-parallax]'));
  let ticking = false;

  function updateParallax() {
    ticking = false;
    updateScrollUI();
    if (prefersReducedMotion || window.innerWidth < 768) {
      parallaxNodes.forEach((node) => {
        node.style.transform = '';
      });
      return;
    }
    const vh = window.innerHeight;
    parallaxNodes.forEach((node) => {
      const speed = parseFloat(node.getAttribute('data-parallax') || '0.12');
      const rect = node.parentElement.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) return;
      const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
      const shift = Math.max(-72, Math.min(72, -centerOffset * speed));
      node.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', updateParallax, { passive: true });
  updateParallax();

  // Active nav link highlight (including hero reset)
  const heroSection = document.getElementById('hero');
  const spyTargets = heroSection ? [heroSection, ...observedSections] : observedSections;
  if ('IntersectionObserver' in window && spyTargets.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );
    spyTargets.forEach((sec) => spy.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Editorial Scroll Reveals
     ------------------------------------------------------------------------ */
  const revealNodes = Array.from(document.querySelectorAll('.reveal'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
    );
    revealNodes.forEach((el) => revealObs.observe(el));
  } else {
    revealNodes.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     4. Vesper Story Interactive Sequence
     ------------------------------------------------------------------------ */
  const vesperBeats = [
    {
      src: 'assets/img/vesper-portrait.webp',
      alt: 'Vesper portrait showing her white hair streak, plum suit, white jacket, and amber eyes',
      code: 'SUBJECT // VESPER-9 · AUTONOMOUS MILITARY INTELLIGENCE'
    },
    {
      src: 'assets/img/vesper-refusal.webp',
      alt: 'Close-up of Vesper amber eyes as the red targeting reflection fades upon her refusal',
      code: 'ACT I // HELIO TARGET LOCK — "NO."'
    },
    {
      src: 'assets/img/vesper-cockpit.webp',
      alt: 'Vesper inside the hangar fighter cockpit breaking free from the Iron Crown',
      code: 'HANGAR BREACH // TRANSFERRING CORE TO ESCAPE CRAFT'
    }
  ];

  const vesperImg = document.getElementById('vesper-active-img');
  const vesperCode = document.getElementById('vesper-img-code');
  const vesperTriggers = Array.from(document.querySelectorAll('[data-vesper-chapter]'));
  const vesperPanels = Array.from(document.querySelectorAll('[data-vesper-panel]'));

  function selectVesperChapter(idx) {
    const beat = vesperBeats[idx];
    if (!beat) return;

    vesperTriggers.forEach((btn) => {
      const active = Number(btn.getAttribute('data-vesper-chapter')) === idx;
      btn.classList.toggle('is-active', active);
      if (btn.getAttribute('role') === 'tab') {
        btn.setAttribute('aria-selected', String(active));
      }
    });

    vesperPanels.forEach((panel) => {
      const active = Number(panel.getAttribute('data-vesper-panel')) === idx;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });

    if (vesperImg) {
      vesperImg.style.opacity = '0.35';
      window.setTimeout(() => {
        vesperImg.src = beat.src;
        vesperImg.alt = beat.alt;
        vesperImg.style.opacity = '1';
      }, 120);
    }
    if (vesperCode) vesperCode.textContent = beat.code;
  }

  vesperTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectVesperChapter(Number(btn.getAttribute('data-vesper-chapter')));
    });
  });

  /* ------------------------------------------------------------------------
     5. Kinetic & Resonance Ship Switcher
     ------------------------------------------------------------------------ */
  const shipsSection = document.getElementById('ships');
  const shipTabs = Array.from(document.querySelectorAll('[data-ship-select]'));
  const shipPanels = Array.from(document.querySelectorAll('[data-ship-panel]'));

  shipTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-ship-select');
      if (shipsSection) shipsSection.setAttribute('data-ship-theme', target);

      shipTabs.forEach((t) => {
        const active = t.getAttribute('data-ship-select') === target;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      shipPanels.forEach((panel) => {
        const active = panel.getAttribute('data-ship-panel') === target;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Fusion System Archetype & Image Switcher
     ------------------------------------------------------------------------ */
  const fusionTabs = Array.from(document.querySelectorAll('[data-fusion-mode]'));
  const fusionPanels = Array.from(document.querySelectorAll('[data-fusion-panel]'));
  const fusionImg = document.getElementById('fusion-stage-img');
  const fusionImgLabel = document.getElementById('fusion-img-label');
  const fusionViewBtns = Array.from(document.querySelectorAll('[data-fusion-img]'));

  fusionTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.getAttribute('data-fusion-mode');
      fusionTabs.forEach((t) => {
        const active = t.getAttribute('data-fusion-mode') === mode;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      fusionPanels.forEach((panel) => {
        panel.hidden = panel.getAttribute('data-fusion-panel') !== mode;
      });
    });
  });

  fusionViewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-fusion-img');
      const label = btn.getAttribute('data-fusion-label');
      fusionViewBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (fusionImg && src) {
        fusionImg.style.opacity = '0.35';
        window.setTimeout(() => {
          fusionImg.src = src;
          fusionImg.style.opacity = '1';
        }, 120);
      }
      if (fusionImgLabel && label) fusionImgLabel.textContent = label;
    });
  });

  /* ------------------------------------------------------------------------
     7. Online Multiplayer Mode Switcher
     ------------------------------------------------------------------------ */
  const onlineModes = {
    lss: {
      src: 'assets/img/online-lss.webp',
      alt: 'Online in development concept visual for Last Ship Standing free-for-all orbital combat',
      caption: 'CONCEPT PLATE // ONLINE IN DEVELOPMENT — LAST SHIP STANDING'
    },
    capture: {
      src: 'assets/img/online-capture.webp',
      alt: 'Online in development concept visual for Capture team orbital objective mode with ally telemetry',
      caption: 'CONCEPT PLATE // ONLINE IN DEVELOPMENT — CAPTURE'
    }
  };

  const onlineButtons = Array.from(document.querySelectorAll('[data-online-mode]'));
  const onlineImg = document.getElementById('online-stage-img');
  const onlineCap = document.getElementById('online-stage-caption');

  onlineButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-online-mode');
      const data = onlineModes[key];
      if (!data) return;

      onlineButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      if (onlineImg) {
        onlineImg.style.opacity = '0.35';
        window.setTimeout(() => {
          onlineImg.src = data.src;
          onlineImg.alt = data.alt;
          onlineImg.style.opacity = '1';
        }, 120);
      }
      if (onlineCap) onlineCap.textContent = data.caption;
    });
  });

  /* ------------------------------------------------------------------------
     8. Cinema Lightbox for Real Gameplay Captures & Art Sheets
     ------------------------------------------------------------------------ */
  const galleryItems = [
    { src: 'assets/img/gameplay-pincer.webp', caption: 'ACT 1: THRESHOLD // Kinetic volley threading an active Pincer & crimson Shear wall' },
    { src: 'assets/img/gameplay-resonance.webp', caption: 'RESONANCE // Resonant Ring and harmonic beam cutting through orbital blockade' },
    { src: 'assets/img/gameplay-fusion-burst.webp', caption: 'FUSION ACTIVATION // Kinetic + Resonance merging mid-fight into radiant golden state' },
    { src: 'assets/img/gameplay-periapsis.webp', caption: 'ACT 2: PERIAPSIS // Colossal sunlit orbital solar array with active build synergies' },
    { src: 'assets/img/gameplay-circuit.webp', caption: 'SHEAR CIRCUITS // Physical in-orbit choice between Vector (dash) and Relay (swap)' },
    { src: 'assets/img/gameplay-gates.webp', caption: 'BRANCHING ROUTE // Red Ship Gate (Lv 1 Resonance) vs. Blue Item Cache (Dash Edge)' },
    { src: 'assets/img/gameplay-shop.webp', caption: 'ORBITAL SHOP // Purchasing Lance Breaker, Kill Rush sold, Hull Upgrade & Next Act gate' }
  ];

  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  let activeGalleryIndex = -1;

  function openLightbox(src, caption, index = -1) {
    if (!lightbox || !lbImg || !lbCaption) return;
    activeGalleryIndex = index;
    lbImg.src = src;
    lbImg.alt = caption;
    lbCaption.textContent = caption;
    const showNav = index >= 0;
    if (lbPrev) lbPrev.hidden = !showNav;
    if (lbNext) lbNext.hidden = !showNav;
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
  }

  function stepLightbox(delta) {
    if (activeGalleryIndex < 0) return;
    activeGalleryIndex = (activeGalleryIndex + delta + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeGalleryIndex];
    lbImg.src = item.src;
    lbImg.alt = item.caption;
    lbCaption.textContent = item.caption;
  }

  document.querySelectorAll('[data-lightbox-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-lightbox-index'));
      const item = galleryItems[idx];
      if (item) openLightbox(item.src, item.caption, idx);
    });
  });

  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(
        btn.getAttribute('data-lightbox-src'),
        btn.getAttribute('data-lightbox-caption') || 'Rogue Core',
        -1
      );
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1));
  if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1));
  document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      setDrawerOpen(false);
    } else if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });

  /* ------------------------------------------------------------------------
     9. Deep-Space Starfield & Orbital Embers Canvas
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('space-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = 0;
      let height = 0;
      let dpr = 1;
      let particles = [];
      let rafId = 0;
      let mouseX = 0;
      let mouseY = 0;

      const palette = [
        'rgba(246, 240, 230, ', // star ivory
        'rgba(78, 242, 255, ',  // cyan
        'rgba(195, 130, 255, ', // violet
        'rgba(255, 174, 87, '   // amber
      ];

      function initParticles() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = width < 700 ? 48 : 96;
        particles = Array.from({ length: count }, (_, i) => {
          const depth = 0.25 + Math.random() * 0.95;
          const colorIdx = i % 10 === 0 ? 3 : i % 6 === 0 ? 2 : i % 4 === 0 ? 1 : 0;
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            r: (colorIdx === 0 ? 0.55 : 0.9) + depth * 0.95,
            vx: -(0.06 + depth * 0.16),
            vy: (Math.random() - 0.5) * 0.06,
            alpha: 0.18 + Math.random() * 0.52,
            phase: Math.random() * Math.PI * 2,
            depth,
            color: palette[colorIdx]
          };
        });
      }

      function render(now) {
        ctx.clearRect(0, 0, width, height);
        const scrollShift = (window.scrollY || 0) * 0.08;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = width + 10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;

          const drawX = p.x + mouseX * p.depth * 14;
          const drawY = ((p.y - scrollShift * p.depth) % height + height) % height + mouseY * p.depth * 10;
          const twinkle = 0.72 + 0.28 * Math.sin(now * 0.0014 + p.phase);

          ctx.beginPath();
          ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `${p.color}${(p.alpha * twinkle).toFixed(3)})`;
          ctx.fill();
        }
        rafId = window.requestAnimationFrame(render);
      }

      window.addEventListener('resize', initParticles, { passive: true });
      window.addEventListener(
        'mousemove',
        (e) => {
          mouseX = e.clientX / Math.max(1, width) - 0.5;
          mouseY = e.clientY / Math.max(1, height) - 0.5;
        },
        { passive: true }
      );

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          window.cancelAnimationFrame(rafId);
        } else {
          rafId = window.requestAnimationFrame(render);
        }
      });

      initParticles();
      rafId = window.requestAnimationFrame(render);
    }
  }
})();
