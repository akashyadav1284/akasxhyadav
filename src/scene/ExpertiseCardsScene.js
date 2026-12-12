import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Orchestrates the Lusion-inspired "WHAT I DO / AREA OF EXPERTISE" section:
 * - Solid #2028F5 background with flowing white curved ribbon behind cards and typography
 * - Receives handoff at 2.40s from The Ace Effect without overlapping animations
 * - Uses a sticky viewport stage + single master GSAP ScrollTrigger timeline (`scrub: 1.0`):
 *   0-20%  : Oversized AREA OF EXPERTISE heading visible; stacked cards enter from bottom
 *   20-40% : Heading moves smoothly upward and completely exits the viewport
 *   40-60% : Cards rise towards center and spread into a fan formation
 *   60-85% : Cards separate horizontally across viewport and flip sequentially 180° in 3D
 *   85-100%: All four cards settle upright and stationary at vertical center (>= 10vh bottom space)
 */
export class ExpertiseCardsScene {
  constructor({
    onReturnToAbout,
    onReturnHome,
    onEnterJournal,
    onReadyToPreload,
    reducedMotion = false,
  } = {}) {
    this.onReturnToAbout = onReturnToAbout;
    this.onReturnHome = onReturnHome;
    this.onEnterJournal = onEnterJournal;
    this.onReadyToPreload = onReadyToPreload;
    this.reducedMotion = reducedMotion;

    this.section = document.getElementById('expertise');
    this.scrollTrack = document.getElementById('exp-scroll-track');
    this.pinStage = document.getElementById('exp-pin-stage');
    this.navEl = this.section?.querySelector('.exp-nav');
    this.headlineWrap = document.getElementById('exp-headline-wrap');
    this.ribbonSvg = this.section?.querySelector('.exp-ribbon-svg');
    this.ribbonPath = document.getElementById('exp-ribbon-path');
    this.cardsStage = document.getElementById('exp-cards-stage');
    this.cards = Array.from(document.querySelectorAll('.exp-card'));
    this.cardInners = this.cards.map((c) => c.querySelector('.exp-card-inner'));

    this.toAboutBtn = document.getElementById('exp-to-about');
    this.toJournalBtn = document.getElementById('exp-to-journal');
    this.brandLink = this.section?.querySelector('.exp-brand');
    this.carPrevBtn = document.getElementById('exp-car-prev');
    this.carNextBtn = document.getElementById('exp-car-next');
    this.carDots = Array.from(document.querySelectorAll('[data-exp-dot]'));

    this.isActive = false;
    this._isAnimatingEntry = false;
    this._isMetamorphosing = false;
    this._entryTl = null;
    this._exitTl = null;
    this._mm = null;
    this._initialized = false;
    this._touchStartX = 0;
    this._touchStartY = 0;
    this._touchActive = false;
    this._carouselIndex = 0;
    this._cardFlipStates = this.cards.map(() => true);
    this._atTopSince = 0;
    this._atBottomSince = 0;
    this._restoreCooldownUntil = 0;

    this._bindControls();
  }

  _canTriggerMetamorphosis() {
    if (!this.isActive || this._isAnimatingEntry || this._isMetamorphosing || !this.section) {
      return false;
    }
    const now = performance.now();
    if (now < this._restoreCooldownUntil) return false;
    const maxScroll = Math.max(0, this.section.scrollHeight - this.section.clientHeight);
    const atBottom = maxScroll <= 2 || this.section.scrollTop >= maxScroll - 8;
    if (!atBottom) {
      this._atBottomSince = 0;
      return false;
    }
    if (this._atBottomSince === 0) {
      this._atBottomSince = now;
      return false;
    }
    return now - this._atBottomSince > 260;
  }

