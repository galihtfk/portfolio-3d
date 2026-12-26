import { HOME_SECTIONS, PROJECTS, CONTACT_LINKS } from '../data/portfolio.js';
import { ICONS } from './icons.js';

export class DockController {
  constructor(navEl, popoverEl, handlers) {
    this.navEl = navEl;
    this.popoverEl = popoverEl;
    this.handlers = handlers;

    this.state = {
      page: 'home',
      activeIndex: 1,
      homeMode: 'arc',
      projectsLayout: 'vertical',
      lightboxOpen: false,
      lightboxIndex: 0,
      contactOpen: false,
      hoverPreviewIndex: null,
      emailCopied: false,
    };

    this.renderPopover();
    this.renderDock();
    this.bindEvents();
  }

  update(patch) {
    if (typeof patch.activeIndex === 'number' && patch.activeIndex !== this.state.activeIndex) {
      this.state.hoverPreviewIndex = null;
    }
    Object.assign(this.state, patch);
    this.renderDock();
    this.syncPopoverVisibility();
  }

  toggleContact(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !this.state.contactOpen;
    this.state.contactOpen = next;
    this.syncPopoverVisibility();
    this.renderDock();
  }

  syncPopoverVisibility() {
    const isOpen = this.state.contactOpen && !this.state.lightboxOpen;
    this.popoverEl.setAttribute('aria-hidden', String(!isOpen));
    this.popoverEl.classList.toggle('--is-open', isOpen);
  }

  renderPopover() {
    const rows = CONTACT_LINKS.map((item) => {
      if (item.action === 'copy') {
        return `
          <button
            type="button"
            class="contact-popover__row"
            data-popover-copy="${item.value}"
          >
            <span class="contact-popover__label">${item.label}</span>
            <span class="contact-popover__meta" id="popover-email-hint">
              ${this.state.emailCopied ? item.copiedHint : item.hint}
            </span>
          </button>
        `;
      }
      return `
        <a
          href="${item.href}"
          target="_blank"
          rel="noopener noreferrer"
          class="contact-popover__row"
        >
          <span class="contact-popover__label">${item.label}</span>
          <span class="contact-popover__icon">${ICONS.arrowUpRight}</span>
        </a>
      `;
    }).join('');

    this.popoverEl.innerHTML = `
      <div class="contact-popover__card liquid-glass">
        <div class="contact-popover__header">
          <span>Direct Channels</span>
        </div>
        <div class="contact-popover__list">
          ${rows}
        </div>
      </div>
    `;
  }

