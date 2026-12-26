import './styles/main.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import { PROFILE, HOME_SECTIONS, PROJECTS } from './data/portfolio.js';
import { WebGLScene } from './gl/WebGLScene.js';
import {
  renderHomePage,
  renderProjectsPage,
  renderSkillsPage,
  renderAboutPage,
} from './ui/pages.js';
import { DockController } from './ui/dock.js';

class PortfolioApp {
  constructor() {
    this.html = document.documentElement;
    this.mainEl = document.getElementById('app-main');
    this.preloaderEl = document.getElementById('preloader');
    this.preloaderTop = document.getElementById('preloader-top');
    this.preloaderBottom = document.getElementById('preloader-bottom');
    this.preloaderCutline = document.getElementById('preloader-cutline');
    this.preloaderStage = document.getElementById('preloader-stage');
    this.preloaderName = document.getElementById('preloader-name');
    this.headerAboutBtn = document.getElementById('header-about-trigger');
    this.scrollbarEl = document.getElementById('custom-scrollbar');
    this.scrollbarThumb = document.getElementById('custom-scrollbar-thumb');

    this.lightboxEl = document.getElementById('lightbox');
    this.lightboxBackdrop = document.getElementById('lightbox-backdrop');
    this.lightboxImg = document.getElementById('lightbox-img');
    this.lightboxVideo = document.getElementById('lightbox-video');
    this.lightboxCaption = document.getElementById('lightbox-caption');

    this.cursorEl = document.getElementById('custom-cursor');
    this.cursorLabelEl = document.getElementById('custom-cursor-label');

    this.currentPage = 'home';
    this.activeHomeIndex = 1; // Center on PROJECTS (02 / 03)
    this.homeMode = 'arc';
    this.projectsLayout = 'vertical';
    this.lightboxOpen = false;
    this.lightboxIndex = 0;

    this.cursorPos = { x: -200, y: -200, tx: -200, ty: -200 };
    this.cursorSource = null; // 'gl' | 'dom' | null
    this.isDraggingHome = false;
    this.dragStartX = 0;
    this.wheelSnapTimer = null;
    this.clockInterval = null;
    this.lenis = null;

    this.initWebGL();
    this.initDock();
    this.initCursorLoop();
    this.bindGlobalEvents();
    this.renderPage('home', { skipTransition: true });
    this.runPreloader();
  }

  initWebGL() {
    const canvas = document.getElementById('webgl-canvas');
    this.gl = new WebGLScene(canvas, {
      onSlideChange: (idx) => this.handleSlideChange(idx),
      onPanelHover: (idx, isCentered) => {
        if (this.currentPage !== 'home' || this.lightboxOpen) return;
        if (idx !== -1) {
          this.showCursor(isCentered ? 'VIEW' : 'SELECT', 'gl');
          document.body.style.cursor = 'pointer';
        } else {
          this.hideCursor('gl');
          document.body.style.cursor = '';
        }
      },
      onOpenSection: (sectionId) => {
        this.navigate(sectionId);
      },
    });
  }

  initDock() {
    this.dock = new DockController(
      document.getElementById('float-nav'),
      document.getElementById('contact-popover'),
      {
        onStepSlide: (delta) => this.gl.stepSlide(delta),
        onEnterActive: () => {
          const sec = HOME_SECTIONS[this.activeHomeIndex];
          if (sec) this.navigate(sec.id);
        },
        onToggleHomeMode: () => {
          this.homeMode = this.homeMode === 'arc' ? 'horizontal' : 'arc';
          this.html.dataset.glMode = this.homeMode;
          this.gl.setHomeMode(this.homeMode);
          this.dock.update({ homeMode: this.homeMode });
        },
        onGoHome: () => this.navigate('home'),
        onToggleProjectsLayout: () => {
          this.projectsLayout = this.projectsLayout === 'vertical' ? 'horizontal' : 'vertical';
          this.html.dataset.glDetailsLayout = this.projectsLayout;
          const projSec = this.mainEl.querySelector('.page-projects');
          if (projSec) projSec.dataset.layout = this.projectsLayout;
          this.dock.update({ projectsLayout: this.projectsLayout });

          if (this.projectsLayout === 'horizontal') {
            this.gl.clearGalleryPlanes();
          } else {
            this.syncProjectsWebGL();
          }
          this.lenis?.resize();
        },
        onLightboxStep: (delta) => this.stepLightbox(delta),
        onLightboxClose: () => this.closeLightbox(),
        onCopyEmail: (email, onDone) => this.copyText(email, onDone),
      }
    );
  }

