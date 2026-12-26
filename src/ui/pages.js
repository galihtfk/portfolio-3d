import {
  PROFILE,
  HOME_SECTIONS,
  PROJECTS,
  SKILL_PILLARS,
  CREDENTIALS,
  STACK_LOGOS,
  CONTACT_LINKS,
} from '../data/portfolio.js';
import { ICONS } from './icons.js';
import { renderHermesLiveDemo } from './hermesShowcase.js';

function renderAtmosphericFooter() {
  return `
    <footer class="editorial-footer" aria-label="Footer and Jakarta local time">
      <div class="editorial-footer__bg">
        <img src="${PROFILE.footerImage}" alt="" loading="lazy" />
        <div class="editorial-footer__veil"></div>
      </div>
      <div class="editorial-footer__inner">
        <div class="editorial-footer__meta">
          <span class="editorial-footer__clock">
            <span class="editorial-footer__dot" aria-hidden="true"></span>
            <time id="jakarta-live-clock" class="tabular-nums">--:--</time> ${PROFILE.timezoneLabel} &middot; ${PROFILE.location}
          </span>
          <span class="editorial-footer__credit">
            ${PROFILE.name} &mdash; International Relations &amp; AI
          </span>
        </div>
        <div class="editorial-footer__year" aria-label="Copyright ${PROFILE.year}">&copy;${PROFILE.year}</div>
      </div>
    </footer>
  `;
}

export function renderHomePage(activeIndex = 1) {
  const sec = HOME_SECTIONS[activeIndex] || HOME_SECTIONS[1];
  return `
    <section class="page-home" aria-label="3D Portfolio Showcase">
      <div class="page-home__watermark" id="home-watermark" aria-hidden="true">${sec.watermark}</div>

      <div class="page-home__caption" id="home-caption">
        <span class="page-home__index tabular-nums" id="home-index">${sec.indexLabel}</span>
        <span class="page-home__divider" aria-hidden="true"></span>
        <span class="page-home__subtitle" id="home-subtitle">${sec.subtitle}</span>
      </div>

      <div class="page-home__hint" aria-hidden="true">
        <span>Scroll or drag to rotate</span>
        <span class="page-home__hint-sep">&middot;</span>
        <span>Click active crystal to enter</span>
      </div>
    </section>
  `;
}

