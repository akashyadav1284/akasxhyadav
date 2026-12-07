import Matter from 'matter-js';

/**
 * Detaches all visible Interface 02 elements:
 * - Main headline into individual letters
 * - All other sentences into individual words
 * - Spider-Man hand & laser drop completely below the viewport and disappear
 * - Invisible floor & side walls keep text elements accumulated at the bottom
 */
export class GravityCollapse {
  constructor(container) {
    this.container = container;
    this.engine = Matter.Engine.create({ gravity: { x: 0, y: 1.25 } });
    this.runner = Matter.Runner.create();
    this.items = [];
    this.rafId = null;
    this.active = false;
  }

  activate() {
    if (this.active) return;
    this.active = true;

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Remove parent clipping on headline
    this.container.querySelectorAll('.i2-headline').forEach((hl) => {
      hl.style.overflow = 'visible';
    });

    // Fade out & hide laser beam + decorative circles
    const beamCanvas = this.container.querySelector('#energy-beam-canvas');
    if (beamCanvas) {
      beamCanvas.style.transition = 'opacity 0.45s ease';
      beamCanvas.style.opacity = '0';
    }

    // Make Spider-Man hand fall completely below the screen and disappear
    const handWrap = this.container.querySelector('#i2-hand-wrap');
    if (handWrap) {
      handWrap.style.transition = 'transform 0.9s cubic-bezier(0.55, 0, 1, 0.45), opacity 0.85s ease';
      handWrap.style.transform = `translate(-10%, ${h + 300}px) rotate(-14deg)`;
      handWrap.style.opacity = '0';
      setTimeout(() => {
        handWrap.style.display = 'none';
      }, 950);
    }

    // 1. Split main headline into individual letters
    this.container.querySelectorAll('.i2-headline-line').forEach((line) => {
      const text = line.textContent;
      line.textContent = '';
      for (const ch of text) {
        if (ch === ' ') {
          const sp = document.createElement('span');
          sp.innerHTML = '&nbsp;';
          sp.style.display = 'inline-block';
          line.appendChild(sp);
        } else {
          const span = document.createElement('span');
          span.textContent = ch;
          span.className = 'i2-physics-token';
          span.style.display = 'inline-block';
          line.appendChild(span);
        }
      }
    });

    // 2. Split all other sentences into individual words
    const sentenceSelectors =
      '.i2-eyebrow, .i2-subtitle, .i2-nav-center, .i2-feature-text, .i2-bottom-left, .i2-bottom-center, .i2-bottom-right';
    this.container.querySelectorAll(sentenceSelectors).forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.textContent = '';
      words.forEach((word, idx) => {
        const span = document.createElement('span');
        span.textContent = word;
        span.className = 'i2-physics-token';
        span.style.display = 'inline-block';
        el.appendChild(span);
        if (idx < words.length - 1) {
          el.appendChild(document.createTextNode(' '));
        }
      });
    });

    const targets = this.container.querySelectorAll(
      '.i2-logo, .i2-access-badge, .i2-status-dot, .i2-feature-icon, .i2-physics-token'
    );

    // Snapshot rects before mutating position to fixed
    const snapshots = [];
    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width >= 2 && rect.height >= 2) {
        snapshots.push({ el, rect });
      }
    });

    const bodies = [];
    snapshots.forEach(({ el, rect }) => {
      const body = Matter.Bodies.rectangle(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        rect.width,
        rect.height,
        {
          restitution: 0.48,
          friction: 0.4,
          frictionAir: 0.014,
          density: 0.002,
        }
      );

      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.09);
      Matter.Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 2.2,
        y: (Math.random() - 0.5) * 1.2,
      });

      el.style.position = 'fixed';
      el.style.left = `${rect.left}px`;
      el.style.top = `${rect.top}px`;
      el.style.width = `${rect.width}px`;
      el.style.height = `${rect.height}px`;
      el.style.margin = '0';
      el.style.transition = 'none';
      el.style.pointerEvents = 'auto';
      el.style.cursor = 'grab';
      el.style.zIndex = '25';

      bodies.push(body);
      this.items.push({ el, body, origLeft: rect.left, origTop: rect.top, w: rect.width, h: rect.height });
    });

    // Invisible floor & side boundaries
    const thickness = 100;
    const floor = Matter.Bodies.rectangle(w / 2, h + thickness / 2, w * 2, thickness, { isStatic: true });
    const leftWall = Matter.Bodies.rectangle(-thickness / 2, h / 2, thickness, h * 3, { isStatic: true });
    const rightWall = Matter.Bodies.rectangle(w + thickness / 2, h / 2, thickness, h * 3, { isStatic: true });

    Matter.Composite.add(this.engine.world, [...bodies, floor, leftWall, rightWall]);

    // Mouse grab / drag / throw
    const mouse = Matter.Mouse.create(this.container);
    const mouseConstraint = Matter.MouseConstraint.create(this.engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });
    Matter.Composite.add(this.engine.world, mouseConstraint);

    Matter.Runner.run(this.runner, this.engine);

    const sync = () => {
      if (!this.active) return;
      for (const item of this.items) {
        const dx = item.body.position.x - item.w / 2 - item.origLeft;
        const dy = item.body.position.y - item.h / 2 - item.origTop;
        item.el.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${item.body.angle}rad)`;
      }
      this.rafId = requestAnimationFrame(sync);
    };
    this.rafId = requestAnimationFrame(sync);
  }

  dispose() {
    this.active = false;
    cancelAnimationFrame(this.rafId);
    Matter.Runner.stop(this.runner);
    Matter.Engine.clear(this.engine);
    this.items = [];
  }
}
