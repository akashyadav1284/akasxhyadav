import gsap from 'gsap';
import { elevatorAudio } from '../utils/elevatorAudio.js';

/**
 * 4-second Giant Champagne-Gold Elevator Doors cinematic transition:
 *   05 / CODING CITY  <->  06 / ACHIEVEMENT FLOOR
 */
export class ElevatorTransition {
  constructor() {
    this.rootEl = document.getElementById('elevator-transition');
    this.portalFrame = document.getElementById('elv-portal-frame');
    this.leftDoor = document.getElementById('elv-door-left');
    this.rightDoor = document.getElementById('elv-door-right');
    this.floorNumEl = document.getElementById('elv-floor-num');
    this.floorNameEl = document.getElementById('elv-floor-name');
    this.dirArrowEl = document.getElementById('elv-dir-arrow');
    this.chimeDot = document.getElementById('elv-chime-dot');
    this.dialPlate = this.rootEl?.querySelector('.elv-dial-plate') || null;
    this.sconceLeft = this.rootEl?.querySelector('.elv-sconce--left') || null;
    this.sconceRight = this.rootEl?.querySelector('.elv-sconce--right') || null;

    this._timeline = null;
    this._isRunning = false;
  }

  _setDial({ num, name, arrow, arrived = false }) {
    if (this.floorNumEl) this.floorNumEl.textContent = num;
    if (this.floorNameEl) this.floorNameEl.textContent = name;
    if (this.dirArrowEl) this.dirArrowEl.textContent = arrow;
    if (this.chimeDot) {
      this.chimeDot.classList.toggle('is-lit', arrived);
    }
  }

  playTransition({
    direction = 'forward',
    codingCityScene,
    achievementScene,
    scrollLock,
    reducedMotion = false,
    onComplete,
  }) {
    if (this._isRunning) return;
    this._isRunning = true;

    const isForward = direction === 'forward';
    scrollLock?.lock();

    if (!this.rootEl || !this.leftDoor || !this.rightDoor || reducedMotion) {
      if (isForward) {
        codingCityScene?.hide?.({ immediate: true });
        achievementScene?.show?.({ immediate: true, fromElevator: false });
      } else {
        achievementScene?.hide?.({ immediate: true });
        codingCityScene?.show?.({ fromElevator: false });
      }
      this.reset();
      scrollLock?.unlock();
      this._isRunning = false;
      onComplete?.();
      return;
    }

    const fromStageEl = document.getElementById(isForward ? 'coding-city-stage' : 'achievement-floor');
    const fromNavEl = fromStageEl?.querySelector(isForward ? '.cc-topbar, .cc-nav-bar' : '.af-topbar');

    // Preload destination behind the scenes while keeping it completely hidden
    if (isForward) {
      achievementScene?.preload?.();
    } else {
      codingCityScene?.preload?.();
    }

    this.rootEl.classList.remove('is-hidden');
    this.rootEl.setAttribute('aria-hidden', 'false');
    this.rootEl.style.pointerEvents = 'all';

    gsap.killTweensOf([
      this.leftDoor,
      this.rightDoor,
      this.portalFrame,
      this.dialPlate,
      this.floorNumEl,
      this.floorNameEl,
      this.sconceLeft,
      this.sconceRight,
      fromStageEl,
      fromNavEl,
    ]);

    gsap.set(this.leftDoor, { xPercent: -104, y: 0 });
    gsap.set(this.rightDoor, { xPercent: 104, y: 0 });
    gsap.set(this.portalFrame, { opacity: 0, scale: 1.03 });
    gsap.set(this.dialPlate, { opacity: 0, y: -12 });
    gsap.set(this.floorNumEl, { y: 0, opacity: 1 });
    gsap.set([this.sconceLeft, this.sconceRight], { opacity: 0 });

    this._setDial({
      num: isForward ? '05' : '06',
      name: isForward ? 'CODING CITY' : 'ACHIEVEMENT FLOOR',
      arrow: isForward ? '▲' : '▼',
      arrived: false,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        this.reset();
        scrollLock?.unlock();
        this._isRunning = false;
        onComplete?.();
      },
    });
    this._timeline = tl;