export function renderProjectsPage(layout = 'vertical') {
  const cardsMarkup = PROJECTS.map(
    (project, idx) => `
      <article class="project-card" data-project-index="${idx}">
        ${
          project.id === 'personal-intelligence-ecosystem'
            ? `
        <div
          class="project-card__media project-card__media--hermes"
          aria-label="Live animated demo of ${project.title}"
        >
          ${renderHermesLiveDemo()}
          <span class="project-card__demo-badge" aria-hidden="true">
            <span class="project-card__demo-dot"></span>
            Live Demo
          </span>
          <div class="project-card__glass-rim" aria-hidden="true"></div>
        </div>`
            : project.video
            ? `
        <div
          class="project-card__media project-card__media--video"
          data-lightbox-index="${idx}"
          data-cursor="WATCH"
          role="button"
          tabindex="0"
          aria-label="Play fullscreen demo of ${project.title}"
        >
          <video
            src="${project.video}"
            poster="${project.image}"
            class="project-card__video"
            autoplay
            muted
            loop
            playsinline
            preload="metadata"
          ></video>
          <span class="project-card__demo-badge" aria-hidden="true">
            <span class="project-card__demo-dot"></span>
            Live Demo
          </span>
          <div class="project-card__glass-rim" aria-hidden="true"></div>
        </div>`
            : `
        <div
          class="project-card__media gl-media"
          data-gl-src="${project.image}"
          data-gl-colors="${project.colors.join(',')}"
          data-lightbox-index="${idx}"
          data-cursor="ZOOM"
          role="button"
          tabindex="0"
          aria-label="Zoom preview of ${project.title}"
        >
          <img
            src="${project.image}"
            alt="${project.title}"
            class="project-card__img"
            loading="${idx === 0 ? 'eager' : 'lazy'}"
          />
          <div class="project-card__glass-rim" aria-hidden="true"></div>
        </div>`
        }

        <div class="project-card__meta">
          <div class="project-card__heading-row">
            <h2 class="project-card__title">
              <span>${project.title}</span>
            </h2>
          </div>

          <div class="project-card__body-grid">
            <p class="project-card__summary">${project.summary}</p>
            <div class="project-card__details">
              <ul class="project-card__highlights">
                ${project.highlights.map((h) => `<li>${h}</li>`).join('')}
              </ul>
              <div class="project-card__actions">
                ${
                  project.link
                    ? `<a
                        href="${project.link}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="contact-icon-btn project-card__gh-btn"
                        aria-label="${project.linkLabel || 'View on GitHub'}"
                        title="GitHub Repository"
                      >
                        ${ICONS.github}
                      </a>`
                    : '<span></span>'
                }
                <span class="project-card__year tabular-nums">${project.year}</span>
              </div>
            </div>
          </div>
        </div>
      </article>
    `
  ).join('');

  const slitMarkup = PROJECTS.map(
    (project, idx) => `
      <article
        class="slit-item"
        data-lightbox-index="${idx}"
        data-cursor="ZOOM"
        role="button"
        tabindex="0"
        aria-label="Inspect ${project.title}"
      >
        <div class="slit-item__frame ${
          project.id === 'personal-intelligence-ecosystem' ? 'slit-item__frame--hermes' : ''
        }">
          ${
            project.id === 'personal-intelligence-ecosystem'
              ? renderHermesLiveDemo()
              : project.video
              ? `<video src="${project.video}" poster="${project.image}" autoplay muted loop playsinline preload="metadata"></video>`
              : `<img src="${project.thumbImage || project.image}" alt="${project.title}" />`
          }
        </div>
        <div class="slit-item__caption">
          <span class="tabular-nums">${project.number}</span>
          <h3>${project.title}</h3>
          <p>${project.category}</p>
        </div>
      </article>
    `
  ).join('');

  const skillStrip = SKILL_PILLARS.map(
    (pillar) => `
      <button type="button" class="skill-strip__item" data-nav-target="skills">
        <span class="skill-strip__num tabular-nums">${pillar.number}</span>
        <span class="skill-strip__title">${pillar.title}</span>
      </button>
    `
  ).join('');

  return `
    <section class="page-detail page-projects" data-layout="${layout}">
      <div class="detail-hero">
        <h1 class="detail-hero__title">Projects</h1>
        <p class="detail-hero__sub">
          Autonomous geopolitical intelligence, multi-agent diplomatic simulation, and VPS-hosted AI workflows.
        </p>
      </div>

      <div class="projects-vertical-list">
        ${cardsMarkup}
      </div>

      <div class="projects-slit-track" id="projects-slit-track" aria-label="Horizontal project gallery">
        ${slitMarkup}
      </div>

      <div class="section-bridge">
        <div class="skill-strip" aria-label="Core skill pillars">
          ${skillStrip}
        </div>

        <button type="button" class="next-section-card" data-nav-target="skills" data-cursor="VIEW">
          <span class="next-section-card__eyebrow">Next Section</span>
          <span class="next-section-card__title">Skills &amp; Credentials</span>
          <span class="next-section-card__arrow">${ICONS.arrowRight}</span>
        </button>
      </div>

      ${renderAtmosphericFooter()}
    </section>
  `;
}