  renderDock() {
    const {
      page,
      activeIndex,
      homeMode,
      projectsLayout,
      lightboxOpen,
      lightboxIndex,
      contactOpen,
      hoverPreviewIndex,
    } = this.state;

    // 1. Fullscreen Lightbox Dock State
    if (lightboxOpen) {
      const current = PROJECTS[lightboxIndex] || PROJECTS[0];
      this.navEl.innerHTML = `
        <div class="dock-wrap dock-wrap--lightbox">
          <div class="dock-circle-group">
            <button type="button" class="dock-circle liquid-glass" data-dock-action="lightbox-prev" aria-label="Previous project">
              ${ICONS.chevronUp}
            </button>
          </div>
          <div class="dock-pill liquid-glass">
            <span class="dock-pill__thumb">
              <img src="${current.thumbImage || current.image}" alt="" />
            </span>
            <span class="dock-pill__copy">
              <span class="dock-pill__eyebrow">Gallery</span>
              <span class="dock-pill__title tabular-nums">${lightboxIndex + 1} &mdash; ${PROJECTS.length}</span>
            </span>
          </div>
          <div class="dock-circle-group">
            <button type="button" class="dock-circle liquid-glass" data-dock-action="lightbox-next" aria-label="Next project">
              ${ICONS.chevronDown}
            </button>
            <button type="button" class="dock-circle liquid-glass" data-dock-action="lightbox-close" aria-label="Close fullscreen preview">
              ${ICONS.closeX}
            </button>
          </div>
        </div>
      `;
      return;
    }

    // 2. Home 3D Crystal Showcase Dock State
    if (page === 'home') {
      const displayIdx = hoverPreviewIndex !== null ? hoverPreviewIndex : activeIndex;
      const sec = HOME_SECTIONS[displayIdx] || HOME_SECTIONS[1];
      const eyebrow = hoverPreviewIndex !== null ? 'Next' : sec.indexLabel;

      this.navEl.innerHTML = `
        <div class="dock-wrap">
          <button
            type="button"
            class="dock-circle liquid-glass ${contactOpen ? '--is-active' : ''}"
            data-dock-action="toggle-contact"
            aria-label="${contactOpen ? 'Close contact menu' : 'Open contact menu'}"
            aria-expanded="${contactOpen}"
          >
            ${contactOpen ? ICONS.closeX : ICONS.menuEquals}
          </button>

          <div class="dock-pill liquid-glass dock-pill--home">
            <button
              type="button"
              class="dock-arrow"
              data-dock-action="prev-slide"
              aria-label="Previous section"
            >
              ${ICONS.arrowLeft}
            </button>

            <button
              type="button"
              class="dock-center-btn"
              data-dock-action="enter-active"
              aria-label="Open ${sec.displayTitle}"
            >
              <span class="dock-pill__thumb">
                <img src="${sec.image}" alt="" />
              </span>
              <span class="dock-pill__copy">
                <span class="dock-pill__eyebrow tabular-nums">${eyebrow}</span>
                <span class="dock-pill__title">${sec.title}</span>
              </span>
            </button>

            <button
              type="button"
              class="dock-arrow"
              data-dock-action="next-slide"
              aria-label="Next section"
            >
              ${ICONS.arrowRight}
            </button>
          </div>

          <button
            type="button"
            class="dock-circle liquid-glass"
            data-dock-action="toggle-home-mode"
            aria-label="Switch between 3D arc and horizontal carousel"
            title="${homeMode === 'arc' ? 'Switch to horizontal slider' : 'Switch to 3D crystal arc'}"
          >
            ${homeMode === 'arc' ? ICONS.modeHorizontal : ICONS.modeArc}
          </button>
        </div>
      `;
      return;
    }

    // 3. Projects Detail Dock State
    if (page === 'projects') {
      const sec = HOME_SECTIONS[1];
      this.navEl.innerHTML = `
        <div class="dock-wrap">
          <button
            type="button"
            class="dock-circle liquid-glass"
            data-dock-action="go-home"
            aria-label="Back to 3D showcase"
          >
            ${ICONS.arrowLeft}
          </button>

          <button
            type="button"
            class="dock-pill liquid-glass dock-pill--clickable"
            data-dock-action="toggle-contact"
            aria-label="Open contact menu"
          >
            <span class="dock-pill__thumb">
              <img src="${sec.image}" alt="" />
            </span>
            <span class="dock-pill__copy">
              <span class="dock-pill__eyebrow">Section</span>
              <span class="dock-pill__title">PROJECTS</span>
            </span>
          </button>

          <button
            type="button"
            class="dock-circle liquid-glass"
            data-dock-action="toggle-projects-layout"
            aria-label="Toggle vertical and horizontal gallery layout"
            title="${projectsLayout === 'vertical' ? 'Switch to horizontal slit layout' : 'Switch to editorial vertical layout'}"
          >
            ${projectsLayout === 'vertical' ? ICONS.layoutSlit : ICONS.layoutVertical}
          </button>
        </div>
      `;
      return;
    }

    // 4. Skills & About Detail Dock State
    const activeSec = page === 'about' ? HOME_SECTIONS[0] : HOME_SECTIONS[2];
    const pillTitle = page === 'about' ? 'PROFILE / CONTACT' : 'SKILLS';
    const pillEyebrow = page === 'about' ? 'About' : 'Section';

    this.navEl.innerHTML = `
      <div class="dock-wrap">
        <button
          type="button"
          class="dock-circle liquid-glass"
          data-dock-action="go-home"
          aria-label="Back to 3D showcase"
        >
          ${ICONS.arrowLeft}
        </button>

        <button
          type="button"
          class="dock-pill liquid-glass dock-pill--clickable"
          data-dock-action="toggle-contact"
          aria-label="${contactOpen ? 'Close contact menu' : 'Open contact menu'}"
        >
          <span class="dock-pill__thumb">
            <img src="${activeSec.image}" alt="" />
          </span>
          <span class="dock-pill__copy">
            <span class="dock-pill__eyebrow">${pillEyebrow}</span>
            <span class="dock-pill__title">${pillTitle}</span>
          </span>
        </button>

        <button
          type="button"
          class="dock-circle liquid-glass ${contactOpen ? '--is-active' : ''}"
          data-dock-action="toggle-contact"
          aria-label="${contactOpen ? 'Close contact menu' : 'Open contact menu'}"
          aria-expanded="${contactOpen}"
        >
          ${contactOpen ? ICONS.closeX : ICONS.menuEquals}
        </button>
      </div>
    `;
  }

