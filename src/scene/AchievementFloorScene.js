import gsap from 'gsap';
import {
  FLOORS_CONFIG,
  DEFAULT_FLOOR_ID,
} from '../data/achievementFloorData.js';
import { JellyScrollRenderer } from './JellyScrollRenderer.js';
import { elevatorAudio } from '../utils/elevatorAudio.js';

/**
 * 06 / ACHIEVEMENT FLOOR
 * Continuous Vertical Architectural Gallery + Sticky Elevator Console + WebGL Jelly Scroll.
 * All 5 floors render sequentially inside #af-scroll-stage; IntersectionObserver detects
 * the active floor on wheel/touch scroll and smoothly updates theme, LED, and sidebar.
 */
export class AchievementFloorScene {
  constructor({ onReturnToCity, onReturnHome, scrollLock, reducedMotion = false } = {}) {
    this.onReturnToCity = onReturnToCity;
    this.onReturnHome = onReturnHome;
    this.scrollLock = scrollLock;
    this.reducedMotion = reducedMotion;

    this.root = document.getElementById('achievement-floor');
    this.scrollStage = document.getElementById('af-scroll-stage');
    this.jellyCanvas = document.getElementById('af-jelly-canvas');
    this.cardsGrid = document.getElementById('af-cards-grid');
    this.floorButtonsWrap = document.getElementById('af-floor-buttons');

    // Topbar & HUD nodes
    this.activeFloorPill = document.getElementById('af-active-floor-pill');
    this.visibleCountEl = document.getElementById('af-visible-count');
    this.soundBtn = document.getElementById('af-sound-btn');
    this.soundLabelEl = document.getElementById('af-sound-label');
    this.toCityBtn = document.getElementById('af-to-city');
    this.brandLink = document.getElementById('af-brand');
    this.scrollTopBtn = document.getElementById('af-scroll-top');

    // Panel LED indicator nodes
    this.panelFloorNum = document.getElementById('af-panel-floor-num');
    this.panelFloorTitle = document.getElementById('af-panel-floor-title');
    this.panelFloorSub = document.getElementById('af-panel-floor-sub');
    this.panelArrow = document.getElementById('af-panel-arrow');

    // Fullscreen Lightbox Modal nodes
    this.modal = document.getElementById('af-modal');
    this.modalBackdrop = document.getElementById('af-modal-backdrop');
    this.modalClose = document.getElementById('af-modal-close');
    this.modalThumb = document.getElementById('af-modal-thumb');
    this.modalCategory = document.getElementById('af-modal-category');
    this.modalBadge = document.getElementById('af-modal-badge');
    this.modalTitle = document.getElementById('af-modal-title');
    this.modalMeta = document.getElementById('af-modal-meta');
    this.modalId = document.getElementById('af-modal-id');
    this.modalSummary = document.getElementById('af-modal-summary');
    this.modalHighlights = document.getElementById('af-modal-highlights');
    this.modalTags = document.getElementById('af-modal-tags');
    this.modalOriginalLink = document.getElementById('af-modal-original');
    this.modalPrevBtn = document.getElementById('af-modal-prev');
    this.modalNextBtn = document.getElementById('af-modal-next');

    this.activeFloorId = DEFAULT_FLOOR_ID;
    this.allEntries = [];
    this.modalEntryIndex = -1;
    this.isVisible = false;
    this._introTimeline = null;
    this._floorObserver = null;
    this._floorSections = new Map();
    this._touchStartX = 0;
    this._arrowResetTimer = null;

    this.jellyRenderer = null;

    // Hide the single-floor banner outside the stream since each floor renders its own banner
    const legacyBanner = document.getElementById('af-floor-banner');
    if (legacyBanner) legacyBanner.style.display = 'none';

    this._renderFloorButtons();
    this._renderAllFloors();
    this._applyFloorTheme(this.getActiveFloor(), { animateIndicator: false });
    this._setupFloorObserver();
    this._bindEvents();
  }

  getActiveFloor() {
    return FLOORS_CONFIG.find((f) => f.id === this.activeFloorId) || FLOORS_CONFIG[0];
  }

  _ensureJellyRenderer() {
    if (this.jellyRenderer || !this.jellyCanvas || !this.scrollStage) return;
    this.jellyRenderer = new JellyScrollRenderer({
      canvas: this.jellyCanvas,
      scrollEl: this.scrollStage,
      reducedMotion: this.reducedMotion,
    });
    this.jellyRenderer.setFloorTheme(this.getActiveFloor().theme);
    const allCards = Array.from(this.cardsGrid?.querySelectorAll('.af-exhibit-card') || []);
    if (allCards.length) {
      this.jellyRenderer.bindCards(allCards);
    }
  }