  _bindControls() {
    this._onToAbout = () => {
      if (!this._isAnimatingEntry && !this._isMetamorphosing) {
        this.onReturnToAbout?.();
      }
    };

    this._onToJournal = () => {
      if (!this._isAnimatingEntry && !this._isMetamorphosing) {
        this.onEnterJournal?.();
      }
    };

    this._onBrandClick = (e) => {
      e.preventDefault();
      if (!this._isAnimatingEntry && !this._isMetamorphosing) {
        this.onReturnHome?.();
      }
    };

    this._onScrollState = () => {
      if (!this.section) return;
      const now = performance.now();
      if (this.section.scrollTop <= 1) {
        if (this._atTopSince === 0) this._atTopSince = now;
      } else {
        this._atTopSince = 0;
      }

      const maxScroll = Math.max(0, this.section.scrollHeight - this.section.clientHeight);
      if (maxScroll <= 2 || this.section.scrollTop >= maxScroll - 8) {
        if (this._atBottomSince === 0) this._atBottomSince = now;
      } else {
        this._atBottomSince = 0;
      }
    };

    this._onWheel = (e) => {
      if (!this.isActive || this._isAnimatingEntry || this._isMetamorphosing || !this.section) return;
      const now = performance.now();
      if (
        this.section.scrollTop <= 1 &&
        this._atTopSince > 0 &&
        now - this._atTopSince > 220 &&
        e.deltaY < -28
      ) {
        this.onReturnToAbout?.();
      } else if (e.deltaY > 18 && this._canTriggerMetamorphosis()) {
        this.onEnterJournal?.();
      }
    };

    this._onTouchStart = (e) => {
      this._touchActive = Boolean(this.isActive && !this._isAnimatingEntry && !this._isMetamorphosing);
      this._touchStartX = e.touches[0]?.clientX || 0;
      this._touchStartY = e.touches[0]?.clientY || 0;
    };

    this._onTouchMove = (e) => {
      if (!this._touchActive || !this.isActive || this._isAnimatingEntry || this._isMetamorphosing || !this.section) return;
      const now = performance.now();
      const currentX = e.touches[0]?.clientX || 0;
      const currentY = e.touches[0]?.clientY || 0;
      const dx = Math.abs(currentX - this._touchStartX);
      const dy = Math.abs(currentY - this._touchStartY);

      // Preserve horizontal card carousel swiping without accidentally changing portfolio section
      if (dx > dy + 10) return;

      if (
        this.section.scrollTop <= 1 &&
        this._atTopSince > 0 &&
        now - this._atTopSince > 220 &&
        currentY - this._touchStartY > 42
      ) {
        this._touchActive = false;
        this.onReturnToAbout?.();
      } else if (this._touchStartY - currentY > 36 && this._canTriggerMetamorphosis()) {
        this._touchActive = false;
        this.onEnterJournal?.();
      }
    };

    this._onKeyDown = (e) => {
      if (!this.isActive || this._isAnimatingEntry || this._isMetamorphosing) return;
      if (e.key === 'Escape') {
        this.onReturnToAbout?.();
      } else if (['ArrowDown', 'PageDown', 'Space', ' '].includes(e.key)) {
        if (this._canTriggerMetamorphosis()) {
          this.onEnterJournal?.();
        }
      }
    };

    this.toAboutBtn?.addEventListener('click', this._onToAbout);
    this.toJournalBtn?.addEventListener('click', this._onToJournal);
    this.brandLink?.addEventListener('click', this._onBrandClick);
    this.section?.addEventListener('scroll', this._onScrollState, { passive: true });
    this.section?.addEventListener('wheel', this._onWheel, { passive: true });
    this.section?.addEventListener('touchstart', this._onTouchStart, { passive: true });
    this.section?.addEventListener('touchmove', this._onTouchMove, { passive: true });
    window.addEventListener('keydown', this._onKeyDown, { passive: true });

    // Responsive mobile/tablet carousel controls & touch tap-to-flip (< 1024px)
    this._onCarPrev = () => this._scrollToCarouselCard(this._carouselIndex - 1);
    this._onCarNext = () => this._scrollToCarouselCard(this._carouselIndex + 1);
    this.carPrevBtn?.addEventListener('click', this._onCarPrev);
    this.carNextBtn?.addEventListener('click', this._onCarNext);
    this.carDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.expDot || 0);
        this._scrollToCarouselCard(idx);
      });
    });

    this._onCarouselScroll = () => {
      if (!this.cardsStage || window.innerWidth >= 1024) return;
      const stageRect = this.cardsStage.getBoundingClientRect();
      const centerX = stageRect.left + stageRect.width * 0.5;
      let bestIdx = 0;
      let bestDist = Infinity;
      this.cards.forEach((card, idx) => {
        const r = card.getBoundingClientRect();
        const dist = Math.abs(r.left + r.width * 0.5 - centerX);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      this._updateCarouselDots(bestIdx);
    };
    this.cardsStage?.addEventListener('scroll', this._onCarouselScroll, { passive: true });

    this.cards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        if (window.innerWidth >= 1024 || !this.isActive || this._isMetamorphosing) return;
        this._cardFlipStates[idx] = !this._cardFlipStates[idx];
        const targetRot = this._cardFlipStates[idx] ? 180 : 0;
        gsap.to(this.cardInners[idx], {
          rotateY: targetRot,
          duration: 0.45,
          ease: 'power2.inOut',
        });
      });
    });
  }

  _updateCarouselDots(activeIdx) {
    this._carouselIndex = Math.max(0, Math.min(this.cards.length - 1, activeIdx));
    this.carDots.forEach((dot, idx) => {
      const active = idx === this._carouselIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  }

  _scrollToCarouselCard(targetIdx) {
    if (!this.cardsStage || this.cards.length === 0) return;
    const clamped = (targetIdx + this.cards.length) % this.cards.length;
    const targetCard = this.cards[clamped];
    if (!targetCard) return;
    const left = targetCard.offsetLeft - (this.cardsStage.clientWidth - targetCard.clientWidth) * 0.5;
    this.cardsStage.scrollTo({ left: Math.max(0, left), behavior: this.reducedMotion ? 'auto' : 'smooth' });
    this._updateCarouselDots(clamped);
  }

  _getStageMetrics() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cardEl = this.cards[0];
    const cardW = cardEl?.offsetWidth || Math.min(258, vw * 0.188, vh * 0.39);
    const cardH = cardEl?.offsetHeight || cardW * 1.45;
    const navH = this.navEl?.offsetHeight || 82;

    // Keep settled cards vertically centered with >= 10vh bottom breathing room and header clearance
    const safeTop = navH + vh * 0.03;
    const safeBottom = vh * 0.9;
    const targetCenter = (safeTop + safeBottom) * 0.5;
    const minY = safeTop + cardH * 0.5 - vh * 0.5;
    const maxY = safeBottom - cardH * 0.5 - vh * 0.5;
    const settledY = Math.max(minY, Math.min(maxY, targetCenter - vh * 0.5));

    // Equal horizontal spacing across viewport without clipping
    const maxSpan = Math.min(vw * 0.9, 1280);
    const gap = Math.max(14, Math.min(44, (maxSpan - cardW * 4) / 3));
    const spreadStep = cardW + gap;
    const fanStep = Math.min(cardW * 0.44, vw * 0.085, 118);

    const bottomEntryY = vh * 0.34;
    const deckRiseY = vh * 0.18;

    return {
      vw,
      vh,
      cardW,
      cardH,
      navH,
      settledY,
      spreadStep,
      fanStep,
      bottomEntryY,
      deckRiseY,
    };
  }

  _applyReducedMotionLayout() {
    const m = this._getStageMetrics();
    gsap.set(this.headlineWrap, { y: -m.vh * 0.8, opacity: 0, clearProps: 'scale' });
    if (this.navEl) gsap.set(this.navEl, { opacity: 1, y: 0 });
    if (this.ribbonSvg) gsap.set(this.ribbonSvg, { y: 0, opacity: 1 });
    if (this.ribbonPath) {
      gsap.set(this.ribbonPath, { strokeDasharray: 'none', strokeDashoffset: 0, opacity: 1 });
    }
    if (window.innerWidth >= 1024) {
      gsap.set(this.cards, {
        xPercent: -50,
        yPercent: -50,
        x: (i) => [-1.5, -0.5, 0.5, 1.5][i] * m.spreadStep,
        y: m.settledY,
        rotation: 0,
        scale: 1,
        opacity: 1,
        zIndex: (i) => 4 - i,
      });
    } else {
      gsap.set(this.cards, { clearProps: 'all', opacity: 1 });
    }
    gsap.set(this.cardInners, { rotateY: 180, scale: 1 });
  }

  /**
   * 2.40s -> 3.00s phase of The Ace Effect:
   * - Card 0 zooms back from viewport-filling #2028F5 into the 0% stacked position
   * - Cards 1-3 emerge behind it into the bottom deck
   * - Reveals AREA OF EXPERTISE heading and flowing white ribbon
   * - Hands off seamlessly to the exact 0% keyframe of the master ScrollTrigger timeline
   */
  playEntryFromAce(onComplete) {
    if (!this.section || !this.pinStage) {
      onComplete?.();
      return;
    }

    this._entryTl?.kill();
    this._mm?.revert();
    this._initialized = false;
    this._isAnimatingEntry = true;
    this.isActive = true;

    this.section.classList.remove('is-hidden');
    this.section.classList.add('is-entering');
    this.section.scrollTop = 0;
    this._atTopSince = performance.now();

    if (this.reducedMotion) {
      this.section.classList.remove('is-entering');
      this._applyReducedMotionLayout();
      this._isAnimatingEntry = false;
      this._initialized = true;
      onComplete?.();
      return;
    }

    const isDesktop = window.innerWidth >= 1024;
    const totalLen = this.ribbonPath ? this.ribbonPath.getTotalLength() : 2200;

    if (isDesktop) {
      const m = this._getStageMetrics();
      const stackX = [-12, -4, 4, 12];
      const stackRot = [-3.2, -1, 1, 3.2];

      gsap.set(this.headlineWrap, { y: -28, opacity: 0, scale: 0.96 });
      if (this.navEl) gsap.set(this.navEl, { opacity: 0, y: -10 });
      if (this.ribbonSvg) gsap.set(this.ribbonSvg, { y: 18, opacity: 1 });

      if (this.ribbonPath) {
        gsap.set(this.ribbonPath, {
          strokeDasharray: totalLen,
          strokeDashoffset: totalLen,
          opacity: 1,
        });
      }

      gsap.set(this.cardInners, { rotateY: 0, scale: 1, transformOrigin: '50% 50%' });

      // Lead card begins scaled over viewport from #2028F5 Ace transition
      gsap.set(this.cards[0], {
        xPercent: -50,
        yPercent: -50,
        transformOrigin: '50% 50%',
        x: 0,
        y: 0,
        scale: 3.4,
        rotation: 0,
        zIndex: 5,
        opacity: 1,
      });

      // Cards 1-3 wait tucked behind Card 0 to fan into the 0% bottom stack
      for (let i = 1; i < this.cards.length; i++) {
        gsap.set(this.cards[i], {
          xPercent: -50,
          yPercent: -50,
          transformOrigin: '50% 50%',
          x: 0,
          y: m.bottomEntryY * 1.15,
          scale: 0.8,
          rotation: 0,
          zIndex: 4 - i,
          opacity: 0,
        });
      }

      this._entryTl = gsap.timeline({
        onComplete: () => {
          this.cards.forEach((c, idx) => {
            c.style.zIndex = String(4 - idx);
          });
          this.section.classList.remove('is-entering');
          this.section.scrollTop = 0;
          this._atTopSince = performance.now();
          this._isAnimatingEntry = false;
          this.activate();
          onComplete?.();
        },
      });

      this._entryTl
        .to(
          this.cards[0],
          {
            x: stackX[0],
            y: m.bottomEntryY,
            scale: 1,
            rotation: stackRot[0],
            duration: 0.56,
            ease: 'power3.out',
          },
          0
        )
        .to(
          this.cards.slice(1),
          {
            x: (idx) => stackX[idx + 1],
            y: m.bottomEntryY,
            scale: 1,
            rotation: (idx) => stackRot[idx + 1],
            opacity: 1,
            duration: 0.5,
            stagger: 0.045,
            ease: 'power3.out',
          },
          0.08
        )
        .to(
          this.headlineWrap,
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.48,
            ease: 'power2.out',
          },
          0.1
        )
        .to(
          this.ribbonPath,
          {
            strokeDashoffset: totalLen * 0.72,
            duration: 0.54,
            ease: 'power2.out',
          },
          0.04
        );

      if (this.navEl) {
        this._entryTl.to(this.navEl, { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' }, 0.14);
      }
    } else {
      gsap.set([this.headlineWrap, this.navEl, this.cards], { opacity: 0, y: 20 });
      this._cardFlipStates = this.cards.map(() => true);
      gsap.set(this.cardInners, { rotateY: 180, scale: 1, transformOrigin: '50% 50%' });
      this._entryTl = gsap.timeline({
        onComplete: () => {
          this.section.classList.remove('is-entering');
          this.section.scrollTop = 0;
          this._atTopSince = performance.now();
          this._isAnimatingEntry = false;
          this.activate();
          onComplete?.();
        },
      });
      this._entryTl.to([this.navEl, this.headlineWrap, ...this.cards], {
        opacity: 1,
        y: 0,
        duration: 0.48,
        stagger: 0.05,
        ease: 'power2.out',
      });
    }
  }

  hideForAquarium() {
    this.isActive = false;
    this._isAnimatingEntry = false;
    this._isMetamorphosing = false;
    this._atTopSince = 0;
    this._atBottomSince = 0;
    this._entryTl?.kill();
    this._exitTl?.kill();
    this._mm?.revert();
    this._initialized = false;
    if (this.section) {
      this.section.style.backgroundColor = '';
      this.section.style.overflowY = '';
    }
    if (this.pinStage) this.pinStage.style.backgroundColor = '';
    this.section?.classList.add('is-hidden');
    this.section?.classList.remove('is-entering');
  }

  /**
   * Captures live screen positions and rotations of the four expertise cards and white ribbon
   * so the unified 6-second Three.js + GSAP master timeline takes over with zero frame jump.
   */
  captureTransitionSnapshot() {
    if (!this.section) return null;
    this.isActive = false;
    this._isMetamorphosing = true;
    this._atBottomSince = 0;
    this._entryTl?.kill();
    this._exitTl?.kill();
    gsap.killTweensOf([
      this.headlineWrap,
      this.navEl,
      this.ribbonSvg,
      this.ribbonPath,
      ...this.cards,
      ...this.cardInners,
    ]);
    this.section.style.overflowY = 'hidden';

    const snapshots = this.cards.map((card, idx) => {
      const rawRotY = Number(gsap.getProperty(this.cardInners[idx], 'rotateY')) || 0;
      const normRotY = ((rawRotY % 360) + 360) % 360;
      return {
        index: idx,
        el: card,
        rect: card.getBoundingClientRect(),
        rotation: Number(gsap.getProperty(card, 'rotation')) || 0,
        rotateY: normRotY,
        opacity: Number(gsap.getProperty(card, 'opacity') ?? 1),
        zIndex: Number(getComputedStyle(card).zIndex) || (4 - idx),
      };
    });

    const ribbonTotalLen = this.ribbonPath ? this.ribbonPath.getTotalLength() : 2200;
    const rawDash = this.ribbonPath ? gsap.getProperty(this.ribbonPath, 'strokeDashoffset') : 0;
    const ribbonDashOffset = Number.isFinite(Number(rawDash)) ? Number(rawDash) : 0;
    const ribbonStyle = this.ribbonPath ? getComputedStyle(this.ribbonPath) : null;

    // Kill active ScrollTrigger scrub instances for this scroller AFTER snapshot capture
    // so residual scrub ticks cannot fight the transition.
    ScrollTrigger.getAll().forEach((st) => {
      if (st.vars?.scroller === this.section) {
        st.kill(false);
      }
    });

    return {
      vw: window.innerWidth,
      vh: window.innerHeight,
      cardElements: this.cards,
      cards: snapshots,
      navEl: this.navEl,
      navRect: this.navEl?.getBoundingClientRect() || null,
      navOpacity: this.navEl ? Number(gsap.getProperty(this.navEl, 'opacity') ?? 1) : 0,
      headlineWrap: this.headlineWrap,
      headlineRect: this.headlineWrap?.getBoundingClientRect() || null,
      headlineOpacity: this.headlineWrap ? Number(gsap.getProperty(this.headlineWrap, 'opacity') ?? 0) : 0,
      ribbonSvg: this.ribbonSvg,
      ribbonRect: this.ribbonSvg?.getBoundingClientRect() || null,
      ribbonOpacity: this.ribbonSvg ? Number(gsap.getProperty(this.ribbonSvg, 'opacity') ?? 1) : 0,
      ribbonPath: this.ribbonPath,
      ribbonPathD: this.ribbonPath?.getAttribute('d') || '',
      ribbonStrokeWidth: parseFloat(ribbonStyle?.strokeWidth) || 70,
      ribbonTotalLen,
      ribbonDashOffset,
    };
  }

  hideCardsForThreeTakeover() {
    if (this.cardsStage) {
      this.cardsStage.style.opacity = '0';
      this.cardsStage.style.pointerEvents = 'none';
    }
  }

  pauseForJournal() {
    this.isActive = false;
    this._isAnimatingEntry = false;
    this._isMetamorphosing = false;
    this._atBottomSince = 0;
    if (this.section) {
      this.section.style.overflowY = '';
    }
    this.section?.classList.add('is-hidden');
  }

  restoreFromJournal() {
    if (!this.section) return;
    this._exitTl?.kill();
    this._isMetamorphosing = false;
    this._mm?.revert();
    this._initialized = false;

    this.section.style.backgroundColor = '';
    this.section.style.overflowY = '';
    if (this.pinStage) this.pinStage.style.backgroundColor = '';
    if (this.navEl) gsap.set(this.navEl, { clearProps: 'transform,opacity', opacity: 1, y: 0 });
    if (this.headlineWrap) gsap.set(this.headlineWrap, { clearProps: 'transform,opacity' });
    if (this.ribbonSvg) gsap.set(this.ribbonSvg, { opacity: 1 });
    if (this.ribbonPath) {
      gsap.set(this.ribbonPath, { strokeDasharray: 'none', strokeDashoffset: 0, opacity: 1 });
    }
    if (this.cardsStage) {
      this.cardsStage.style.opacity = '1';
      this.cardsStage.style.pointerEvents = '';
    }

    this.cards.forEach((c, idx) => {
      c.style.opacity = '1';
      c.style.zIndex = String(4 - idx);
      gsap.set(c, { rotateX: 0 });
    });

    this.section.classList.remove('is-hidden', 'is-entering');
    this.isActive = true;
    this._atTopSince = 0;
    this._atBottomSince = 0;
    this._touchActive = false;
    this._restoreCooldownUntil = performance.now() + 750;
    this.activate();
    const maxScroll = Math.max(0, this.section.scrollHeight - this.section.clientHeight);
    if (maxScroll > 0) {
      this.section.scrollTop = Math.round(maxScroll * 0.96);
    }
    ScrollTrigger.refresh(true);
    requestAnimationFrame(() => {
      const mScroll = Math.max(0, this.section.scrollHeight - this.section.clientHeight);
      if (mScroll > 0 && Math.abs(this.section.scrollTop - Math.round(mScroll * 0.96)) > 4) {
        this.section.scrollTop = Math.round(mScroll * 0.96);
      }
      ScrollTrigger.refresh();
    });
  }

  activate() {
    if (!this.section || !this.pinStage || !this.scrollTrack) return;

    if (!this._initialized) {
      this._initialized = true;
      this._setupScrollAnimations();
    }

    // Quietly warm up Journal textures & shader compilation while user explores What I Do
    this.onReadyToPreload?.();

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }

  refresh() {
    if (this._initialized && this.isActive && !this._isAnimatingEntry) {
      ScrollTrigger.refresh();
    }
  }

  _setupScrollAnimations() {
    if (this.reducedMotion) {
      this._applyReducedMotionLayout();
      return;
    }

    const totalLen = this.ribbonPath ? this.ribbonPath.getTotalLength() : 2200;
    this._mm = gsap.matchMedia();

    // DESKTOP & LAPTOP (>= 1024px): Sticky stage + single master ScrollTrigger timeline (scrub: 1.0)
    this._mm.add('(min-width: 1024px)', () => {
      const stackX = [-12, -4, 4, 12];
      const stackRot = [-3.2, -1, 1, 3.2];

      gsap.set(this.headlineWrap, { y: 0, opacity: 1, scale: 1 });
      if (this.ribbonSvg) gsap.set(this.ribbonSvg, { y: 18, opacity: 1 });
      if (this.ribbonPath) {
        gsap.set(this.ribbonPath, {
          strokeDasharray: totalLen,
          strokeDashoffset: totalLen * 0.72,
          opacity: 1,
        });
      }

      gsap.set(this.cards, {
        xPercent: -50,
        yPercent: -50,
        transformOrigin: '50% 50%',
        x: (i) => stackX[i],
        y: () => this._getStageMetrics().bottomEntryY,
        rotation: (i) => stackRot[i],
        scale: 1,
        opacity: 1,
        zIndex: (i) => 4 - i,
      });

      gsap.set(this.cardInners, {
        rotateY: 0,
        scale: 1,
        transformOrigin: '50% 50%',
      });

      const tl = gsap.timeline({
        defaults: { overwrite: 'auto' },
        scrollTrigger: {
          trigger: this.scrollTrack,
          scroller: this.section,
          pin: false,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.0,
          invalidateOnRefresh: true,
        },
      });

      // 0–20%: AREA OF EXPERTISE visible; stacked playing cards enter from the bottom
      tl.to(
        this.cards,
        {
          y: () => this._getStageMetrics().deckRiseY,
          duration: 0.2,
          ease: 'sine.out',
        },
        0
      )
        .to(
          this.headlineWrap,
          {
            y: () => -this._getStageMetrics().vh * 0.03,
            duration: 0.2,
            ease: 'sine.out',
          },
          0
        )
        .to(
          this.ribbonPath,
          {
            strokeDashoffset: totalLen * 0.48,
            duration: 0.2,
            ease: 'none',
          },
          0
        );

      // 20–40%: Heading smoothly moves upwards and completely exits the viewport
      tl.to(
        this.headlineWrap,
        {
          y: () => -(this.headlineWrap.offsetTop + this.headlineWrap.offsetHeight + 48),
          opacity: 0,
          duration: 0.2,
          ease: 'power2.inOut',
        },
        0.2
      )
        .to(
          this.cards,
          {
            y: () => {
              const m = this._getStageMetrics();
              return m.settledY + m.vh * 0.08;
            },
            duration: 0.2,
            ease: 'sine.inOut',
          },
          0.2
        )
        .to(
          this.ribbonPath,
          {
            strokeDashoffset: totalLen * 0.22,
            duration: 0.2,
            ease: 'none',
          },
          0.2
        );

      // 40–60%: Cards rise towards the centre and spread into a fan formation
      tl.to(
        this.cards,
        {
          x: (i) => [-1.28, -0.43, 0.43, 1.28][i] * this._getStageMetrics().fanStep,
          y: (i) => this._getStageMetrics().settledY + [22, -6, -6, 22][i],
          rotation: (i) => [-11, -3.5, 3.5, 11][i],
          duration: 0.2,
          ease: 'sine.inOut',
        },
        0.4
      )
        .to(
          this.ribbonPath,
          {
            strokeDashoffset: 0,
            duration: 0.2,
            ease: 'power1.out',
          },
          0.4
        )
        .to(
          this.ribbonSvg,
          {
            y: -10,
            duration: 0.45,
            ease: 'sine.inOut',
          },
          0.4
        );

      // 60–85%: Cards separate evenly and sequentially flip 180 degrees in 3D
      tl.to(
        this.cards,
        {
          x: (i) => [-1.5, -0.5, 0.5, 1.5][i] * this._getStageMetrics().spreadStep,
          y: () => this._getStageMetrics().settledY,
          rotation: 0,
          duration: 0.14,
          ease: 'power2.inOut',
        },
        0.6
      );

      this.cardInners.forEach((inner, i) => {
        tl.to(
          inner,
          {
            rotateY: 180,
            duration: 0.075,
            ease: 'power2.inOut',
          },
          0.685 + i * 0.03
        );
      });

      // 85–100%: Cards remain upright and completely stationary at the vertical center
      tl.to({}, { duration: 0.15 }, 0.85);
    });

    // TABLET & MOBILE (< 1024px): Swipeable cards flipped open immediately for crisp readability & tap-to-flip
    this._mm.add('(max-width: 1023px)', () => {
      gsap.set([this.headlineWrap, this.ribbonSvg, this.cards], {
        clearProps: 'x,y,xPercent,yPercent,rotation,scale,zIndex,opacity',
      });
      this._cardFlipStates = this.cards.map(() => true);
      gsap.set(this.cardInners, { rotateY: 180, scale: 1, transformOrigin: '50% 50%' });

      if (this.ribbonPath) {
        gsap.set(this.ribbonPath, { strokeDasharray: 'none', strokeDashoffset: 0 });
      }
      this._updateCarouselDots(0);
    });
  }

  dispose() {
    this._entryTl?.kill();
    this._exitTl?.kill();
    this._mm?.revert();
    this.toAboutBtn?.removeEventListener('click', this._onToAbout);
    this.toJournalBtn?.removeEventListener('click', this._onToJournal);
    this.brandLink?.removeEventListener('click', this._onBrandClick);
    this.section?.removeEventListener('scroll', this._onScrollState);
    this.section?.removeEventListener('wheel', this._onWheel);
    this.section?.removeEventListener('touchstart', this._onTouchStart);
    this.section?.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('keydown', this._onKeyDown);
  }
}
