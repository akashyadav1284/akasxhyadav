/**
 * Tracks smoothed cursor coordinates in NDC [-1, 1] for GPU particle scattering.
 * No rotation, no camera movement, no lighting movement.
 */
export class CursorTracker {
  constructor() {
    this.targetX = 0;
    this.targetY = 0;
    this.currentX = 0;
    this.currentY = 0;
    this.enabled = false;
    this.pointerInside = false;
    this.scatterStrength = 0;

    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerLeave = () => {
      this.pointerInside = false;
    };

    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    document.addEventListener('pointerleave', this._onPointerLeave, { passive: true });
  }

  _handlePointerMove(e) {
    if (!this.enabled) return;
    this.pointerInside = true;
    this.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    this.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
  }

  disableAndRestore() {
    this.enabled = false;
    this.pointerInside = false;
  }

  update(dt) {
    const posLerp = 1 - Math.exp(-10.0 * dt);
    this.currentX += (this.targetX - this.currentX) * posLerp;
    this.currentY += (this.targetY - this.currentY) * posLerp;

    // Smooth spring-like restoration when pointer leaves or is disabled
    const targetStrength = this.enabled && this.pointerInside ? 1.0 : 0.0;
    const strengthRate = targetStrength > this.scatterStrength ? 8.0 : 3.2; // ~0.8-1.2s restore
    this.scatterStrength += (targetStrength - this.scatterStrength) * (1 - Math.exp(-strengthRate * dt));
  }

  dispose() {
    window.removeEventListener('pointermove', this._onPointerMove);
    document.removeEventListener('pointerleave', this._onPointerLeave);
  }
}