  preload() {
    this._ensureJellyRenderer();
    FLOORS_CONFIG.forEach((floor) => {
      this.jellyRenderer?.preloadTextures(floor.items);
      floor.items.forEach((item) => {
        if (item.previewImg) {
          const img = new Image();
          img.decoding = 'async';
          img.src = item.previewImg;
        }
      });
    });
  }

  _renderFloorButtons() {
    if (!this.floorButtonsWrap) return;
    this.floorButtonsWrap.innerHTML = '';

    FLOORS_CONFIG.forEach((floor) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'af-floor-btn';
      btn.dataset.floorId = floor.id;
      btn.style.setProperty('--btn-accent', floor.theme.accent);
      btn.style.setProperty('--btn-soft', floor.theme.accentSoft);
      btn.setAttribute('aria-pressed', floor.id === this.activeFloorId ? 'true' : 'false');
      if (floor.id === this.activeFloorId) btn.classList.add('is-active');

      const numSpan = document.createElement('span');
      numSpan.className = 'af-btn-num';
      numSpan.textContent = floor.shortCode;

      const textWrap = document.createElement('span');
      textWrap.className = 'af-btn-text';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'af-btn-name';
      titleSpan.textContent = floor.name;

      const subSpan = document.createElement('span');
      subSpan.className = 'af-btn-count';
      subSpan.textContent = `${String(floor.items.length).padStart(2, '0')} exhibits`;

      textWrap.append(titleSpan, subSpan);

      const led = document.createElement('span');
      led.className = 'af-btn-led';
      led.setAttribute('aria-hidden', 'true');

      btn.append(numSpan, textWrap, led);
      btn.addEventListener('click', () => this.scrollToFloor(floor.id));
      this.floorButtonsWrap.appendChild(btn);
    });
  }

  _renderAllFloors() {
    if (!this.cardsGrid) return;
    this.cardsGrid.innerHTML = '';
    this._floorSections.clear();
    this.allEntries = [];

    const allCardEls = [];

    FLOORS_CONFIG.forEach((floor) => {
      const sectionEl = document.createElement('section');
      sectionEl.className = 'af-floor-section';
      sectionEl.id = `af-floor-${floor.id}`;
      sectionEl.dataset.floorId = floor.id;
      sectionEl.style.setProperty('--sec-accent', floor.theme.accent);
      sectionEl.style.setProperty('--sec-accent-deep', floor.theme.accentDeep);
      sectionEl.style.setProperty('--sec-soft', floor.theme.accentSoft);
      sectionEl.style.setProperty('--sec-border', floor.theme.border);
      sectionEl.style.setProperty('--sec-matte', floor.theme.frameMatte);

      // Floor Banner
      const banner = document.createElement('div');
      banner.className = 'af-floor-banner';

      const copy = document.createElement('div');
      copy.className = 'af-banner-copy';

      const eyebrow = document.createElement('span');
      eyebrow.className = 'af-banner-eyebrow';
      eyebrow.textContent = floor.eyebrow;

      const title = document.createElement('h2');
      title.className = 'af-banner-title';
      title.textContent = floor.name;

      const tagline = document.createElement('p');
      tagline.className = 'af-banner-tagline';
      tagline.textContent = floor.tagline;

      const desc = document.createElement('p');
      desc.className = 'af-banner-desc';
      desc.textContent = floor.description;

      copy.append(eyebrow, title, tagline, desc);

      const meta = document.createElement('div');
      meta.className = 'af-banner-meta';
      const cue = document.createElement('div');
      cue.className = 'af-scroll-cue';
      cue.innerHTML = `<span>FLOOR ${floor.floorNumber} · ${String(floor.items.length).padStart(2, '0')} EXHIBITS</span>`;
      meta.appendChild(cue);

      banner.append(copy, meta);

      // Floor Cards Grid
      const grid = document.createElement('div');
      grid.className = 'af-floor-cards-grid';

      floor.items.forEach((item) => {
        const entryIndex = this.allEntries.length;
        this.allEntries.push({ floor, item });

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'af-exhibit-card';
        if (item.featured) card.classList.add('is-featured');
        if (item.aspectRatio < 1) card.classList.add('is-portrait');
        card.dataset.itemId = item.id;
        card.dataset.previewImg = item.previewImg;
        card.setAttribute('aria-label', `${item.title} — ${item.issuer}`);

        const frameWrap = document.createElement('div');
        frameWrap.className = 'af-frame-slot';
        frameWrap.style.aspectRatio = String(item.aspectRatio || 1.41);

        const frameInner = document.createElement('div');
        frameInner.className = 'af-frame-fallback';

        const img = document.createElement('img');
        img.className = 'af-frame-img';
        img.src = item.previewImg;
        img.alt = `${item.title} credential certificate`;
        img.loading = 'eager';
        img.decoding = 'async';

        const spotlightOverlay = document.createElement('span');
        spotlightOverlay.className = 'af-frame-sheen';
        spotlightOverlay.setAttribute('aria-hidden', 'true');

        frameInner.appendChild(img);
        frameWrap.append(frameInner, spotlightOverlay);

        const plaque = document.createElement('div');
        plaque.className = 'af-plaque';

        const metaRow = document.createElement('div');
        metaRow.className = 'af-plaque-meta';

        const catEl = document.createElement('span');
        catEl.className = 'af-card-category';
        catEl.textContent = item.categoryLabel;

        const badgeEl = document.createElement('span');
        badgeEl.className = 'af-card-badge';
        badgeEl.textContent = item.badge;

        metaRow.append(catEl, badgeEl);

        const titleEl = document.createElement('h3');
        titleEl.className = 'af-card-title';
        titleEl.textContent = item.title;

        const issuerEl = document.createElement('p');
        issuerEl.className = 'af-card-issuer';
        issuerEl.textContent = `${item.issuer} · ${item.date}`;

        const footRow = document.createElement('div');
        footRow.className = 'af-plaque-foot';

        const idEl = document.createElement('span');
        idEl.className = 'af-card-cred-id';
        idEl.textContent = item.credentialId;

        const inspectEl = document.createElement('span');
        inspectEl.className = 'af-card-inspect';
        inspectEl.textContent = 'Inspect Frame ↗';

        footRow.append(idEl, inspectEl);
        plaque.append(metaRow, titleEl, issuerEl, footRow);

        card.append(frameWrap, plaque);
        card.addEventListener('click', () => this.openModal(entryIndex));
        grid.appendChild(card);
        allCardEls.push(card);
      });

      sectionEl.append(banner, grid);
      this.cardsGrid.appendChild(sectionEl);
      this._floorSections.set(floor.id, sectionEl);
    });

    this.jellyRenderer?.bindCards(allCardEls);
  }

  _setupFloorObserver() {
    if (!this.scrollStage || typeof IntersectionObserver === 'undefined') return;
    if (this._floorObserver) {
      this._floorObserver.disconnect();
    }

    const visibleRatios = new Map();

    this._floorObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.dataset.floorId;
          if (!id) return;
          visibleRatios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId = this.activeFloorId;
        let bestScore = -1;

        FLOORS_CONFIG.forEach((floor) => {
          const score = visibleRatios.get(floor.id) || 0;
          if (score > bestScore) {
            bestScore = score;
            bestId = floor.id;
          }
        });

        if (bestScore > 0 && bestId !== this.activeFloorId) {
          this._activateFloor(bestId);
        }
      },
      {
        root: this.scrollStage,
        rootMargin: '-18% 0px -48% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75],
      }
    );

    this._floorSections.forEach((el) => this._floorObserver.observe(el));
  }

  _activateFloor(nextFloorId) {
    const prevIdx = FLOORS_CONFIG.findIndex((f) => f.id === this.activeFloorId);
    const nextIdx = FLOORS_CONFIG.findIndex((f) => f.id === nextFloorId);
    if (nextIdx === -1 || nextFloorId === this.activeFloorId) return;

    const dir = nextIdx >= prevIdx ? 'up' : 'down';
    this.activeFloorId = nextFloorId;
    const nextFloor = FLOORS_CONFIG[nextIdx];

    this._applyFloorTheme(nextFloor, { animateIndicator: true, dir });
    elevatorAudio.playArriveChime(dir);
  }

  _applyFloorTheme(floor, { animateIndicator = false, dir = 'up' } = {}) {
    if (!this.root || !floor) return;
    const t = floor.theme;
    this.root.dataset.floor = floor.id;
    const vars = {
      '--af-bg': t.bg,
      '--af-bg-2': t.bgSecondary,
      '--af-surface': t.surface,
      '--af-surface-tint': t.surfaceTint,
      '--af-ink': t.ink,
      '--af-muted': t.muted,
      '--af-accent': t.accent,
      '--af-accent-deep': t.accentDeep,
      '--af-accent-soft': t.accentSoft,
      '--af-border': t.border,
      '--af-spotlight': t.spotlight,
      '--af-frame-matte': t.frameMatte,
      '--af-frame-trim': t.frameTrim,
    };
    Object.entries(vars).forEach(([k, v]) => this.root.style.setProperty(k, v));

    if (this.activeFloorPill) {
      this.activeFloorPill.textContent = `FL ${floor.floorNumber} · ${floor.name.toUpperCase()}`;
    }
    if (this.visibleCountEl) {
      this.visibleCountEl.textContent = `${String(floor.items.length).padStart(2, '0')} EXHIBITS`;
    }
    if (this.panelFloorTitle) this.panelFloorTitle.textContent = floor.name;
    if (this.panelFloorSub) {
      this.panelFloorSub.textContent = `${String(floor.items.length).padStart(2, '0')} verified frames`;
    }

    if (this.panelFloorNum) {
      if (animateIndicator && !this.reducedMotion) {
        gsap.killTweensOf(this.panelFloorNum);
        gsap.fromTo(
          this.panelFloorNum,
          { y: dir === 'up' ? 12 : -12, opacity: 0.25 },
          { y: 0, opacity: 1, duration: 0.28, ease: 'back.out(1.6)' }
        );
      }
      this.panelFloorNum.textContent = floor.floorNumber;
    }

    if (this.panelArrow) {
      clearTimeout(this._arrowResetTimer);
      if (animateIndicator) {
        this.panelArrow.textContent = dir === 'up' ? '▲' : '▼';
        this._arrowResetTimer = setTimeout(() => {
          if (this.panelArrow) this.panelArrow.textContent = '●';
        }, 700);
      } else {
        this.panelArrow.textContent = '●';
      }
    }

    this.floorButtonsWrap?.querySelectorAll('.af-floor-btn').forEach((btn) => {
      const active = btn.dataset.floorId === floor.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    this.jellyRenderer?.setFloorTheme(t);
  }

  /**
   * Smoothly scrolls the single continuous container to the requested floor section.
   */
  scrollToFloor(floorId) {
    const targetEl = this._floorSections.get(floorId);
    if (!targetEl || !this.scrollStage) return;

    const stageRect = this.scrollStage.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    const offsetTop = this.scrollStage.scrollTop + (targetRect.top - stageRect.top) - 12;

    this.scrollStage.scrollTo({
      top: Math.max(0, offsetTop),
      behavior: this.reducedMotion ? 'auto' : 'smooth',
    });
  }

  openModal(entryIndex) {
    if (!this.modal || entryIndex < 0 || entryIndex >= this.allEntries.length) return;
    this.modalEntryIndex = entryIndex;
    const { floor, item } = this.allEntries[entryIndex];

    if (this.modalThumb) {
      this.modalThumb.src = item.previewImg;
      this.modalThumb.alt = `${item.title} full resolution certificate`;
    }
    if (this.modalCategory) {
      this.modalCategory.textContent = `FLOOR ${floor.floorNumber} · ${item.categoryLabel.toUpperCase()}`;
    }
    if (this.modalBadge) this.modalBadge.textContent = item.badge;
    if (this.modalTitle) this.modalTitle.textContent = item.title;
    if (this.modalMeta) this.modalMeta.textContent = `${item.issuer} · ${item.date}`;
    if (this.modalId) this.modalId.textContent = item.credentialId || '';
    if (this.modalSummary) this.modalSummary.textContent = item.summary;

    if (this.modalOriginalLink) {
      this.modalOriginalLink.href = encodeURI(item.originalUrl || item.previewImg);
      this.modalOriginalLink.textContent =
        item.docType === 'PDF' ? 'Open Original PDF ↗' : 'Open Original Certificate ↗';
    }

    if (this.modalHighlights) {
      this.modalHighlights.innerHTML = '';
      (item.highlights || []).forEach((line) => {
        const li = document.createElement('li');
        li.textContent = line;
        this.modalHighlights.appendChild(li);
      });
    }

    if (this.modalTags) {
      this.modalTags.innerHTML = '';
      (item.tags || []).forEach((t) => {
        const span = document.createElement('span');
        span.className = 'af-modal-tag';
        span.textContent = t;
        this.modalTags.appendChild(span);
      });
    }

    this.modal.classList.remove('is-hidden');
    if (!this.reducedMotion) {
      const dlg = this.modal.querySelector('.af-modal-dialog');
      if (dlg) {
        gsap.fromTo(
          dlg,
          { opacity: 0, scale: 0.95, y: 16 },
          { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: 'power3.out' }
        );
      }
    }
  }

  closeModal() {
    if (!this.modal || this.modal.classList.contains('is-hidden')) return;
    this.modal.classList.add('is-hidden');
    this.modalEntryIndex = -1;
  }

  _stepModal(delta) {
    if (!this.allEntries.length) return;
    const len = this.allEntries.length;
    const next = (this.modalEntryIndex + delta + len) % len;
    this.openModal(next);
  }

  _bindEvents() {
    this.toCityBtn?.addEventListener('click', () => this.onReturnToCity?.());

    this.brandLink?.addEventListener('click', (e) => {
      e.preventDefault();
      this.onReturnHome?.();
    });

    this.scrollTopBtn?.addEventListener('click', () => {
      this.scrollStage?.scrollTo({ top: 0, behavior: this.reducedMotion ? 'auto' : 'smooth' });
    });

    this.soundBtn?.addEventListener('click', () => {
      const enabled = elevatorAudio.setEnabled(!elevatorAudio.isEnabled());
      this.soundBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      this.soundBtn.classList.toggle('is-on', enabled);
      if (this.soundLabelEl) {
        this.soundLabelEl.textContent = enabled ? 'Chime: On' : 'Chime: Off';
      }
    });

    this.modalClose?.addEventListener('click', () => this.closeModal());
    this.modalBackdrop?.addEventListener('click', () => this.closeModal());
    this.modalPrevBtn?.addEventListener('click', () => this._stepModal(-1));
    this.modalNextBtn?.addEventListener('click', () => this._stepModal(1));

    this.modal?.addEventListener(
      'touchstart',
      (e) => {
        this._touchStartX = e.changedTouches[0]?.clientX || 0;
      },
      { passive: true }
    );
    this.modal?.addEventListener(
      'touchend',
      (e) => {
        const dx = (e.changedTouches[0]?.clientX || 0) - this._touchStartX;
        if (Math.abs(dx) > 54) {
          this._stepModal(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    window.addEventListener('keydown', (e) => {
      if (!this.isVisible) return;
      if (!this.modal?.classList.contains('is-hidden')) {
        if (e.key === 'Escape') this.closeModal();
        if (e.key === 'ArrowRight') this._stepModal(1);
        if (e.key === 'ArrowLeft') this._stepModal(-1);
        return;
      }
      const floorNum = parseInt(e.key, 10);
      if (floorNum >= 1 && floorNum <= FLOORS_CONFIG.length) {
        this.scrollToFloor(FLOORS_CONFIG[floorNum - 1].id);
      }
    });
  }

  show({ immediate = false, fromElevator = false } = {}) {
    if (!this.root) return;
    this.isVisible = true;
    this._ensureJellyRenderer();

    this.root.classList.remove('is-hidden');
    this.root.setAttribute('aria-hidden', 'false');
    if (this.scrollStage) this.scrollStage.scrollTop = 0;

    this.preload();
    this.jellyRenderer?.start();
    this.jellyRenderer?.resize();

    if (this._introTimeline) {
      this._introTimeline.kill();
      this._introTimeline = null;
    }

    const panel = this.root.querySelector('.af-elevator-panel');
    const sections = this.cardsGrid?.querySelectorAll('.af-floor-section') || [];

    if (immediate || this.reducedMotion) {
      gsap.set([panel, ...sections], { opacity: 1, x: 0, y: 0, scale: 1 });
      if (fromElevator) this.jellyRenderer?.pulseSpring(0.5);
      return;
    }

    const tl = gsap.timeline();
    this._introTimeline = tl;

    tl.fromTo(
      panel,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform' },
      0
    ).fromTo(
      sections[0] || [],
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.52, ease: 'power3.out', clearProps: 'transform' },
      0.08
    );

    if (fromElevator) {
      this.jellyRenderer?.pulseSpring(0.6);
    }
  }

  hide({ immediate = false } = {}) {
    this.isVisible = false;
    this.closeModal();
    this.jellyRenderer?.stop();

    if (!this.root) return;
    if (immediate || this.reducedMotion) {
      this.root.classList.add('is-hidden');
      this.root.setAttribute('aria-hidden', 'true');
      return;
    }

    gsap.to(this.root, {
      opacity: 0,
      duration: 0.25,
      ease: 'power2.inOut',
      onComplete: () => {
        this.root.classList.add('is-hidden');
        this.root.setAttribute('aria-hidden', 'true');
        gsap.set(this.root, { clearProps: 'opacity' });
      },
    });
  }

  dispose() {
    this._floorObserver?.disconnect();
    this._floorObserver = null;
    this.jellyRenderer?.dispose();
    this.jellyRenderer = null;
  }
}