    // 0.0 - 0.5s: Current section gently zooms toward centre while nav controls disappear
    if (fromStageEl) {
      tl.to(fromStageEl, {
        scale: 1.035,
        duration: 0.5,
        ease: 'power2.inOut',
      }, 0);
    }
    if (fromNavEl) {
      tl.to(fromNavEl, {
        opacity: 0,
        duration: 0.35,
        ease: 'power2.out',
      }, 0);
    }

    // 0.5 - 1.5s: Massive champagne-gold brushed-metal doors slide in from opposite sides
    tl.to(this.portalFrame, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, 0.45)
      .to([this.sconceLeft, this.sconceRight], { opacity: 0.95, duration: 0.45, ease: 'power2.out' }, 0.45)
      .to(
        this.leftDoor,
        {
          xPercent: 0,
          duration: 1.0,
          ease: 'power3.inOut',
          onStart: () => elevatorAudio.playRelayClick(),
        },
        0.5
      )
      .to(this.rightDoor, { xPercent: 0, duration: 1.0, ease: 'power3.inOut' }, 0.5)
      .to(this.dialPlate, { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' }, 1.05)

      // 1.5 - 2.5s: Behind closed doors -> swap interfaces cleanly, subtle vertical cab motion & 05 <-> 06 flip
      .add(() => {
        if (isForward) {
          codingCityScene?.hide?.({ immediate: true });
          achievementScene?.show?.({ immediate: true, fromElevator: true });
        } else {
          achievementScene?.hide?.({ immediate: true });
          codingCityScene?.show?.({ fromElevator: true });
        }
        if (fromStageEl) gsap.set(fromStageEl, { clearProps: 'transform' });
        if (fromNavEl) gsap.set(fromNavEl, { clearProps: 'opacity' });
      }, 1.58)
      .to([this.leftDoor, this.rightDoor], {
        y: isForward ? -7 : 7,
        duration: 0.32,
        ease: 'sine.inOut',
      }, 1.62)
      .to(this.floorNumEl, {
        y: isForward ? -14 : 14,
        opacity: 0.2,
        duration: 0.14,
        ease: 'power2.in',
      }, 1.78)
      .add(() => {
        this._setDial({
          num: isForward ? '06' : '05',
          name: isForward ? 'ACHIEVEMENT FLOOR' : 'CODING CITY',
          arrow: isForward ? '▲' : '▼',
          arrived: true,
        });
        elevatorAudio.playArriveChime(isForward ? 'up' : 'down');
      }, 1.94)
      .fromTo(
        this.floorNumEl,
        { y: isForward ? 14 : -14, opacity: 0.2 },
        { y: 0, opacity: 1, duration: 0.28, ease: 'back.out(1.6)' },
        1.96
      )
      .to([this.leftDoor, this.rightDoor], {
        y: 0,
        duration: 0.28,
        ease: 'power2.out',
      }, 2.15)

      // 2.5 - 3.8s: Doors slowly open, revealing the complete destination interface
      .add(() => {
        if (this.rootEl) this.rootEl.style.pointerEvents = 'none';
      }, 2.5)
      .to(this.leftDoor, { xPercent: -105, duration: 1.3, ease: 'power3.inOut' }, 2.5)
      .to(this.rightDoor, { xPercent: 105, duration: 1.3, ease: 'power3.inOut' }, 2.5)

      // 3.8 - 4.0s: Indicator & frame exit completely, normal scrolling resumes
      .to(this.dialPlate, { opacity: 0, y: -10, duration: 0.2, ease: 'power2.in' }, 3.75)
      .to([this.portalFrame, this.sconceLeft, this.sconceRight], {
        opacity: 0,
        duration: 0.2,
        ease: 'power2.out',
      }, 3.8);
  }

  reset() {
    if (this._timeline) {
      this._timeline.kill();
      this._timeline = null;
    }
    this._isRunning = false;
    if (this.rootEl) {
      this.rootEl.classList.add('is-hidden');
      this.rootEl.setAttribute('aria-hidden', 'true');
      this.rootEl.style.pointerEvents = '';
    }
    if (this.leftDoor) gsap.set(this.leftDoor, { clearProps: 'transform' });
    if (this.rightDoor) gsap.set(this.rightDoor, { clearProps: 'transform' });
    if (this.portalFrame) gsap.set(this.portalFrame, { clearProps: 'all' });
    if (this.dialPlate) gsap.set(this.dialPlate, { clearProps: 'all' });
    if (this.floorNumEl) gsap.set(this.floorNumEl, { clearProps: 'all' });
  }
}
