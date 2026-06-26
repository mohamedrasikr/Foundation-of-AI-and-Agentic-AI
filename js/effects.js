/**
 * effects.js — Premium AI Presentation Visual Effects Engine
 * 
 * Zero-dependency core: everything works offline by opening index.html.
 * Canvas 2D particle universe (neural-network galaxy), Web Animations API
 * animations, aurora gradients, parallax, intersection observers, SVG helpers.
 *
 * GSAP & Three.js are optional CDN enhancements layered on top.
 */

;(function () {
  'use strict';

  /* ═══════════════════════════════════════════════════════════════════════════
   * 0. CONFIGURATION
   * ═══════════════════════════════════════════════════════════════════════════ */
  const CONFIG = {
    particles: {
      count: 1500,
      baseRadius: 1.6,
      maxRadius: 3.2,
      connectionDistance: 120,
      connectionOpacity: 0.12,
      mouseRadius: 180,
      mouseForce: 0.025,
      drift: 0.15,
      depthLayers: 3,
      colors: [
        { r: 99, g: 102, b: 241 },   // #6366f1  indigo
        { r: 139, g: 92, b: 246 },    // #8b5cf6  purple
        { r: 6, g: 182, b: 212 },     // #06b6d4  cyan
        { r: 79, g: 70, b: 229 },     // #4f46e5  deep indigo
        { r: 168, g: 85, b: 247 },    // #a855f7  violet
      ],
    },
    aurora: {
      speed: 0.0003,
      layers: 3,
    },
    animation: {
      duration: 600,
      stagger: 80,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)', // expo-out
      spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    },
  };

  /* ═══════════════════════════════════════════════════════════════════════════
   * 1. UTILITY HELPERS
   * ═══════════════════════════════════════════════════════════════════════════ */
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let isTabVisible = true;
  document.addEventListener('visibilitychange', () => {
    isTabVisible = !document.hidden;
  });

  /** Lerp helper */
  function lerp(a, b, t) { return a + (b - a) * t; }

  /** Clamp helper */
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  /** Random in range */
  function rand(min, max) { return Math.random() * (max - min) + min; }

  /** Random item from array */
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /** Squared distance */
  function distSq(x1, y1, x2, y2) {
    const dx = x1 - x2, dy = y1 - y2;
    return dx * dx + dy * dy;
  }

  /** Throttle */
  function throttle(fn, ms) {
    let last = 0;
    return function (...args) {
      const now = performance.now();
      if (now - last >= ms) { last = now; fn.apply(this, args); }
    };
  }

  /** Debounce */
  function debounce(fn, ms) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   * 2. CANVAS 2D PARTICLE UNIVERSE
   * ═══════════════════════════════════════════════════════════════════════════ */
  const ParticleUniverse = (() => {
    let canvas, ctx;
    let W, H;
    let particles = [];
    let mouse = { x: -9999, y: -9999, active: false };
    let cameraAngle = 0;
    let animId = null;
    let grid = {};           // spatial hash
    const CELL = CONFIG.particles.connectionDistance;

    /* ── Particle class ─────────────────────────────────────────────────── */
    class Particle {
      constructor() {
        this.reset(true);
      }

      reset(initial) {
        const c = pick(CONFIG.particles.colors);
        this.color = c;
        this.depth = rand(0.3, 1);                     // 0 = far, 1 = near
        this.baseX = rand(0, W);
        this.baseY = rand(0, H);
        this.x = this.baseX;
        this.y = this.baseY;
        this.vx = rand(-CONFIG.particles.drift, CONFIG.particles.drift);
        this.vy = rand(-CONFIG.particles.drift, CONFIG.particles.drift);
        this.radius = lerp(CONFIG.particles.baseRadius * 0.4,
          CONFIG.particles.maxRadius, this.depth);
        this.alpha = lerp(0.15, 0.7, this.depth);
        this.pulseSpeed = rand(0.001, 0.004);
        this.pulsePhase = rand(0, Math.PI * 2);
        this.twinkle = rand(0.6, 1);
        if (initial) {
          this.x = this.baseX;
          this.y = this.baseY;
        }
      }

      update(t) {
        // Drift
        this.baseX += this.vx;
        this.baseY += this.vy;

        // Wrap
        if (this.baseX < -50) this.baseX = W + 50;
        if (this.baseX > W + 50) this.baseX = -50;
        if (this.baseY < -50) this.baseY = H + 50;
        if (this.baseY > H + 50) this.baseY = -50;

        // Simulated camera sway (parallax by depth)
        const camOffX = Math.sin(cameraAngle) * 20 * (1 - this.depth);
        const camOffY = Math.cos(cameraAngle * 0.7) * 15 * (1 - this.depth);

        let tx = this.baseX + camOffX;
        let ty = this.baseY + camOffY;

        // Mouse interaction
        if (mouse.active) {
          const dSq = distSq(tx, ty, mouse.x, mouse.y);
          const mR = CONFIG.particles.mouseRadius;
          if (dSq < mR * mR) {
            const d = Math.sqrt(dSq) || 1;
            const force = (1 - d / mR) * CONFIG.particles.mouseForce * 100;
            // gentle attraction with slight push at very close range
            if (d < mR * 0.25) {
              tx += ((tx - mouse.x) / d) * force * 0.5;
              ty += ((ty - mouse.y) / d) * force * 0.5;
            } else {
              tx -= ((tx - mouse.x) / d) * force * 0.3;
              ty -= ((ty - mouse.y) / d) * force * 0.3;
            }
          }
        }

        this.x = lerp(this.x, tx, 0.08);
        this.y = lerp(this.y, ty, 0.08);

        // Twinkle
        this.twinkle = 0.6 + 0.4 * Math.sin(t * this.pulseSpeed + this.pulsePhase);
      }

      draw() {
        const a = this.alpha * this.twinkle;
        const r = this.radius * (0.85 + 0.15 * this.twinkle);
        ctx.beginPath();
        ctx.arc(this.x, this.y, r, 0, Math.PI * 2);

        // Glow via radial gradient for larger / nearer particles
        if (this.depth > 0.65) {
          const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, r * 3);
          grad.addColorStop(0, `rgba(${this.color.r},${this.color.g},${this.color.b},${a})`);
          grad.addColorStop(0.4, `rgba(${this.color.r},${this.color.g},${this.color.b},${a * 0.4})`);
          grad.addColorStop(1, `rgba(${this.color.r},${this.color.g},${this.color.b},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(this.x, this.y, r * 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${this.color.r},${this.color.g},${this.color.b},${a})`;
          ctx.fill();
        }
      }
    }

    /* ── Spatial hash for fast neighbour lookup ──────────────────────────── */
    function buildGrid() {
      grid = {};
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const cx = Math.floor(p.x / CELL);
        const cy = Math.floor(p.y / CELL);
        const key = cx + ',' + cy;
        if (!grid[key]) grid[key] = [];
        grid[key].push(i);
      }
    }

    function getNeighbours(p) {
      const cx = Math.floor(p.x / CELL);
      const cy = Math.floor(p.y / CELL);
      const result = [];
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const key = (cx + dx) + ',' + (cy + dy);
          if (grid[key]) {
            for (let i = 0; i < grid[key].length; i++) {
              result.push(grid[key][i]);
            }
          }
        }
      }
      return result;
    }

    /* ── Draw connections ────────────────────────────────────────────────── */
    function drawConnections() {
      const maxDSq = CELL * CELL;
      const drawn = new Set();

      for (let i = 0; i < particles.length; i++) {
        const pi = particles[i];
        if (pi.depth < 0.4) continue; // skip far-away particles for perf

        const neighbours = getNeighbours(pi);
        for (let n = 0; n < neighbours.length; n++) {
          const j = neighbours[n];
          if (j <= i) continue;
          const key = i < j ? i * 100000 + j : j * 100000 + i;
          if (drawn.has(key)) continue;

          const pj = particles[j];
          const dSq = distSq(pi.x, pi.y, pj.x, pj.y);
          if (dSq < maxDSq) {
            const d = Math.sqrt(dSq);
            const opacity = (1 - d / CELL) * CONFIG.particles.connectionOpacity
              * Math.min(pi.depth, pj.depth) * pi.twinkle;

            // Blend colors of the two particles
            const cr = (pi.color.r + pj.color.r) >> 1;
            const cg = (pi.color.g + pj.color.g) >> 1;
            const cb = (pi.color.b + pj.color.b) >> 1;

            ctx.beginPath();
            ctx.moveTo(pi.x, pi.y);
            ctx.lineTo(pj.x, pj.y);
            ctx.strokeStyle = `rgba(${cr},${cg},${cb},${opacity})`;
            ctx.lineWidth = lerp(0.3, 0.8, Math.min(pi.depth, pj.depth));
            ctx.stroke();

            drawn.add(key);
          }
        }
      }
    }

    /* ── Mouse interaction highlight ─────────────────────────────────────── */
    function drawMouseGlow() {
      if (!mouse.active) return;
      const grad = ctx.createRadialGradient(
        mouse.x, mouse.y, 0,
        mouse.x, mouse.y, CONFIG.particles.mouseRadius
      );
      grad.addColorStop(0, 'rgba(99, 102, 241, 0.03)');
      grad.addColorStop(0.5, 'rgba(139, 92, 246, 0.015)');
      grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, CONFIG.particles.mouseRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    /* ── Main loop ──────────────────────────────────────────────────────── */
    function loop(t) {
      animId = requestAnimationFrame(loop);

      if (!isTabVisible) return; // pause when tab hidden
      if (prefersReducedMotion) {
        // Draw static frame once
        drawStatic();
        cancelAnimationFrame(animId);
        return;
      }

      ctx.clearRect(0, 0, W, H);

      cameraAngle += 0.0004;

      // Update
      for (let i = 0; i < particles.length; i++) {
        particles[i].update(t);
      }

      // Spatial hash
      buildGrid();

      // Draw connections
      drawConnections();

      // Draw mouse glow
      drawMouseGlow();

      // Draw particles (back-to-front by depth)
      for (let i = 0; i < particles.length; i++) {
        particles[i].draw();
      }
    }

    function drawStatic() {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < particles.length; i++) {
        particles[i].draw();
      }
    }

    /* ── Initialization ──────────────────────────────────────────────────── */
    function init() {
      canvas = document.getElementById('particle-canvas');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'particle-canvas';
        canvas.style.cssText =
          'position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;pointer-events:none;';
        document.body.prepend(canvas);
      }
      ctx = canvas.getContext('2d');

      resize();

      // Create particles
      particles = [];
      for (let i = 0; i < CONFIG.particles.count; i++) {
        particles.push(new Particle());
      }

      // Sort by depth (far first) for draw order
      particles.sort((a, b) => a.depth - b.depth);

      // Mouse events — attach to document so pointer-events:none on canvas is fine
      document.addEventListener('mousemove', throttle(onMouseMove, 16));
      document.addEventListener('mouseleave', () => { mouse.active = false; });
      document.addEventListener('touchmove', throttle(onTouchMove, 16), { passive: true });
      document.addEventListener('touchend', () => { mouse.active = false; });

      window.addEventListener('resize', debounce(resize, 200));

      // Start
      animId = requestAnimationFrame(loop);
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Reposition particles if needed
      particles.forEach(p => {
        if (p.baseX > W + 50 || p.baseY > H + 50) {
          p.baseX = rand(0, W);
          p.baseY = rand(0, H);
          p.x = p.baseX;
          p.y = p.baseY;
        }
      });
    }

    function onMouseMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    }

    function onTouchMove(e) {
      if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
        mouse.active = true;
      }
    }

    function destroy() {
      if (animId) cancelAnimationFrame(animId);
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      particles = [];
    }

    /* ── Particle burst effect ──────────────────────────────────────────── */
    function burst(x, y, count) {
      count = count || 30;
      const burstParticles = [];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + rand(-0.3, 0.3);
        const speed = rand(2, 6);
        const c = pick(CONFIG.particles.colors);
        burstParticles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: rand(1, 3),
          color: c,
          alpha: 1,
          life: 1,
          decay: rand(0.01, 0.03),
        });
      }

      function animateBurst() {
        let alive = false;
        for (let i = 0; i < burstParticles.length; i++) {
          const bp = burstParticles[i];
          if (bp.life <= 0) continue;
          alive = true;
          bp.x += bp.vx;
          bp.y += bp.vy;
          bp.vx *= 0.96;
          bp.vy *= 0.96;
          bp.life -= bp.decay;
          bp.alpha = bp.life;

          ctx.beginPath();
          ctx.arc(bp.x, bp.y, bp.radius * bp.life, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${bp.color.r},${bp.color.g},${bp.color.b},${bp.alpha})`;
          ctx.fill();
        }
        if (alive) requestAnimationFrame(animateBurst);
      }

      requestAnimationFrame(animateBurst);
    }

    return { init, destroy, burst, getCanvas: () => canvas };
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
   * 3. ANIMATION ENGINE  (Web Animations API primary, GSAP optional)
   * ═══════════════════════════════════════════════════════════════════════════ */
  const Animate = (() => {
    const dur = CONFIG.animation.duration;
    const ease = CONFIG.animation.easing;
    const spring = CONFIG.animation.spring;
    const stagger = CONFIG.animation.stagger;

    /** Check if GSAP is available */
    function hasGSAP() { return typeof gsap !== 'undefined'; }

    /** Safe Web Animations API animate */
    function waapi(el, keyframes, options) {
      if (!el || !el.animate) return null;
      if (prefersReducedMotion) {
        // Apply final state instantly
        const last = keyframes[keyframes.length - 1];
        Object.assign(el.style, last);
        return null;
      }
      const anim = el.animate(keyframes, {
        duration: options.duration || dur,
        easing: options.easing || ease,
        fill: 'forwards',
        delay: options.delay || 0,
        ...options,
      });
      return anim;
    }

    /* ── Slide Transitions ──────────────────────────────────────────────── */
    function animateSlideIn(slideEl) {
      if (!slideEl) return;
      const children = slideEl.querySelectorAll(
        'h1, h2, h3, h4, p, .card, .timeline-item, .stat, .metric, .feature, img, .icon, .badge, ul, ol, blockquote, .code-block, pre, .hero-subtitle, .hero-title, .cta-button, .slide-content > *'
      );

      if (hasGSAP()) {
        gsap.fromTo(slideEl,
          { opacity: 0 },
          { opacity: 1, duration: 0.4, ease: 'power2.out' }
        );
        gsap.fromTo(Array.from(children),
          { opacity: 0, y: 40, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' }
        );
        return;
      }

      waapi(slideEl, [
        { opacity: 0 },
        { opacity: 1 },
      ], { duration: 400 });

      Array.from(children).forEach((child, i) => {
        waapi(child, [
          { opacity: 0, transform: 'translateY(40px) scale(0.97)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ], { duration: 700, delay: i * stagger, easing: spring });
      });
    }

    function animateSlideOut(slideEl) {
      if (!slideEl) return;
      if (hasGSAP()) {
        return gsap.to(slideEl, {
          opacity: 0, y: -30, duration: 0.35, ease: 'power2.in',
        });
      }
      return waapi(slideEl, [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-30px)' },
      ], { duration: 350, easing: 'cubic-bezier(0.55, 0, 1, 0.45)' });
    }

    /* ── Text Animations ─────────────────────────────────────────────────── */
    function animateText(el) {
      if (!el) return;
      const text = el.textContent;
      el.textContent = '';
      el.style.visibility = 'visible';

      // Split into words then chars
      const words = text.split(' ');
      const fragment = document.createDocumentFragment();

      words.forEach((word, wi) => {
        const wordSpan = document.createElement('span');
        wordSpan.style.display = 'inline-block';
        wordSpan.style.whiteSpace = 'nowrap';

        [...word].forEach((char, ci) => {
          const charSpan = document.createElement('span');
          charSpan.textContent = char;
          charSpan.style.display = 'inline-block';
          charSpan.style.opacity = '0';

          const delay = wi * 60 + ci * 30;

          if (hasGSAP()) {
            gsap.fromTo(charSpan,
              { opacity: 0, y: 20, rotateX: -40 },
              { opacity: 1, y: 0, rotateX: 0, duration: 0.5, delay: delay / 1000, ease: 'back.out(1.7)' }
            );
          } else {
            waapi(charSpan, [
              { opacity: 0, transform: 'translateY(20px) rotateX(-40deg)' },
              { opacity: 1, transform: 'translateY(0) rotateX(0deg)' },
            ], { duration: 500, delay, easing: spring });
          }

          wordSpan.appendChild(charSpan);
        });

        fragment.appendChild(wordSpan);
        // Add space between words
        if (wi < words.length - 1) {
          const space = document.createTextNode(' ');
          fragment.appendChild(space);
        }
      });

      el.appendChild(fragment);
    }

    /* ── Card Animations ─────────────────────────────────────────────────── */
    function animateCards(container) {
      if (!container) return;
      const cards = container.querySelectorAll('.card, .feature-card, .benefit-card, [data-card]');

      if (hasGSAP()) {
        gsap.fromTo(Array.from(cards),
          { opacity: 0, y: 60, scale: 0.9, rotateY: -5 },
          {
            opacity: 1, y: 0, scale: 1, rotateY: 0,
            duration: 0.8, stagger: 0.12, ease: 'power3.out',
          }
        );
        return;
      }

      cards.forEach((card, i) => {
        waapi(card, [
          { opacity: 0, transform: 'translateY(60px) scale(0.9) rotateY(-5deg)' },
          { opacity: 1, transform: 'translateY(0) scale(1) rotateY(0)' },
        ], { duration: 800, delay: i * 120, easing: spring });
      });
    }

    /* ── Timeline Animation ──────────────────────────────────────────────── */
    function animateTimeline(container) {
      if (!container) return;
      const items = container.querySelectorAll('.timeline-item, .timeline-entry, [data-timeline]');

      items.forEach((item, i) => {
        const isLeft = i % 2 === 0;
        const xStart = isLeft ? -60 : 60;

        if (hasGSAP()) {
          gsap.fromTo(item,
            { opacity: 0, x: xStart, scale: 0.9 },
            {
              opacity: 1, x: 0, scale: 1,
              duration: 0.7, delay: i * 0.15, ease: 'power3.out',
            }
          );
        } else {
          waapi(item, [
            { opacity: 0, transform: `translateX(${xStart}px) scale(0.9)` },
            { opacity: 1, transform: 'translateX(0) scale(1)' },
          ], { duration: 700, delay: i * 150, easing: spring });
        }
      });
    }

    /* ── Neural Network Pulse ────────────────────────────────────────────── */
    function animateNeuralNetwork(container) {
      if (!container) return;
      const nodes = container.querySelectorAll('.node, .neural-node, [data-node]');
      const connections = container.querySelectorAll('.connection, .neural-connection, [data-connection]');

      // Pulse nodes
      nodes.forEach((node, i) => {
        if (hasGSAP()) {
          gsap.fromTo(node,
            { scale: 0, opacity: 0 },
            {
              scale: 1, opacity: 1,
              duration: 0.5, delay: i * 0.08, ease: 'back.out(2)',
            }
          );
          // Continuous glow pulse
          gsap.to(node, {
            boxShadow: '0 0 20px rgba(99,102,241,0.6), 0 0 40px rgba(139,92,246,0.3)',
            duration: 1.5, repeat: -1, yoyo: true, ease: 'sine.inOut',
            delay: i * 0.1,
          });
        } else {
          waapi(node, [
            { opacity: 0, transform: 'scale(0)' },
            { opacity: 1, transform: 'scale(1.1)' },
            { opacity: 1, transform: 'scale(1)' },
          ], { duration: 600, delay: i * 80, easing: spring });

          // Continuous glow
          node.animate([
            { boxShadow: '0 0 8px rgba(99,102,241,0.3), 0 0 20px rgba(139,92,246,0.15)' },
            { boxShadow: '0 0 20px rgba(99,102,241,0.6), 0 0 40px rgba(139,92,246,0.3)' },
            { boxShadow: '0 0 8px rgba(99,102,241,0.3), 0 0 20px rgba(139,92,246,0.15)' },
          ], {
            duration: 3000, iterations: Infinity, delay: i * 100,
          });
        }
      });

      // Draw-on connections
      connections.forEach((conn, i) => {
        if (conn.tagName === 'line' || conn.tagName === 'path') {
          animateSVGDrawOn(conn, 800, i * 100);
        } else {
          waapi(conn, [
            { opacity: 0, transform: 'scaleX(0)' },
            { opacity: 1, transform: 'scaleX(1)' },
          ], { duration: 600, delay: i * 60 });
        }
      });
    }

    /* ── Data Flow ───────────────────────────────────────────────────────── */
    function animateDataFlow(container) {
      if (!container) return;
      const packets = container.querySelectorAll('.data-packet, [data-packet]');
      const paths = container.querySelectorAll('.data-path, [data-path]');

      packets.forEach((packet, i) => {
        const keyframes = [
          { opacity: 0, transform: 'translateX(0) scale(0.5)' },
          { opacity: 1, transform: 'translateX(50px) scale(1)' },
          { opacity: 1, transform: 'translateX(150px) scale(1)' },
          { opacity: 0, transform: 'translateX(250px) scale(0.5)' },
        ];

        if (hasGSAP()) {
          gsap.fromTo(packet,
            { opacity: 0, x: 0, scale: 0.5 },
            {
              keyframes: [
                { opacity: 1, x: 50, scale: 1, duration: 0.3 },
                { opacity: 1, x: 150, scale: 1, duration: 0.5 },
                { opacity: 0, x: 250, scale: 0.5, duration: 0.3 },
              ],
              repeat: -1, delay: i * 0.4, ease: 'none',
            }
          );
        } else {
          packet.animate(keyframes, {
            duration: 2000,
            iterations: Infinity,
            delay: i * 400,
            easing: 'linear',
          });
        }
      });

      // Pulse paths
      paths.forEach((path, i) => {
        path.animate([
          { opacity: 0.2 },
          { opacity: 0.6 },
          { opacity: 0.2 },
        ], {
          duration: 2000, iterations: Infinity, delay: i * 200,
        });
      });
    }

    /* ── Counter ─────────────────────────────────────────────────────────── */
    function animateCounter(el, target, duration) {
      if (!el) return;
      duration = duration || 2000;
      target = parseFloat(target) || 0;
      const start = performance.now();
      const isDecimal = target % 1 !== 0;
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';

      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = eased * target;

        el.textContent = prefix + (isDecimal ? current.toFixed(1) : Math.round(current)) + suffix;

        if (progress < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
    }

    /* ── Floating Effect ─────────────────────────────────────────────────── */
    function animateFloating(el) {
      if (!el || prefersReducedMotion) return;

      const yRange = parseFloat(el.dataset.floatY) || 12;
      const xRange = parseFloat(el.dataset.floatX) || 5;
      const rotRange = parseFloat(el.dataset.floatRot) || 3;
      const speed = parseFloat(el.dataset.floatSpeed) || 4000;

      if (hasGSAP()) {
        gsap.to(el, {
          y: yRange, x: xRange, rotation: rotRange,
          duration: speed / 1000,
          repeat: -1, yoyo: true, ease: 'sine.inOut',
        });
        return;
      }

      el.animate([
        { transform: `translate(0, 0) rotate(0deg)` },
        { transform: `translate(${xRange}px, -${yRange}px) rotate(${rotRange}deg)` },
        { transform: `translate(-${xRange * 0.5}px, ${yRange * 0.5}px) rotate(-${rotRange * 0.5}deg)` },
        { transform: `translate(0, 0) rotate(0deg)` },
      ], {
        duration: speed,
        iterations: Infinity,
        easing: 'ease-in-out',
      });
    }

    /* ── Glow Pulse ──────────────────────────────────────────────────────── */
    function animateGlow(el) {
      if (!el || prefersReducedMotion) return;

      const color1 = el.dataset.glowColor || 'rgba(99,102,241,0.4)';
      const color2 = el.dataset.glowColorAlt || 'rgba(139,92,246,0.3)';

      if (hasGSAP()) {
        gsap.to(el, {
          boxShadow: `0 0 30px ${color1}, 0 0 60px ${color2}`,
          duration: 2, repeat: -1, yoyo: true, ease: 'sine.inOut',
        });
        return;
      }

      el.animate([
        { boxShadow: `0 0 10px transparent, 0 0 20px transparent` },
        { boxShadow: `0 0 30px ${color1}, 0 0 60px ${color2}` },
        { boxShadow: `0 0 10px transparent, 0 0 20px transparent` },
      ], {
        duration: 4000, iterations: Infinity, easing: 'ease-in-out',
      });
    }

    /* ── Typewriter ──────────────────────────────────────────────────────── */
    function animateTypewriter(el, speed) {
      if (!el) return;
      speed = speed || 50;
      const fullText = el.textContent || el.dataset.text || '';
      el.textContent = '';
      el.style.visibility = 'visible';

      // Add blinking cursor
      const cursor = document.createElement('span');
      cursor.className = 'typewriter-cursor';
      cursor.textContent = '|';
      cursor.style.cssText = 'animation: blink-cursor 0.8s step-end infinite; color: #6366f1;';
      el.appendChild(cursor);

      // Inject blink keyframes if not present
      if (!document.getElementById('typewriter-styles')) {
        const style = document.createElement('style');
        style.id = 'typewriter-styles';
        style.textContent = `@keyframes blink-cursor { 0%,100%{opacity:1} 50%{opacity:0} }`;
        document.head.appendChild(style);
      }

      let idx = 0;
      function typeChar() {
        if (idx < fullText.length) {
          const textNode = document.createTextNode(fullText[idx]);
          el.insertBefore(textNode, cursor);
          idx++;
          setTimeout(typeChar, speed + rand(-20, 20));
        } else {
          // Remove cursor after a pause
          setTimeout(() => {
            cursor.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' });
          }, 2000);
        }
      }

      typeChar();
    }

    /* ── Particles Burst ─────────────────────────────────────────────────── */
    function animateParticlesBurst(x, y) {
      ParticleUniverse.burst(x, y, 35);
    }

    /* ── Confetti Celebration ─────────────────────────────────────────────── */
    function animateConfetti() {
      if (prefersReducedMotion) return;

      const confettiCanvas = document.createElement('canvas');
      confettiCanvas.style.cssText =
        'position:fixed;top:0;left:0;width:100%;height:100%;z-index:9999;pointer-events:none;';
      document.body.appendChild(confettiCanvas);

      const cCtx = confettiCanvas.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      confettiCanvas.width = window.innerWidth * dpr;
      confettiCanvas.height = window.innerHeight * dpr;
      cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cW = window.innerWidth;
      const cH = window.innerHeight;
      const confColors = ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#f43f5e', '#ffffff'];
      const pieces = [];

      for (let i = 0; i < 120; i++) {
        pieces.push({
          x: rand(0, cW),
          y: rand(-cH, -20),
          w: rand(6, 12),
          h: rand(4, 8),
          color: pick(confColors),
          vx: rand(-3, 3),
          vy: rand(2, 7),
          rot: rand(0, 360),
          rotV: rand(-8, 8),
          gravity: 0.12,
          drag: 0.98,
          wobble: rand(0, Math.PI * 2),
          wobbleSpeed: rand(0.02, 0.06),
          alpha: 1,
        });
      }

      let frameCount = 0;
      function renderConfetti() {
        cCtx.clearRect(0, 0, cW, cH);
        let alive = false;

        for (let i = 0; i < pieces.length; i++) {
          const p = pieces[i];
          if (p.alpha <= 0) continue;
          alive = true;

          p.vy += p.gravity;
          p.vx *= p.drag;
          p.vy *= p.drag;
          p.x += p.vx + Math.sin(p.wobble) * 0.5;
          p.y += p.vy;
          p.rot += p.rotV;
          p.wobble += p.wobbleSpeed;

          if (p.y > cH + 20) {
            p.alpha -= 0.05;
          }

          cCtx.save();
          cCtx.translate(p.x, p.y);
          cCtx.rotate((p.rot * Math.PI) / 180);
          cCtx.globalAlpha = p.alpha;
          cCtx.fillStyle = p.color;
          cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          cCtx.restore();
        }

        frameCount++;
        if (alive && frameCount < 300) {
          requestAnimationFrame(renderConfetti);
        } else {
          confettiCanvas.remove();
        }
      }

      requestAnimationFrame(renderConfetti);
    }

    /* ── Morph Number (smooth number transition) ─────────────────────────── */
    function animateMorphNumber(el, from, to, duration) {
      if (!el) return;
      duration = duration || 1500;
      const start = performance.now();
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const decimals = (String(to).split('.')[1] || '').length;

      function step(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 4); // ease out quart
        const v = from + (to - from) * eased;
        el.textContent = prefix + v.toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    /* ── Reveal (generic) ────────────────────────────────────────────────── */
    function animateReveal(el, direction) {
      if (!el) return;
      direction = direction || 'up';

      const transforms = {
        up: ['translateY(50px)', 'translateY(0)'],
        down: ['translateY(-50px)', 'translateY(0)'],
        left: ['translateX(60px)', 'translateX(0)'],
        right: ['translateX(-60px)', 'translateX(0)'],
        scale: ['scale(0.8)', 'scale(1)'],
        fade: ['none', 'none'],
      };

      const [from, to] = transforms[direction] || transforms.up;

      waapi(el, [
        { opacity: 0, transform: from },
        { opacity: 1, transform: to },
      ], { duration: dur, easing: spring });
    }

    /* ── Shimmer / Skeleton loading ──────────────────────────────────────── */
    function animateShimmer(el) {
      if (!el) return;
      el.animate([
        { backgroundPosition: '-200% 0' },
        { backgroundPosition: '200% 0' },
      ], {
        duration: 2000, iterations: Infinity, easing: 'linear',
      });
    }

    return {
      animateSlideIn,
      animateSlideOut,
      animateText,
      animateCards,
      animateTimeline,
      animateNeuralNetwork,
      animateDataFlow,
      animateCounter,
      animateFloating,
      animateGlow,
      animateTypewriter,
      animateParticlesBurst,
      animateConfetti,
      animateMorphNumber,
      animateReveal,
      animateShimmer,
      hasGSAP,
    };
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
   * 4. AURORA BACKGROUND
   * ═══════════════════════════════════════════════════════════════════════════ */
  const Aurora = (() => {
    let styleEl = null;
    let animId = null;

    function init() {
      // Inject aurora CSS if not present
      if (document.getElementById('aurora-styles')) return;

      styleEl = document.createElement('style');
      styleEl.id = 'aurora-styles';
      styleEl.textContent = `
        .aurora-bg {
          position: fixed;
          top: 0; left: 0;
          width: 100%; height: 100%;
          z-index: -1;
          overflow: hidden;
          pointer-events: none;
        }
        .aurora-bg::before,
        .aurora-bg::after {
          content: '';
          position: absolute;
          width: 200%; height: 200%;
          top: -50%; left: -50%;
          animation: aurora-shift var(--aurora-speed, 25s) ease-in-out infinite alternate;
        }
        .aurora-bg::before {
          background: radial-gradient(ellipse at 20% 50%,
            rgba(99, 102, 241, 0.08) 0%,
            transparent 50%),
          radial-gradient(ellipse at 80% 20%,
            rgba(139, 92, 246, 0.06) 0%,
            transparent 50%),
          radial-gradient(ellipse at 40% 80%,
            rgba(6, 182, 212, 0.05) 0%,
            transparent 50%);
          animation-delay: 0s;
        }
        .aurora-bg::after {
          background: radial-gradient(ellipse at 60% 30%,
            rgba(139, 92, 246, 0.06) 0%,
            transparent 50%),
          radial-gradient(ellipse at 30% 70%,
            rgba(6, 182, 212, 0.04) 0%,
            transparent 50%),
          radial-gradient(ellipse at 70% 60%,
            rgba(99, 102, 241, 0.05) 0%,
            transparent 50%);
          animation-delay: -12s;
          animation-duration: var(--aurora-speed-alt, 30s);
        }
        .aurora-layer {
          position: absolute;
          width: 150%; height: 150%;
          top: -25%; left: -25%;
          background: radial-gradient(ellipse at 50% 50%,
            rgba(99, 102, 241, 0.03) 0%,
            transparent 70%);
          animation: aurora-float 20s ease-in-out infinite alternate;
          pointer-events: none;
        }
        @keyframes aurora-shift {
          0% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(5%, -3%) rotate(1deg); }
          66% { transform: translate(-3%, 5%) rotate(-1deg); }
          100% { transform: translate(2%, -2%) rotate(0.5deg); }
        }
        @keyframes aurora-float {
          0% { transform: translate(0, 0) scale(1); opacity: 0.5; }
          50% { transform: translate(3%, -5%) scale(1.1); opacity: 0.8; }
          100% { transform: translate(-2%, 3%) scale(0.95); opacity: 0.5; }
        }
      `;
      document.head.appendChild(styleEl);

      // Create aurora element if not present
      if (!document.querySelector('.aurora-bg')) {
        const aurora = document.createElement('div');
        aurora.className = 'aurora-bg';

        // Additional layers for depth
        for (let i = 0; i < CONFIG.aurora.layers; i++) {
          const layer = document.createElement('div');
          layer.className = 'aurora-layer';
          layer.style.animationDelay = `${-i * 7}s`;
          layer.style.animationDuration = `${18 + i * 5}s`;
          aurora.appendChild(layer);
        }

        document.body.prepend(aurora);
      }
    }

    function setSpeed(seconds) {
      document.documentElement.style.setProperty('--aurora-speed', seconds + 's');
      document.documentElement.style.setProperty('--aurora-speed-alt', (seconds * 1.2) + 's');
    }

    function destroy() {
      if (styleEl) styleEl.remove();
      const el = document.querySelector('.aurora-bg');
      if (el) el.remove();
    }

    return { init, setSpeed, destroy };
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
   * 5. INTERSECTION OBSERVER — Trigger animations on scroll / visibility
   * ═══════════════════════════════════════════════════════════════════════════ */
  const Observer = (() => {
    let observer = null;
    const animated = new WeakSet();

    const animationMap = {
      'fade-up': (el) => Animate.animateReveal(el, 'up'),
      'fade-down': (el) => Animate.animateReveal(el, 'down'),
      'fade-left': (el) => Animate.animateReveal(el, 'left'),
      'fade-right': (el) => Animate.animateReveal(el, 'right'),
      'fade': (el) => Animate.animateReveal(el, 'fade'),
      'scale': (el) => Animate.animateReveal(el, 'scale'),
      'text': (el) => Animate.animateText(el),
      'cards': (el) => Animate.animateCards(el),
      'timeline': (el) => Animate.animateTimeline(el),
      'counter': (el) => Animate.animateCounter(el, el.dataset.target),
      'typewriter': (el) => Animate.animateTypewriter(el),
      'float': (el) => Animate.animateFloating(el),
      'glow': (el) => Animate.animateGlow(el),
      'neural': (el) => Animate.animateNeuralNetwork(el),
      'data-flow': (el) => Animate.animateDataFlow(el),
      'shimmer': (el) => Animate.animateShimmer(el),
      'slide-in': (el) => Animate.animateSlideIn(el),
    };

    function init() {
      if (prefersReducedMotion) return;

      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !animated.has(entry.target)) {
            animated.add(entry.target);

            const animType = entry.target.dataset.animate;
            const delay = parseInt(entry.target.dataset.animateDelay, 10) || 0;

            setTimeout(() => {
              if (animationMap[animType]) {
                animationMap[animType](entry.target);
              } else {
                // Default: fade-up
                Animate.animateReveal(entry.target, 'up');
              }
            }, delay);
          }
        });
      }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px',
      });

      // Observe all elements with data-animate
      document.querySelectorAll('[data-animate]').forEach((el) => {
        // Set initial hidden state
        el.style.opacity = '0';
        observer.observe(el);
      });
    }

    function observe(el) {
      if (observer && el) {
        el.style.opacity = '0';
        observer.observe(el);
      }
    }

    function reset(el) {
      if (el) {
        animated.delete(el);
        el.style.opacity = '0';
      }
    }

    function destroy() {
      if (observer) observer.disconnect();
    }

    return { init, observe, reset, destroy };
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
   * 6. PARALLAX — Mouse-based parallax for depth elements
   * ═══════════════════════════════════════════════════════════════════════════ */
  const Parallax = (() => {
    let elements = [];
    let target = { x: 0, y: 0 };
    let current = { x: 0, y: 0 };
    let animId = null;
    let active = false;

    function init() {
      if (prefersReducedMotion) return;

      elements = Array.from(document.querySelectorAll('[data-parallax]'));
      if (elements.length === 0) return;

      active = true;

      document.addEventListener('mousemove', onMove);
      document.addEventListener('touchmove', onTouchMove, { passive: true });

      tick();
    }

    function onMove(e) {
      // Normalize to -1..1
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    }

    function onTouchMove(e) {
      if (e.touches.length > 0) {
        target.x = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
        target.y = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
      }
    }

    function tick() {
      if (!active || !isTabVisible) {
        animId = requestAnimationFrame(tick);
        return;
      }

      // Smooth interpolation
      current.x = lerp(current.x, target.x, 0.05);
      current.y = lerp(current.y, target.y, 0.05);

      for (let i = 0; i < elements.length; i++) {
        const el = elements[i];
        const depth = parseFloat(el.dataset.parallax) || 20;
        const rotateAmount = parseFloat(el.dataset.parallaxRotate) || 0;

        const moveX = current.x * depth;
        const moveY = current.y * depth;
        const rotX = current.y * rotateAmount;
        const rotY = -current.x * rotateAmount;

        el.style.transform =
          `translate3d(${moveX}px, ${moveY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      }

      animId = requestAnimationFrame(tick);
    }

    function refresh() {
      elements = Array.from(document.querySelectorAll('[data-parallax]'));
    }

    function destroy() {
      active = false;
      if (animId) cancelAnimationFrame(animId);
      document.removeEventListener('mousemove', onMove);
    }

    return { init, refresh, destroy };
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
   * 7. SVG ANIMATIONS
   * ═══════════════════════════════════════════════════════════════════════════ */
  const SVGAnimate = (() => {

    /** Draw-on effect for SVG paths / lines */
    function animateSVGDrawOn(pathEl, duration, delay) {
      if (!pathEl) return;
      duration = duration || 1000;
      delay = delay || 0;

      let length;
      if (pathEl.getTotalLength) {
        length = pathEl.getTotalLength();
      } else if (pathEl.tagName === 'line') {
        const x1 = parseFloat(pathEl.getAttribute('x1'));
        const y1 = parseFloat(pathEl.getAttribute('y1'));
        const x2 = parseFloat(pathEl.getAttribute('x2'));
        const y2 = parseFloat(pathEl.getAttribute('y2'));
        length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
      } else {
        length = 1000; // fallback
      }

      pathEl.style.strokeDasharray = length;
      pathEl.style.strokeDashoffset = length;

      if (Animate.hasGSAP()) {
        gsap.to(pathEl, {
          strokeDashoffset: 0,
          duration: duration / 1000,
          delay: delay / 1000,
          ease: 'power2.out',
        });
      } else {
        pathEl.animate([
          { strokeDashoffset: length },
          { strokeDashoffset: 0 },
        ], {
          duration,
          delay,
          fill: 'forwards',
          easing: CONFIG.animation.easing,
        });
      }
    }

    /** Morph between two SVG path `d` strings */
    function animateSVGMorph(pathEl, targetD, duration) {
      if (!pathEl || !targetD) return;
      duration = duration || 800;

      if (Animate.hasGSAP() && typeof MorphSVGPlugin !== 'undefined') {
        gsap.to(pathEl, { morphSVG: targetD, duration: duration / 1000, ease: 'power2.inOut' });
        return;
      }

      // Basic d-attribute interpolation (works best with same-command paths)
      const startD = pathEl.getAttribute('d');

      // Use WAAPI with offset-path trick or simply swap
      pathEl.animate([
        { d: `path("${startD}")` },
        { d: `path("${targetD}")` },
      ], {
        duration,
        fill: 'forwards',
        easing: 'ease-in-out',
      });
    }

    /** Animate SVG circle / ellipse pulse */
    function animateSVGPulse(el, scaleMax, duration) {
      if (!el || prefersReducedMotion) return;
      scaleMax = scaleMax || 1.2;
      duration = duration || 2000;

      const cx = el.getAttribute('cx') || '50%';
      const cy = el.getAttribute('cy') || '50%';
      el.style.transformOrigin = `${cx} ${cy}`;

      el.animate([
        { transform: 'scale(1)', opacity: 0.7 },
        { transform: `scale(${scaleMax})`, opacity: 1 },
        { transform: 'scale(1)', opacity: 0.7 },
      ], {
        duration, iterations: Infinity, easing: 'ease-in-out',
      });
    }

    /** Auto-discover and animate all SVG paths with data-draw-on */
    function initDrawOnPaths() {
      document.querySelectorAll('[data-draw-on]').forEach((path, i) => {
        const dur = parseInt(path.dataset.drawOnDuration, 10) || 1200;
        const del = parseInt(path.dataset.drawOnDelay, 10) || i * 200;
        animateSVGDrawOn(path, dur, del);
      });
    }

    return { animateSVGDrawOn, animateSVGMorph, animateSVGPulse, initDrawOnPaths };
  })();

  // Expose animateSVGDrawOn at module scope for NeuralNetwork animation
  const animateSVGDrawOn = SVGAnimate.animateSVGDrawOn;

  /* ═══════════════════════════════════════════════════════════════════════════
   * 8. MAGNETIC HOVER EFFECT
   * ═══════════════════════════════════════════════════════════════════════════ */
  const MagneticHover = (() => {
    function init() {
      if (prefersReducedMotion) return;

      document.querySelectorAll('[data-magnetic]').forEach((el) => {
        const strength = parseFloat(el.dataset.magnetic) || 0.3;

        el.addEventListener('mousemove', (e) => {
          const rect = el.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;

          el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
          el.style.transition = 'transform 0.2s ease-out';
        });

        el.addEventListener('mouseleave', () => {
          el.style.transform = 'translate(0, 0)';
          el.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
        });
      });
    }

    return { init };
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
   * 9. TILT CARD EFFECT
   * ═══════════════════════════════════════════════════════════════════════════ */
  const TiltCard = (() => {
    function init() {
      if (prefersReducedMotion) return;

      document.querySelectorAll('[data-tilt]').forEach((el) => {
        const maxTilt = parseFloat(el.dataset.tilt) || 8;
        const perspective = parseFloat(el.dataset.tiltPerspective) || 1000;
        const scale = parseFloat(el.dataset.tiltScale) || 1.02;

        el.style.transformStyle = 'preserve-3d';
        el.style.transition = 'transform 0.15s ease-out';

        el.addEventListener('mousemove', (e) => {
          const rect = el.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;

          el.style.transform =
            `perspective(${perspective}px) rotateY(${x * maxTilt}deg) rotateX(${-y * maxTilt}deg) scale(${scale})`;
        });

        el.addEventListener('mouseleave', () => {
          el.style.transform =
            `perspective(${perspective}px) rotateY(0) rotateX(0) scale(1)`;
          el.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
        });

        el.addEventListener('mouseenter', () => {
          el.style.transition = 'transform 0.15s ease-out';
        });
      });
    }

    return { init };
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
   * 10. SCROLL PROGRESS INDICATOR
   * ═══════════════════════════════════════════════════════════════════════════ */
  const ScrollProgress = (() => {
    let bar = null;

    function init() {
      bar = document.querySelector('.scroll-progress');
      if (!bar) {
        bar = document.createElement('div');
        bar.className = 'scroll-progress';
        bar.style.cssText = `
          position: fixed; top: 0; left: 0; height: 3px; z-index: 10000;
          background: linear-gradient(90deg, #6366f1, #8b5cf6, #06b6d4);
          transform-origin: left; transform: scaleX(0);
          transition: transform 0.1s linear;
          pointer-events: none;
          width: 100%;
        `;
        document.body.appendChild(bar);
      }

      window.addEventListener('scroll', throttle(update, 16), { passive: true });
    }

    function update() {
      if (!bar) return;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? scrollTop / docHeight : 0;
      bar.style.transform = `scaleX(${clamp(progress, 0, 1)})`;
    }

    return { init, update };
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
   * 11. SMOOTH REVEAL STYLES (injected CSS)
   * ═══════════════════════════════════════════════════════════════════════════ */
  function injectBaseStyles() {
    if (document.getElementById('effects-base-styles')) return;

    const style = document.createElement('style');
    style.id = 'effects-base-styles';
    style.textContent = `
      /* GPU acceleration for animated elements */
      [data-animate],
      [data-parallax],
      [data-magnetic],
      [data-tilt] {
        will-change: transform, opacity;
        backface-visibility: hidden;
      }

      /* Smooth transitions on animated elements */
      [data-animate] {
        transition: opacity 0.3s ease;
      }

      /* Particle canvas */
      #particle-canvas {
        position: fixed;
        top: 0; left: 0;
        width: 100%; height: 100%;
        z-index: 0;
        pointer-events: none;
      }

      /* Reduced motion: skip all transforms */
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
        [data-animate] {
          opacity: 1 !important;
          transform: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* ═══════════════════════════════════════════════════════════════════════════
   * 12. INITIALIZATION & PUBLIC API
   * ═══════════════════════════════════════════════════════════════════════════ */
  function initAllEffects() {
    injectBaseStyles();
    ParticleUniverse.init();
    Aurora.init();
    Observer.init();
    Parallax.init();
    SVGAnimate.initDrawOnPaths();
    MagneticHover.init();
    TiltCard.init();
    ScrollProgress.init();
  }

  // Auto-init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllEffects);
  } else {
    // Already loaded — init after a microtask to not block
    Promise.resolve().then(initAllEffects);
  }

  /* ── Expose public API ────────────────────────────────────────────────── */
  window.Effects = {
    // Particle universe
    particles: ParticleUniverse,

    // Animation functions
    animate: Animate,
    animateSlideIn: Animate.animateSlideIn,
    animateSlideOut: Animate.animateSlideOut,
    animateText: Animate.animateText,
    animateCards: Animate.animateCards,
    animateTimeline: Animate.animateTimeline,
    animateNeuralNetwork: Animate.animateNeuralNetwork,
    animateDataFlow: Animate.animateDataFlow,
    animateCounter: Animate.animateCounter,
    animateFloating: Animate.animateFloating,
    animateGlow: Animate.animateGlow,
    animateTypewriter: Animate.animateTypewriter,
    animateParticlesBurst: Animate.animateParticlesBurst,
    animateConfetti: Animate.animateConfetti,
    animateMorphNumber: Animate.animateMorphNumber,
    animateReveal: Animate.animateReveal,
    animateShimmer: Animate.animateShimmer,

    // Aurora
    aurora: Aurora,

    // Intersection Observer
    observer: Observer,

    // Parallax
    parallax: Parallax,

    // SVG
    svg: SVGAnimate,

    // Scroll progress
    scrollProgress: ScrollProgress,

    // Utilities
    config: CONFIG,
    init: initAllEffects,
  };

})();
