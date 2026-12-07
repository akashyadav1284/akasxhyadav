export const AnimationStates = Object.freeze({
  LOADING: 'LOADING',
  FORMING: 'FORMING',
  INTERACTIVE: 'INTERACTIVE',
  REVEALING: 'REVEALING',
  REVEALED: 'REVEALED',
  REVERSING: 'REVERSING',
});

/**
 * Manages the Phase 01 animation lifecycle and exposes `onRevealComplete`
 * for future scroll-triggered sections.
 */
export class AnimationStateManager {
  constructor() {
    this._state = AnimationStates.LOADING;
    this._listeners = new Map();
  }

  get state() {
    return this._state;
  }

  setState(nextState) {
    if (!Object.values(AnimationStates).includes(nextState)) {
      throw new Error(`Invalid animation state: ${nextState}`);
    }
    if (this._state === nextState) return;

    const prevState = this._state;
    this._state = nextState;
    this._emit('stateChange', { state: nextState, previous: prevState });

    if (nextState === AnimationStates.REVEALED) {
      this._emit('revealComplete', { state: nextState });
    }
  }

  on(event, callback) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event).add(callback);
    return () => this._listeners.get(event)?.delete(callback);
  }

  onRevealComplete(callback) {
    return this.on('revealComplete', callback);
  }

  _emit(event, payload) {
    const callbacks = this._listeners.get(event);
    if (!callbacks) return;
    for (const cb of callbacks) {
      cb(payload);
    }
  }
}
