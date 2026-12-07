const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Space',
  ' ',
  'Home',
  'End',
]);

/**
 * Enforces mandatory scroll-lock across wheel, touch, and keyboard inputs
 * until the reveal animation completes.
 */
export class ScrollLockController {
  constructor() {
    this._locked = true;
    this._onWheel = this._prevent.bind(this);
    this._onTouchMove = this._prevent.bind(this);
    this._onKeyDown = this._handleKeyDown.bind(this);

    this.lock();
  }

  get isLocked() {
    return this._locked;
  }

  lock() {
    this._locked = true;
    document.body.classList.add('scroll-locked');
    window.addEventListener('wheel', this._onWheel, { passive: false });
    window.addEventListener('touchmove', this._onTouchMove, { passive: false });
    window.addEventListener('keydown', this._onKeyDown, { passive: false });
  }

  unlock() {
    this._locked = false;
    document.body.classList.remove('scroll-locked');
    window.removeEventListener('wheel', this._onWheel);
    window.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('keydown', this._onKeyDown);
  }

  _prevent(event) {
    if (this._locked) {
      event.preventDefault();
    }
  }

  _handleKeyDown(event) {
    if (this._locked && SCROLL_KEYS.has(event.key)) {
      event.preventDefault();
    }
  }

  dispose() {
    this.unlock();
  }
}
