/**
 * Centralized Portfolio Navigation & Continuous Scroll-Boundary Controller.
 * Connects all navbar links (Home, About, Skills, Projects, Coding Profiles,
 * Achievements, Contact, Resume) to their custom cinematic scenes and
 * coordinates seamless wheel/touch boundary transitions without leftover momentum skips.
 */
export class PortfolioNavigator {
  constructor({ interface03, aboutMuseum, scrollLock } = {}) {
    this.interface03 = interface03;
    this.aboutMuseum = aboutMuseum;
    this.scrollLock = scrollLock;

    this.activeSection = 'home';
    this._lastBoundaryTrigger = 0;
    this._touchStartY = 0;

    this._bindNavbarLinks();
    this._bindGlobalScrollBoundaries();
  }

  setActiveSection(sectionKey) {
    this.activeSection = sectionKey;
    document.querySelectorAll('.i3-nav-links a[data-nav-target]').forEach((link) => {
      const isMatch = link.dataset.navTarget === sectionKey;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  async navigateTo(target) {
    if (!target || this.scrollLock?.isLocked) return;
    if (target === 'resume') return; // Opens /assets/resume.pdf natively

    this.setActiveSection(target);

    const urlMap = {
      home: '/',
      about: '/#about',
      skills: '/?section=expertise',
      projects: '/?section=project-journal',
      coding: '/?section=coding-city',
      achievements: '/?section=achievement-floor',
      contact: '/?section=achievement-floor',
    };
    if (urlMap[target] && window.history?.replaceState) {
      window.history.replaceState(null, '', urlMap[target]);
    }

    if (target === 'home') {
      this.aboutMuseum?.exitToHero?.();
      return;
    }

    // Ensure Interface 03 is hidden cleanly when jumping to any downstream section
    const i3 = document.getElementById('interface-03');
    if (i3) {
      i3.classList.add('is-hidden');
      i3.classList.remove('is-active');
      i3.style.display = 'none';
      i3.setAttribute('aria-hidden', 'true');
      this.interface03?.pause?.();
    }

    if (target === 'about') {
      this.aboutMuseum?.showAboutOnly?.();
      return;
    }
    if (target === 'skills') {
      await this.aboutMuseum?.jumpToExpertise?.();
      return;
    }
    if (target === 'projects') {
      await this.aboutMuseum?.jumpToProjects?.();
      return;
    }
    if (target === 'coding') {
      await this.aboutMuseum?.jumpToCodingCity?.();
      return;
    }
    if (target === 'achievements' || target === 'contact') {
      await this.aboutMuseum?.jumpToAchievementFloor?.();
    }
  }

  _bindNavbarLinks() {
    document.addEventListener('click', (e) => {
      const link = e.target?.closest?.('[data-nav-target], .i3-monogram');
      if (!link) return;
      const target = link.classList.contains('i3-monogram') ? 'home' : link.dataset.navTarget;
      if (!target) return;
      e.preventDefault();
      this.navigateTo(target);
    });
  }

  _canTriggerBoundary() {
    const now = performance.now();
    if (now - this._lastBoundaryTrigger < 1400) return false;
    if (this.scrollLock?.isLocked || this.aboutMuseum?._isTransitioning) return false;
    this._lastBoundaryTrigger = now;
    return true;
  }

  _bindGlobalScrollBoundaries() {
    window.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaY) < 18) return;

        // Coding City -> Achievement Floor (forward) or Project Journal (reverse)
        if (this.aboutMuseum?._isCodingCityActive) {
          const cityDrawerOpen = document.querySelector('.cc-drawer.is-open, .cc-modal:not(.is-hidden)');
          if (cityDrawerOpen) return;
          if (!this._canTriggerBoundary()) return;
          if (e.deltaY > 0) {
            this.aboutMuseum.enterAchievementFloorFromCity();
          } else {
            this.aboutMuseum.returnFromCodingCity();
          }
          return;
        }

        // Achievement Floor -> Coding City (reverse when scrolled to very top)
        if (this.aboutMuseum?._isAchievementActive && e.deltaY < 0) {
          const stage = document.getElementById('af-scroll-stage');
          const modalOpen = !document.getElementById('af-modal')?.classList.contains('is-hidden');
          if (modalOpen) return;
          if (stage && stage.scrollTop <= 2 && this._canTriggerBoundary()) {
            this.aboutMuseum.returnFromAchievementFloor();
          }
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'touchstart',
      (e) => {
        this._touchStartY = e.changedTouches[0]?.clientY || 0;
      },
      { passive: true }
    );

    window.addEventListener(
      'touchend',
      (e) => {
        const dy = (e.changedTouches[0]?.clientY || 0) - this._touchStartY;
        if (Math.abs(dy) < 55) return;

        if (this.aboutMuseum?._isCodingCityActive) {
          const cityDrawerOpen = document.querySelector('.cc-drawer.is-open, .cc-modal:not(.is-hidden)');
          if (cityDrawerOpen) return;
          if (!this._canTriggerBoundary()) return;
          if (dy < 0) {
            this.aboutMuseum.enterAchievementFloorFromCity();
          } else {
            this.aboutMuseum.returnFromCodingCity();
          }
          return;
        }

        if (this.aboutMuseum?._isAchievementActive && dy > 0) {
          const stage = document.getElementById('af-scroll-stage');
          const modalOpen = !document.getElementById('af-modal')?.classList.contains('is-hidden');
          if (modalOpen) return;
          if (stage && stage.scrollTop <= 2 && this._canTriggerBoundary()) {
            this.aboutMuseum.returnFromAchievementFloor();
          }
        }
      },
      { passive: true }
    );
  }
}