export function renderSkillsPage() {
  const pillarsMarkup = SKILL_PILLARS.map(
    (pillar) => `
      <article class="pillar-card">
        <div class="pillar-card__header">
          <span class="pillar-card__num tabular-nums">${pillar.number}</span>
          <h2 class="pillar-card__title">${pillar.title}</h2>
        </div>
        <p class="pillar-card__lead">${pillar.lead}</p>
        <ul class="pillar-card__list">
          ${pillar.items.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </article>
    `
  ).join('');

  const credentialsMarkup = CREDENTIALS.map(
    (cred) => `
      <div class="credential-row">
        <span class="credential-row__tag">${cred.year}</span>
        <div class="credential-row__main">
          <h3 class="credential-row__title">${cred.title}</h3>
          <p class="credential-row__issuer">${cred.issuer}</p>
        </div>
        <p class="credential-row__detail">${cred.detail}</p>
      </div>
    `
  ).join('');

  return `
    <section class="page-detail page-skills">
      <div class="detail-hero">
        <h1 class="detail-hero__title">Skills</h1>
        <p class="detail-hero__sub">
          Combining International Relations training with practical agentic AI workflows, Python fundamentals, and modern web tooling.
        </p>
      </div>

      <div class="skills-pillars-grid">
        ${pillarsMarkup}
      </div>

      <section class="skills-ops-band" aria-label="Tech and Stack">
        <div class="skills-ops-band__label">Tech &amp; Stack</div>
        <div class="logo-loop" aria-label="Daily tech stack logos">
          <div class="logo-loop__track">
            ${STACK_LOGOS.map(
              (logo) => `
              <div class="logo-loop__item" title="${logo.name}">
                <img src="${logo.src}" alt="${logo.name}" loading="lazy" />
                <span>${logo.name}</span>
              </div>`
            ).join('')}
            ${STACK_LOGOS.map(
              (logo) => `
              <div class="logo-loop__item" aria-hidden="true">
                <img src="${logo.src}" alt="" loading="lazy" />
                <span>${logo.name}</span>
              </div>`
            ).join('')}
          </div>
        </div>
      </section>

      <section class="credentials-section" aria-label="Education and Certifications">
        <div class="credentials-section__header">
          <h2 class="editorial-section-label">Education &amp; Credentials</h2>
        </div>
        <div class="credentials-list">
          ${credentialsMarkup}
        </div>
      </section>

      <div class="section-bridge">
        <button type="button" class="next-section-card" data-nav-target="about" data-cursor="VIEW">
          <span class="next-section-card__eyebrow">Next Section</span>
          <span class="next-section-card__title">About &amp; Contact</span>
          <span class="next-section-card__arrow">${ICONS.arrowRight}</span>
        </button>
      </div>

      ${renderAtmosphericFooter()}
    </section>
  `;
}

export function renderAboutPage() {
  const iconMap = {
    email: ICONS.mail,
    linkedin: ICONS.linkedin,
    github: ICONS.github,
  };

  const contactInline = CONTACT_LINKS.map((item) => {
    const iconSvg = iconMap[item.id] || ICONS.arrowUpRight;
    if (item.action === 'copy') {
      return `
        <button
          type="button"
          class="contact-icon-btn about-copy-email"
          data-copy-email="${item.value}"
          aria-label="Copy email address (${item.value})"
          title="${item.value}"
        >
          ${iconSvg}
          <span class="contact-icon-btn__tooltip" aria-live="polite">Copied!</span>
        </button>
      `;
    }
    return `
      <a
        href="${item.href}"
        target="_blank"
        rel="noopener noreferrer"
        class="contact-icon-btn"
        aria-label="${item.label} (${item.value})"
        title="${item.label}"
      >
        ${iconSvg}
      </a>
    `;
  }).join('');

  return `
    <section class="page-detail page-about">
      <div class="about-hero">
        <div class="about-hero__portrait-stage">
          <div class="about-portrait-frame">
            <div class="about-portrait-frame__backdrop" aria-hidden="true"></div>
            <img
              src="${PROFILE.portrait}"
              alt="Portrait of ${PROFILE.name}"
              class="about-portrait-frame__img"
            />
            <div class="about-portrait-frame__prism" aria-hidden="true"></div>
          </div>
          <div class="about-hero__typography">
            <h1 class="about-hero__name">GALIH TAUFIK AKBAR</h1>
            <p class="about-hero__tagline">${PROFILE.tagline}</p>
          </div>
        </div>
      </div>

      <div class="about-editorial-grid">
        <div class="about-editorial-grid__left">
          <h2 class="editorial-section-label">Profile</h2>
          <p class="about-alma-mater">
            ${PROFILE.degree}<br />
            <span>${PROFILE.university}</span>
          </p>
        </div>

        <div class="about-editorial-grid__right">
          <p class="about-bio-lead">${PROFILE.bioLead}</p>
          <p class="about-bio-body">${PROFILE.bioBody}</p>

          <div class="about-contact-block" aria-label="Direct contact channels">
            ${contactInline}
          </div>
        </div>
      </div>

      <div class="section-bridge">
        <button type="button" class="next-section-card" data-nav-target="projects" data-cursor="VIEW">
          <span class="next-section-card__eyebrow">Explore Work</span>
          <span class="next-section-card__title">Selected Projects</span>
          <span class="next-section-card__arrow">${ICONS.arrowRight}</span>
        </button>
      </div>

      ${renderAtmosphericFooter()}
    </section>
  `;
}