  bindEvents() {
    this.navEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dock-action]');
      if (!btn) return;
      e.stopPropagation();
      const action = btn.dataset.dockAction;

      if (action === 'toggle-contact') this.toggleContact();
      if (action === 'prev-slide') {
        this.state.hoverPreviewIndex = null;
        this.handlers.onStepSlide?.(-1);
      }
      if (action === 'next-slide') {
        this.state.hoverPreviewIndex = null;
        this.handlers.onStepSlide?.(1);
      }
      if (action === 'enter-active') this.handlers.onEnterActive?.();
      if (action === 'toggle-home-mode') this.handlers.onToggleHomeMode?.();
      if (action === 'go-home') {
        this.toggleContact(false);
        this.handlers.onGoHome?.();
      }
      if (action === 'toggle-projects-layout') this.handlers.onToggleProjectsLayout?.();
      if (action === 'lightbox-prev') this.handlers.onLightboxStep?.(-1);
      if (action === 'lightbox-next') this.handlers.onLightboxStep?.(1);
      if (action === 'lightbox-close') this.handlers.onLightboxClose?.();
    });

    // Live thumbnail preview when hovering prev/next arrows on Home
    this.navEl.addEventListener('pointerover', (e) => {
      if (this.state.page !== 'home' || this.state.lightboxOpen) return;
      const arrow = e.target.closest('[data-dock-action="prev-slide"], [data-dock-action="next-slide"]');
      if (!arrow) return;
      const delta = arrow.dataset.dockAction === 'next-slide' ? 1 : -1;
      const nextIdx = (this.state.activeIndex + delta + HOME_SECTIONS.length) % HOME_SECTIONS.length;
      if (this.state.hoverPreviewIndex !== nextIdx) {
        this.state.hoverPreviewIndex = nextIdx;
        this.updateHomePreviewOnly(nextIdx);
      }
    });

    this.navEl.addEventListener('pointerout', (e) => {
      if (this.state.page !== 'home') return;
      const arrow = e.target.closest('[data-dock-action="prev-slide"], [data-dock-action="next-slide"]');
      if (!arrow) return;
      if (this.state.hoverPreviewIndex !== null) {
        this.state.hoverPreviewIndex = null;
        this.updateHomePreviewOnly(null);
      }
    });

    // Copy email in Contact Popover
    this.popoverEl.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('[data-popover-copy]');
      if (!copyBtn) return;
      const email = copyBtn.dataset.popoverCopy;
      this.handlers.onCopyEmail?.(email, () => {
        this.state.emailCopied = true;
        const hintEl = this.popoverEl.querySelector('#popover-email-hint');
        if (hintEl) {
          hintEl.innerHTML = `${ICONS.check} <span>Email copied</span>`;
          hintEl.classList.add('--copied');
        }
        clearTimeout(this._copyTimer);
        this._copyTimer = setTimeout(() => {
          this.state.emailCopied = false;
          const el = this.popoverEl.querySelector('#popover-email-hint');
          if (el) {
            el.textContent = 'Copy to clipboard';
            el.classList.remove('--copied');
          }
        }, 2200);
      });
    });

    // Close popover when clicking outside (use composedPath so DOM re-renders don't misfire)
    document.addEventListener('click', (e) => {
      if (!this.state.contactOpen) return;
      const path = e.composedPath ? e.composedPath() : [];
      if (path.includes(this.popoverEl) || path.includes(this.navEl)) return;
      if (e.target.closest?.('#contact-popover, #float-nav')) return;
      this.toggleContact(false);
    });
  }

  updateHomePreviewOnly(previewIdx) {
    const idx = previewIdx !== null ? previewIdx : this.state.activeIndex;
    const sec = HOME_SECTIONS[idx];
    if (!sec) return;
    const img = this.navEl.querySelector('.dock-pill__thumb img');
    const eyebrow = this.navEl.querySelector('.dock-pill__eyebrow');
    const title = this.navEl.querySelector('.dock-pill__title');
    if (img) img.src = sec.image;
    if (eyebrow) eyebrow.textContent = previewIdx !== null ? 'Next' : sec.indexLabel;
    if (title) title.textContent = sec.title;
  }
}