  runPreloader() {
    const assetUrls = [
      ...HOME_SECTIONS.map((s) => s.image),
      ...PROJECTS.map((p) => p.image),
      PROFILE.portrait,
      PROFILE.footerImage,
    ];

    const preloadPromise = this.gl.preloadAssets(assetUrls, () => {});
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lines = this.preloaderName
      ? [...this.preloaderName.querySelectorAll('.g-loading__line')]
      : [];

    if (!this.preloaderName || lines.length === 0 || prefersReduced) {
      Promise.all([preloadPromise, new Promise((res) => setTimeout(res, 400))]).then(() => {
        this.html.classList.remove('--is-loading');
        this.gl.playIntro();
      });
      return;
    }

    const words = lines.map((el) => el.textContent.trim());
    const scrambleGlyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+';
    lines.forEach((el) => {
      el.textContent = '';
      el.style.opacity = '1';
    });
    gsap.set(this.preloaderCutline, { scaleX: 0, opacity: 1 });

    const scrambleLine = (el, target, durationMs = 560) =>
      new Promise((resolveLine) => {
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - start) / durationMs);
          const lockedCount = Math.floor(progress * target.length);
          let output = '';
          for (let i = 0; i < target.length; i++) {
            if (i < lockedCount) {
              output += target[i];
            } else {
              const randIdx = Math.floor(Math.random() * scrambleGlyphs.length);
              output += scrambleGlyphs[randIdx];
            }
          }
          el.textContent = output;
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = target;
            resolveLine();
          }
        };
        requestAnimationFrame(tick);
      });

    const scrambleAllLines = async () => {
      await new Promise((r) => setTimeout(r, 120));
      for (let i = 0; i < lines.length; i++) {
        await scrambleLine(lines[i], words[i], 460 + i * 60);
      }
    };

    const finishPromise = scrambleAllLines().then(
      () =>
        new Promise((resolve) => {
          const tl = gsap.timeline({ onComplete: resolve });

          // Subtle settle then bold 4px horizontal cutline + split reveal
          tl.to(this.preloaderName, {
            scale: 1.035,
            duration: 0.2,
            ease: 'power2.out',
            delay: 0.14,
          })
            .to(
              this.preloaderCutline,
              {
                scaleX: 1,
                duration: 0.42,
                ease: 'power3.inOut',
              },
              '-=0.06'
            )
            .addLabel('split', '+=0.08')
            .call(
              () => {
                if (this.preloaderEl) this.preloaderEl.style.background = 'transparent';
              },
              null,
              'split'
            )
            .to(
              this.preloaderStage,
              {
                opacity: 0,
                scale: 1.06,
                duration: 0.34,
                ease: 'power2.in',
              },
              'split'
            )
            .to(
              this.preloaderCutline,
              {
                opacity: 0,
                duration: 0.24,
                ease: 'power2.out',
              },
              'split+=0.06'
            )
            .to(
              this.preloaderTop,
              {
                yPercent: -101,
                duration: 0.85,
                ease: 'power4.inOut',
              },
              'split+=0.08'
            )
            .to(
              this.preloaderBottom,
              {
                yPercent: 101,
                duration: 0.85,
                ease: 'power4.inOut',
              },
              'split+=0.08'
            )
            .call(
              () => {
                this.gl.playIntro();
              },
              null,
              'split+=0.18'
            );
        })
    );

    Promise.all([preloadPromise, finishPromise]).then(() => {
      this.html.classList.remove('--is-loading');
    });
  }

  handleSlideChange(idx) {
    this.activeHomeIndex = idx;
    const sec = HOME_SECTIONS[idx];
    if (!sec) return;

    this.dock.update({ activeIndex: idx });

    const wm = document.getElementById('home-watermark');
    const idxEl = document.getElementById('home-index');
    const subEl = document.getElementById('home-subtitle');
    if (wm && wm.textContent !== sec.watermark) {
      gsap.to(wm, {
        opacity: 0,
        y: -10,
        duration: 0.18,
        onComplete: () => {
          wm.textContent = sec.watermark;
          gsap.fromTo(wm, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out' });
        },
      });
    }
    if (idxEl) idxEl.textContent = sec.indexLabel;
    if (subEl) subEl.textContent = sec.subtitle;
  }

  navigate(targetPage) {
    if (targetPage === this.currentPage) return;

    // Signature 3D polygonal glass shard scatter transition
    this.gl.triggerShardBurst(targetPage === 'home' ? 'exit' : 'enter');
    this.dock.toggleContact(false);
    this.hideCursor('gl');
    this.hideCursor('dom');
    document.body.style.cursor = '';

    // Fade out current DOM content smoothly before swapping
    gsap.to(this.mainEl, {
      opacity: 0,
      y: targetPage === 'home' ? 12 : -12,
      duration: 0.24,
      ease: 'power2.in',
      onComplete: () => {
        this.renderPage(targetPage);
        gsap.fromTo(
          this.mainEl,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' }
        );
      },
    });
  }

  renderPage(page, { skipTransition = false } = {}) {
    this.currentPage = page;
    this.html.dataset.page = page;
    this.html.classList.remove('--header-hidden');

    // Teardown previous Lenis & WebGL gallery planes
    this.destroyLenis();
    this.gl.clearGalleryPlanes();
    this.gl.setPage(page);

    if (page === 'home') {
      this.mainEl.innerHTML = renderHomePage(this.activeHomeIndex);
      this.scrollbarEl.classList.remove('--visible');
    } else if (page === 'projects') {
      this.mainEl.innerHTML = renderProjectsPage(this.projectsLayout);
      window.scrollTo(0, 0);
      this.initLenis();
      if (this.projectsLayout === 'vertical') {
        requestAnimationFrame(() => this.syncProjectsWebGL());
      }
    } else if (page === 'skills') {
      this.mainEl.innerHTML = renderSkillsPage();
      window.scrollTo(0, 0);
      this.initLenis();
    } else if (page === 'about') {
      this.mainEl.innerHTML = renderAboutPage();
      window.scrollTo(0, 0);
      this.initLenis();
    }

    this.dock.update({
      page,
      activeIndex: this.activeHomeIndex,
      homeMode: this.homeMode,
      projectsLayout: this.projectsLayout,
    });

    this.bindPageInteractions();
    this.startJakartaClock();

    if (!skipTransition && page !== 'home') {
      const heroTitle = this.mainEl.querySelector('.detail-hero__title, .about-hero__name');
      if (heroTitle) {
        gsap.fromTo(
          heroTitle,
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72, delay: 0.08, ease: 'power3.out' }
        );
      }
    }
  }

  syncProjectsWebGL() {
    const mediaEls = [...this.mainEl.querySelectorAll('.project-card__media.gl-media')];
    this.gl.syncGalleryElements(mediaEls);
  }

  initLenis() {
    this.lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
      syncTouch: true,
      autoResize: true,
    });

    this.lenis.on('scroll', ({ scroll, limit, velocity, direction }) => {
      this.gl.setScrollVelocity(velocity);

      // Auto-hide header on downward scroll (aikawakenichi-style)
      if (scroll > 110 && direction === 1) {
        this.html.classList.add('--header-hidden');
      } else if (direction === -1 || scroll <= 80) {
        this.html.classList.remove('--header-hidden');
      }

      // Minimal right-edge custom scrollbar
      if (limit > 40) {
        this.scrollbarEl.classList.add('--visible');
        const trackH = this.scrollbarEl.clientHeight;
        const thumbH = Math.max(44, (window.innerHeight / (limit + window.innerHeight)) * trackH);
        const progress = scroll / limit;
        this.scrollbarThumb.style.height = `${thumbH}px`;
        this.scrollbarThumb.style.transform = `translateY(${progress * (trackH - thumbH)}px)`;
      } else {
        this.scrollbarEl.classList.remove('--visible');
      }
    });

    // Drive Lenis from GSAP ticker for frame-perfect inertial smoothness
    this._lenisTicker = (time) => {
      this.lenis?.raf(time * 1000);
    };
    gsap.ticker.add(this._lenisTicker);
    gsap.ticker.lagSmoothing(0);
  }

  destroyLenis() {
    if (this._lenisTicker) {
      gsap.ticker.remove(this._lenisTicker);
      this._lenisTicker = null;
    }
    if (this._lenisRaf) cancelAnimationFrame(this._lenisRaf);
    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
    this.gl.setScrollVelocity(0);
  }

  bindPageInteractions() {
    // Section bridge navigation buttons
    this.mainEl.querySelectorAll('[data-nav-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.navTarget;
        if (target) this.navigate(target);
      });
    });

    // Project visual lightbox triggers
    this.mainEl.querySelectorAll('[data-lightbox-index]').forEach((el) => {
      const open = () => this.openLightbox(Number(el.dataset.lightboxIndex));
      el.addEventListener('click', open);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    // Inline email copy icon button on About page
    this.mainEl.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const email = btn.dataset.copyEmail;
        this.copyText(email, () => {
          btn.classList.add('--copied');
          clearTimeout(btn._copyTimer);
          btn._copyTimer = setTimeout(() => {
            btn.classList.remove('--copied');
          }, 2000);
        });
      });
    });

    // Contextual cursor labels on DOM elements
    this.mainEl.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', () => {
        this.showCursor(el.dataset.cursor, 'dom');
      });
      el.addEventListener('pointerleave', () => {
        this.hideCursor('dom');
      });
    });
  }

  openLightbox(index) {
    const project = PROJECTS[index];
    if (!project) return;
    this.lightboxOpen = true;
    this.lightboxIndex = index;

    if (project.video && this.lightboxVideo) {
      this.lightboxImg.style.display = 'none';
      this.lightboxVideo.style.display = 'block';
      if (this.lightboxVideo.getAttribute('src') !== project.video) {
        this.lightboxVideo.src = project.video;
      }
      this.lightboxVideo.poster = project.image;
      this.lightboxVideo.currentTime = 0;
      this.lightboxVideo.play().catch(() => {});
    } else {
      if (this.lightboxVideo) {
        this.lightboxVideo.pause();
        this.lightboxVideo.style.display = 'none';
      }
      this.lightboxImg.style.display = 'block';
      this.lightboxImg.src = project.image;
      this.lightboxImg.alt = project.title;
    }

    this.lightboxCaption.textContent = `${project.number} — ${project.title} (${project.category})`;

    this.html.classList.add('--lightbox-open');
    this.lightboxEl.classList.add('--is-open');
    this.lightboxEl.setAttribute('aria-hidden', 'false');
    this.lenis?.stop();
    this.dock.update({ lightboxOpen: true, lightboxIndex: index, contactOpen: false });
  }

  stepLightbox(delta) {
    const next = (this.lightboxIndex + delta + PROJECTS.length) % PROJECTS.length;
    this.openLightbox(next);
  }

  closeLightbox() {
    if (!this.lightboxOpen) return;
    this.lightboxOpen = false;
    if (this.lightboxVideo) {
      this.lightboxVideo.pause();
    }
    this.html.classList.remove('--lightbox-open');
    this.lightboxEl.classList.remove('--is-open');
    this.lightboxEl.setAttribute('aria-hidden', 'true');
    this.hideCursor('dom');
    this.lenis?.start();
    this.dock.update({ lightboxOpen: false });
  }

  startJakartaClock() {
    clearInterval(this.clockInterval);
    const updateClock = () => {
      const clockEl = document.getElementById('jakarta-live-clock');
      if (!clockEl) return;
      try {
        const formatter = new Intl.DateTimeFormat('en-GB', {
          timeZone: PROFILE.timezone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        });
        clockEl.textContent = formatter.format(new Date());
      } catch {
        clockEl.textContent = '16:00';
      }
    };
    updateClock();
    this.clockInterval = setInterval(updateClock, 15000);
  }

  copyText(text, onDone) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => onDone?.()).catch(() => onDone?.());
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      onDone?.();
    }
  }

  showCursor(label, source) {
    this.cursorSource = source;
    this.cursorLabelEl.textContent = label;
    this.cursorEl.classList.add('--is-active');
  }

  hideCursor(source) {
    if (this.cursorSource && source && this.cursorSource !== source) return;
    this.cursorSource = null;
    this.cursorEl.classList.remove('--is-active');
  }

  initCursorLoop() {
    window.addEventListener(
      'pointermove',
      (e) => {
        this.cursorPos.tx = e.clientX;
        this.cursorPos.ty = e.clientY;
      },
      { passive: true }
    );

    const loop = () => {
      requestAnimationFrame(loop);
      this.cursorPos.x += (this.cursorPos.tx - this.cursorPos.x) * 0.22;
      this.cursorPos.y += (this.cursorPos.ty - this.cursorPos.y) * 0.22;
      this.cursorEl.style.transform = `translate3d(calc(${this.cursorPos.x}px - 50%), calc(${this.cursorPos.y}px - 100% - 16px), 0)`;
    };
    loop();
  }

  bindGlobalEvents() {
    // Persistent header name -> About (if present)
    this.headerAboutBtn?.addEventListener('click', () => {
      if (this.lightboxOpen) this.closeLightbox();
      this.navigate(this.currentPage === 'about' ? 'home' : 'about');
    });

    // Lightbox backdrop close & hover cursor
    this.lightboxBackdrop.addEventListener('click', () => this.closeLightbox());
    this.lightboxBackdrop.addEventListener('pointerenter', () => this.showCursor('CLOSE', 'dom'));
    this.lightboxBackdrop.addEventListener('pointerleave', () => this.hideCursor('dom'));

    // Home 3D Arc wheel rotation (smooth velocity + snap)
    window.addEventListener(
      'wheel',
      (e) => {
        if (this.currentPage !== 'home' || this.lightboxOpen) return;
        e.preventDefault();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        this.gl.nudgeSlide(delta * 0.0022);
        clearTimeout(this.wheelSnapTimer);
        this.wheelSnapTimer = setTimeout(() => this.gl.snapSlide(), 140);
      },
      { passive: false }
    );

    // Home pointer/touch drag rotation + reliable tap detection for iOS Safari
    window.addEventListener('pointerdown', (e) => {
      if (this.currentPage !== 'home' || this.lightboxOpen) return;
      if (e.target.closest('button, a, nav, aside, header')) return;
      this.isDraggingHome = true;
      this.dragStartX = e.clientX;
      this.dragMovedDist = 0;
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        if (!this.isDraggingHome || this.currentPage !== 'home') return;
        const dx = this.dragStartX - e.clientX;
        this.dragMovedDist += Math.abs(dx);
        if (Math.abs(dx) > 4) {
          this.dragStartX = e.clientX;
          this.gl.nudgeSlide(dx * 0.0042);
        }
      },
      { passive: true }
    );

    window.addEventListener('pointerup', (e) => {
      if (!this.isDraggingHome) return;
      this.isDraggingHome = false;
      if (this.dragMovedDist < 12) {
        // Clean tap (especially critical for iOS Safari which skips click on non-interactive WebGL elements)
        this.gl.handleTapAt(e.clientX, e.clientY);
      } else {
        this.gl.snapSlide();
      }
    });

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
      if (this.lightboxOpen) {
        if (e.key === 'Escape') this.closeLightbox();
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') this.stepLightbox(1);
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') this.stepLightbox(-1);
        return;
      }

      if (e.key === 'Escape') {
        if (this.dock.state.contactOpen) {
          this.dock.toggleContact(false);
        } else if (this.currentPage !== 'home') {
          this.navigate('home');
        }
      }

      if (this.currentPage === 'home') {
        if (e.key === 'ArrowRight') this.gl.stepSlide(1);
        if (e.key === 'ArrowLeft') this.gl.stepSlide(-1);
        if (e.key === 'Enter') {
          const sec = HOME_SECTIONS[this.activeHomeIndex];
          if (sec) this.navigate(sec.id);
        }
      }
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new PortfolioApp();
});
