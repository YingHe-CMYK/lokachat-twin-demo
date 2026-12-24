/* ============================================================================
 * LokaChat AI Twin (Nora) — 3D Volumetric Scattered Particle Orb
 * Standalone, zero-dependency, HiDPI Canvas 2D volumetric particle engine.
 *
 * Exposes: window.TwinParticleOrb
 *   - mountAll(rootEl?)     Bind/sync every <canvas data-orb="<px>">
 *   - mount(canvasEl, opts) Bind a single canvas element
 *   - unmountAll()          Unmount all active canvases & stop loop
 *   - setState(mode)        'idle' | 'thinking' | 'listening' | 'converge' | 'receiving' | 'resonance'
 *   - getState()            Active state string
 *   - pulse(opts?)          Trigger a 700ms inward tightening converge flash
 *   - destroy()             Full teardown (RAF + global listeners + caches)
 * ============================================================================ */
(() => {
  'use strict';

  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  const TWO_PI = Math.PI * 2;
  const CONVERGE_DURATION_MS = 700;

  // Daylight High-Tech Jewel Palettes (razor-sharp volumetric contrast on #FBFCFF / #F2F5FA)
  // Nora (Your Twin): Deep Midnight Indigo -> Vivid Electric Indigo -> Electric Cyan -> Sky Glint
  // Peer (Counterparty Twin in Twin <-> Twin): Deep Plum Violet -> Royal Violet -> Orchid -> Lavender Glint
  const PALETTES = {
    nora: [
      [30, 27, 75],
      [79, 70, 229],
      [14, 165, 233],
      [56, 189, 248]
    ],
    peer: [
      [59, 7, 100],
      [124, 58, 237],
      [168, 85, 247],
      [192, 132, 252]
    ]
  };
  const PALETTE = PALETTES.nora;

  // Key light vector (upper-left-front, unit length)
  const LIGHT_X = -0.52;
  const LIGHT_Y = -0.60;
  const LIGHT_Z = 0.608;

  // Target physics profiles for each reactive AI state
  const STATE_PROFILES = {
    idle: {
      shellYawRate: 0.28,
      coreYawRate: -0.14,
      haloYawRate: 0.09,
      pitchAmp: 0.16,
      pitchFreq: 0.34,
      breathAmp: 0.024,
      breathFreq: 1.05,
      radiusScale: 1.0,
      curlAmp: 0.052,
      curlSpeed: 0.62,
      radialWaveAmp: 0.036,
      twistAmp: 0.0,
      rippleAmp: 0.0,
      rippleSpeed: 2.2,
      auraGain: 1.0,
      shimmerGain: 0.48
    },
    thinking: {
      shellYawRate: 0.92,
      coreYawRate: -0.58,
      haloYawRate: 0.30,
      pitchAmp: 0.28,
      pitchFreq: 0.85,
      breathAmp: 0.054,
      breathFreq: 3.1,
      radiusScale: 1.0,
      curlAmp: 0.088,
      curlSpeed: 1.68,
      radialWaveAmp: 0.068,
      twistAmp: 0.42,
      rippleAmp: 0.015,
      rippleSpeed: 3.6,
      auraGain: 1.28,
      shimmerGain: 0.92
    },
    listening: {
      shellYawRate: 0.18,
      coreYawRate: -0.09,
      haloYawRate: 0.06,
      pitchAmp: 0.09,
      pitchFreq: 0.28,
      breathAmp: 0.016,
      breathFreq: 1.35,
      radiusScale: 0.935,
      curlAmp: 0.030,
      curlSpeed: 0.44,
      radialWaveAmp: 0.020,
      twistAmp: 0.04,
      rippleAmp: 0.024,
      rippleSpeed: 2.6,
      auraGain: 1.12,
      shimmerGain: 0.66
    },
    receiving: {
      shellYawRate: 0.38,
      coreYawRate: -0.20,
      haloYawRate: 0.14,
      pitchAmp: 0.18,
      pitchFreq: 0.52,
      breathAmp: 0.034,
      breathFreq: 1.85,
      radiusScale: 1.0,
      curlAmp: 0.060,
      curlSpeed: 0.92,
      radialWaveAmp: 0.042,
      twistAmp: 0.08,
      rippleAmp: 0.072,
      rippleSpeed: 3.9,
      auraGain: 1.18,
      shimmerGain: 0.80
    },
    resonance: {
      shellYawRate: 0.46,
      coreYawRate: -0.26,
      haloYawRate: 0.18,
      pitchAmp: 0.14,
      pitchFreq: 0.48,
      breathAmp: 0.046,
      breathFreq: 1.55,
      radiusScale: 1.025,
      curlAmp: 0.056,
      curlSpeed: 0.88,
      radialWaveAmp: 0.044,
      twistAmp: 0.14,
      rippleAmp: 0.052,
      rippleSpeed: 3.1,
      auraGain: 1.26,
      shimmerGain: 0.86
    }
  };

  /* --------------------------------------------------------------------------
   * Deterministic Seeded PRNG (Mulberry32)
   * -------------------------------------------------------------------------- */
  function createRng(seed) {
    let a = seed >>> 0;
    return function next() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function damp(current, target, rate, dt) {
    return current + (target - current) * (1 - Math.exp(-rate * dt));
  }

  /* --------------------------------------------------------------------------
   * Pre-Rendered DoF Sprite Bank (4 palette colors x 3 focus tiers + glint)
   * Drawing pre-rendered soft bokeh sprites avoids per-particle gradient alloc
   * and gives silky optical Depth-of-Field on light #f6f8fc backgrounds.
   * -------------------------------------------------------------------------- */
  const spriteBanks = { nora: null, peer: null };

  function buildSpriteCanvas(rgb, mode) {
    const dim = 32;
    const half = dim / 2;
    const c = document.createElement('canvas');
    c.width = dim;
    c.height = dim;
    const g = c.getContext('2d');
    if (!g) return c;

    const [r, gr, b] = rgb;
    const grad = g.createRadialGradient(half, half, 0, half, half, half);

    if (mode === 'sharp') {
      // Crisp jewel grain for bright daylight glass (no washed-out white core)
      grad.addColorStop(0.0, `rgba(${r},${gr},${b},1)`);
      grad.addColorStop(0.36, `rgba(${r},${gr},${b},0.92)`);
      grad.addColorStop(0.70, `rgba(${r},${gr},${b},0.28)`);
      grad.addColorStop(1.0, `rgba(${r},${gr},${b},0)`);
    } else if (mode === 'mid') {
      grad.addColorStop(0.0, `rgba(${r},${gr},${b},0.88)`);
      grad.addColorStop(0.36, `rgba(${r},${gr},${b},0.58)`);
      grad.addColorStop(0.72, `rgba(${r},${gr},${b},0.14)`);
      grad.addColorStop(1.0, `rgba(${r},${gr},${b},0)`);
    } else if (mode === 'soft') {
      grad.addColorStop(0.0, `rgba(${r},${gr},${b},0.52)`);
      grad.addColorStop(0.34, `rgba(${r},${gr},${b},0.24)`);
      grad.addColorStop(0.72, `rgba(${r},${gr},${b},0.06)`);
      grad.addColorStop(1.0, `rgba(${r},${gr},${b},0)`);
    } else {
      // Crisp cyan/violet specular pinpoint glint
      grad.addColorStop(0.0, 'rgba(255,255,255,0.98)');
      grad.addColorStop(0.24, `rgba(${r},${gr},${b},0.92)`);
      grad.addColorStop(0.56, `rgba(${r},${gr},${b},0.28)`);
      grad.addColorStop(1.0, `rgba(${r},${gr},${b},0)`);
    }

    g.fillStyle = grad;
    g.fillRect(0, 0, dim, dim);
    return c;
  }

  function ensureSpriteBank(variant = 'nora') {
    const key = variant === 'peer' ? 'peer' : 'nora';
    if (spriteBanks[key] || typeof document === 'undefined') return spriteBanks[key];
    const pal = PALETTES[key] || PALETTES.nora;
    const sharp = [];
    const mid = [];
    const soft = [];
    for (let i = 0; i < pal.length; i++) {
      sharp.push(buildSpriteCanvas(pal[i], 'sharp'));
      mid.push(buildSpriteCanvas(pal[i], 'mid'));
      soft.push(buildSpriteCanvas(pal[i], 'soft'));
    }
    spriteBanks[key] = {
      sharp,
      mid,
      soft,
      glint: buildSpriteCanvas(pal[1], 'glint')
    };
    return spriteBanks[key];
  }

  /* --------------------------------------------------------------------------
   * Proportional Density & Multi-Layer Particle Cloud Generator
   *   Layer 0: Inner core cloud (~40%, denser deep navy/steel, slower counter-spin)
   *   Layer 1: Main Fibonacci scattered shell (~48%, organic 3D curl/wave breathing)
   *   Layer 2: Soft outer halo dust (~12%, delicate floating cerulean/ice specks)
   * -------------------------------------------------------------------------- */
  const cloudCache = new Map();

  function densityForSize(size) {
    if (size >= 90) {
      // Hero 96px–140px+ (~330 particles at 96px, capped at 520)
      return clamp(Math.round(315 + (size - 90) * 2.4), 315, 520);
    }
    if (size >= 44) {
      // Medium 52px–64px (~195 particles)
      return clamp(Math.round(156 + (size - 44) * 2.8), 156, 260);
    }
    // Mini 24px–28px (~82 particles, crisp jewel-sharp)
    return clamp(Math.round(68 + (size - 20) * 2.4), 68, 120);
  }

  function getCloud(count) {
    if (cloudCache.has(count)) return cloudCache.get(count);

    const rng = createRng(0x4e6f7261 ^ (count * 2654435761));
    const coreCount = Math.round(count * 0.40);
    const haloCount = Math.max(6, Math.round(count * 0.12));
    const shellCount = Math.max(12, count - coreCount - haloCount);
    const total = coreCount + shellCount + haloCount;

    const particles = new Array(total);
    let idx = 0;

    // --- Layer 0: Inner Core Cloud (~40%) ---
    for (let i = 0; i < coreCount; i++) {
      const y = 1 - ((i + 0.5) / coreCount) * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * GOLDEN_ANGLE + (rng() - 0.5) * 0.55;
      // Denser organic heart inside r ∈ [0.14, 0.67]
      const rad = 0.14 + 0.53 * Math.pow(rng(), 0.60);
      const nx = Math.cos(th) * rSlice;
      const ny = y;
      const nz = Math.sin(th) * rSlice;

      const cRoll = rng();
      const baseColor = cRoll < 0.56 ? 0 : cRoll < 0.88 ? 1 : 2;

      particles[idx++] = {
        layer: 0,
        nx,
        ny,
        nz,
        baseR: rad,
        lat: Math.asin(clamp(ny, -1, 1)),
        lon: th % TWO_PI,
        size: 0.92 + rng() * 0.48,
        alpha: 0.62 + rng() * 0.34,
        color: baseColor,
        ph: rng() * TWO_PI,
        freq: 0.7 + rng() * 0.8,
        drift: 0.35 + rng() * 0.65,
        spark: rng()
      };
    }

    // --- Layer 1: Main Fibonacci Scattered Shell (~48%) ---
    for (let i = 0; i < shellCount; i++) {
      const y = 1 - ((i + 0.5) / shellCount) * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * GOLDEN_ANGLE;
      // Slight organic jitter around the spherical shell so it feels volumetric, not rigid mesh
      const jx = (rng() - 0.5) * 0.085;
      const jy = (rng() - 0.5) * 0.085;
      const jz = (rng() - 0.5) * 0.085;
      let nx = Math.cos(th) * rSlice + jx;
      let ny = y + jy;
      let nz = Math.sin(th) * rSlice + jz;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;

      const rad = 0.85 + rng() * 0.16;
      const cRoll = rng();
      const baseColor = cRoll < 0.30 ? 0 : cRoll < 0.64 ? 1 : cRoll < 0.88 ? 2 : 3;

      particles[idx++] = {
        layer: 1,
        nx,
        ny,
        nz,
        baseR: rad,
        lat: Math.asin(clamp(ny, -1, 1)),
        lon: th % TWO_PI,
        size: 0.74 + rng() * 0.58,
        alpha: 0.58 + rng() * 0.40,
        color: baseColor,
        ph: rng() * TWO_PI,
        freq: 0.8 + rng() * 0.9,
        drift: 0.4 + rng() * 0.8,
        spark: rng()
      };
    }

    // --- Layer 2: Soft Outer Halo Dust (~12%) ---
    for (let i = 0; i < haloCount; i++) {
      const y = 1 - ((i + 0.5) / haloCount) * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * GOLDEN_ANGLE + (rng() - 0.5) * 1.1;
      const nx = Math.cos(th) * rSlice;
      const ny = y;
      const nz = Math.sin(th) * rSlice;
      const rad = 1.07 + rng() * 0.25;

      particles[idx++] = {
        layer: 2,
        nx,
        ny,
        nz,
        baseR: rad,
        lat: Math.asin(clamp(ny, -1, 1)),
        lon: th % TWO_PI,
        size: 0.44 + rng() * 0.36,
        alpha: 0.22 + rng() * 0.28,
        color: rng() < 0.52 ? 2 : 3,
        ph: rng() * TWO_PI,
        freq: 0.45 + rng() * 0.75,
        drift: 0.6 + rng() * 0.9,
        spark: rng()
      };
    }

    cloudCache.set(count, particles);
    return particles;
  }

  /* --------------------------------------------------------------------------
   * Global Engine State (Single Shared RAF Loop, Smooth Parameter Damping)
   * -------------------------------------------------------------------------- */
  const instances = new Map(); // HTMLCanvasElement -> InstanceRecord

  const engine = {
    rafId: 0,
    lastNow: 0,
    simTime: 0,
    shellYaw: 0,
    coreYaw: 0,
    haloYaw: 0,

    // State machine
    baseMode: 'idle', // 'idle' | 'thinking' | 'listening' | 'receiving' | 'resonance'
    convergeStartMs: -1,
    convergeDurationMs: CONVERGE_DURATION_MS,
    convergeStrength: 1.0,

    // Smoothly interpolated live physics parameters
    params: { ...STATE_PROFILES.idle },

    // Pointer tracking
    pointerActive: false,
    pointerX: 0,
    pointerY: 0,
    pointerListenersBound: false,
    resizeBound: false,
    reducedMotion: false
  };

  function checkReducedMotion() {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function onPointerMove(e) {
    engine.pointerActive = true;
    engine.pointerX = e.clientX;
    engine.pointerY = e.clientY;
  }

  function onPointerLeave() {
    engine.pointerActive = false;
  }

  function onResize() {
    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
    for (const [canvas, inst] of instances) {
      if (!canvas.isConnected) continue;
      if (inst.dpr !== dpr) {
        inst.dpr = dpr;
        canvas.width = Math.round(inst.size * dpr);
        canvas.height = Math.round(inst.size * dpr);
      }
      inst.rectDirty = true;
    }
  }

  function bindGlobalListeners() {
    if (typeof window === 'undefined') return;
    if (!engine.pointerListenersBound) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave, { passive: true });
      window.addEventListener('blur', onPointerLeave, { passive: true });
      engine.pointerListenersBound = true;
    }
    if (!engine.resizeBound) {
      window.addEventListener('resize', onResize, { passive: true });
      engine.resizeBound = true;
    }
  }

  function unbindGlobalListeners() {
    if (typeof window === 'undefined') return;
    if (engine.pointerListenersBound) {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      engine.pointerListenersBound = false;
    }
    if (engine.resizeBound) {
      window.removeEventListener('resize', onResize);
      engine.resizeBound = false;
    }
  }

  /* --------------------------------------------------------------------------
   * Instance Creation & Caching
   * -------------------------------------------------------------------------- */
  function createInstance(canvas, size, dpr, variant) {
    const count = densityForSize(size);
    const cloud = getCloud(count);
    const n = cloud.length;

    // Pre-allocated projection slots & persistent depth-order array (zero GC churn)
    const slots = new Array(n);
    const order = new Array(n);
    for (let i = 0; i < n; i++) {
      slots[i] = {
        x: 0,
        y: 0,
        z: 0,
        r: 1,
        a: 0.5,
        c: 0,
        tier: 1,
        glint: 0
      };
      order[i] = slots[i];
    }

    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    return {
      canvas,
      ctx: canvas.getContext('2d'),
      size,
      dpr,
      variant: variant === 'peer' ? 'peer' : 'nora',
      count,
      cloud,
      slots,
      order,
      tiltX: 0,
      tiltY: 0,
      rect: null,
      rectStamp: 0,
      rectDirty: true
    };
  }

  /* --------------------------------------------------------------------------
   * Converge Envelope (700ms inward tightening + luminous flash + elastic settle)
   * -------------------------------------------------------------------------- */
  function evaluateConverge(now) {
    if (engine.convergeStartMs < 0) {
      return { active: false, scaleMul: 1, spinBoost: 0, glow: 0, ringP: -1 };
    }
    const elapsed = now - engine.convergeStartMs;
    const dur = engine.convergeDurationMs;
    if (elapsed >= dur) {
      engine.convergeStartMs = -1;
      return { active: false, scaleMul: 1, spinBoost: 0, glow: 0, ringP: -1 };
    }

    const p = clamp(elapsed / dur, 0, 1);
    const str = engine.convergeStrength;

    // Phase 1 (0..0.34): crisp inward contraction to 0.78x
    // Phase 2 (0.34..1.0): elastic settle back to 1.0x with subtle 1.045x overshoot
    let scaleDelta;
    if (p < 0.34) {
      const u = p / 0.34;
      const ease = u * u * (3 - 2 * u);
      scaleDelta = -0.22 * ease;
    } else {
      const u = (p - 0.34) / 0.66;
      // Smooth damped cosine rebound from -0.22 -> +0.045 -> 0
      const decay = Math.exp(-3.8 * u);
      const osc = Math.cos(u * Math.PI * 1.65);
      scaleDelta = -0.22 * decay * osc * (1 - u);
    }

    const glow = Math.pow(Math.sin(Math.pow(p, 0.62) * Math.PI), 2) * str;
    const spinBoost = Math.sin(p * Math.PI) * 1.45 * str;
    const ringP = p > 0.14 ? (p - 0.14) / 0.86 : -1;

    return {
      active: true,
      scaleMul: 1 + scaleDelta * str,
      spinBoost,
      glow,
      ringP
    };
  }

  /* --------------------------------------------------------------------------
   * Per-Instance Pointer Parallax
   * -------------------------------------------------------------------------- */
  function updateParallax(inst, now, dt) {
    // Mini icons (< 40px) stay calm & anchored without pointer tilt
    if (inst.size < 40) {
      inst.tiltX = 0;
      inst.tiltY = 0;
      return;
    }

    let targetX = 0;
    let targetY = 0;

    if (engine.pointerActive) {
      // Refresh bounding rect cleanly at most ~6x/sec while pointer is active
      if (inst.rectDirty || !inst.rect || now - inst.rectStamp > 160) {
        inst.rect = inst.canvas.getBoundingClientRect();
        inst.rectStamp = now;
        inst.rectDirty = false;
      }

      const rect = inst.rect;
      if (rect && rect.width > 0 && rect.height > 0) {
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = engine.pointerX - cx;
        const dy = engine.pointerY - cy;
        const dist = Math.hypot(dx, dy);
        const reach = Math.max(inst.size * 2.4, 180);

        if (dist < reach) {
          const normR = dist / reach;
          const falloff = (1 - normR * normR);
          const influence = falloff * falloff;
          const nx = clamp(dx / (inst.size * 0.75), -1.35, 1.35);
          const ny = clamp(dy / (inst.size * 0.75), -1.35, 1.35);
          const maxTilt = inst.size >= 90 ? 0.36 : 0.22;
          targetY = nx * maxTilt * influence;
          targetX = -ny * maxTilt * influence;
        }
      }
    }

    inst.tiltX = damp(inst.tiltX, targetX, 6.5, dt);
    inst.tiltY = damp(inst.tiltY, targetY, 6.5, dt);
  }

  /* --------------------------------------------------------------------------
   * Volumetric 3D Render for a Single Orb Instance
   * -------------------------------------------------------------------------- */
  function renderInstance(inst, now, dt, conv) {
    const { ctx, size, dpr, cloud, slots, order, variant } = inst;
    if (!ctx) return;

    const sprites = ensureSpriteBank(variant);
    if (!sprites) return;
    const isPeer = variant === 'peer';

    updateParallax(inst, now, dt);

    const P = engine.params;
    const t = engine.simTime;
    const isHero = size >= 90;
    const isMedium = size >= 44 && size < 90;
    const isMini = size < 44;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const cx = size * 0.5;
    const cy = size * 0.5;

    // Gentle living breath + converge radial pulse
    const breath = 1 + Math.sin(t * P.breathFreq) * P.breathAmp
                     + Math.sin(t * P.breathFreq * 1.73 + 1.1) * (P.breathAmp * 0.35);
    const baseRadiusRatio = isMini ? 0.385 : 0.352;
    const rad = size * baseRadiusRatio * (P.radiusScale || 1.0) * breath * conv.scaleMul;

    const auraGain = P.auraGain + conv.glow * 0.55;
    const parallaxPx = inst.tiltY * size * 0.055;
    const parallaxPy = -inst.tiltX * size * 0.055;

    // ========================================================================
    // PASS 1: Daylight Optical Halo + Precision Orbital Ring (source-over!)
    // ========================================================================
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    if (!isMini) {
      const outerHaloR = size * 0.49;
      const gHalo = ctx.createRadialGradient(
        cx - parallaxPx * 0.3,
        cy - parallaxPy * 0.3,
        rad * 0.08,
        cx,
        cy,
        outerHaloR
      );
      if (isPeer) {
        gHalo.addColorStop(0.0, `rgba(124, 58, 237, ${(0.13 * auraGain).toFixed(4)})`);
        gHalo.addColorStop(0.50, `rgba(168, 85, 247, ${(0.06 * auraGain).toFixed(4)})`);
        gHalo.addColorStop(1.0, 'rgba(168, 85, 247, 0)');
      } else {
        gHalo.addColorStop(0.0, `rgba(79, 70, 229, ${(0.13 * auraGain).toFixed(4)})`);
        gHalo.addColorStop(0.50, `rgba(14, 165, 233, ${(0.06 * auraGain).toFixed(4)})`);
        gHalo.addColorStop(1.0, 'rgba(14, 165, 233, 0)');
      }
      ctx.fillStyle = gHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, outerHaloR, 0, TWO_PI);
      ctx.fill();

      // Delicate holographic orbital precision ring on hero orb
      if (isHero) {
        ctx.strokeStyle = isPeer ? 'rgba(124, 58, 237, 0.20)' : 'rgba(79, 70, 229, 0.18)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy,
          rad * 1.18,
          rad * 1.06,
          Math.sin(t * 0.25) * 0.18 - 0.32,
          0,
          TWO_PI
        );
        ctx.stroke();
      }
    } else {
      const gMini = ctx.createRadialGradient(cx - rad * 0.12, cy - rad * 0.12, 0, cx, cy, size * 0.49);
      if (isPeer) {
        gMini.addColorStop(0.0, `rgba(124, 58, 237, ${(0.16 * auraGain).toFixed(4)})`);
        gMini.addColorStop(0.62, `rgba(168, 85, 247, ${(0.06 * auraGain).toFixed(4)})`);
        gMini.addColorStop(1.0, 'rgba(168, 85, 247, 0)');
      } else {
        gMini.addColorStop(0.0, `rgba(14, 165, 233, ${(0.16 * auraGain).toFixed(4)})`);
        gMini.addColorStop(0.62, `rgba(79, 70, 229, ${(0.06 * auraGain).toFixed(4)})`);
        gMini.addColorStop(1.0, 'rgba(79, 70, 229, 0)');
      }
      ctx.fillStyle = gMini;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.49, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();

    // ========================================================================
    // PASS 2: 3D Layer Kinematics, Organic Curl/Wave Displacement & Projection
    // ========================================================================
    const basePitch = 0.24 + Math.sin(t * P.pitchFreq) * P.pitchAmp;
    const shellYaw = engine.shellYaw;
    const coreYaw = engine.coreYaw;
    const haloYaw = engine.haloYaw;

    // Precompute trig for each layer (including layered parallax response)
    const shRx = basePitch + inst.tiltX;
    const shRy = shellYaw + inst.tiltY;
    const cosShX = Math.cos(shRx), sinShX = Math.sin(shRx);
    const cosShY = Math.cos(shRy), sinShY = Math.sin(shRy);

    const coRx = -basePitch * 0.55 + Math.cos(t * 0.29) * 0.14 + inst.tiltX * 0.65;
    const coRy = coreYaw + inst.tiltY * 0.65;
    const cosCoX = Math.cos(coRx), sinCoX = Math.sin(coRx);
    const cosCoY = Math.cos(coRy), sinCoY = Math.sin(coRy);

    const haRx = basePitch * 0.4 + Math.sin(t * 0.21 + 1.4) * 0.1 + inst.tiltX * 1.25;
    const haRy = haloYaw + inst.tiltY * 1.25;
    const cosHaX = Math.cos(haRx), sinHaX = Math.sin(haRx);
    const cosHaY = Math.cos(haRy), sinHaY = Math.sin(haRy);

    const fov = 3.35;
    const flowT = t * P.curlSpeed;
    const rippleT = t * P.rippleSpeed;
    const curlAmp = P.curlAmp;
    const radialWaveAmp = P.radialWaveAmp;
    const twistAmp = P.twistAmp;
    const rippleAmp = P.rippleAmp;
    const shimmerGain = P.shimmerGain + conv.glow * 0.65;

    // Base dot radius scaled harmoniously for Hero (140px), Medium (56px), Mini (26px)
    const dotUnit = isHero
      ? size * 0.0178
      : isMedium
        ? size * 0.0255
        : size * 0.039;

    const n = cloud.length;
    for (let i = 0; i < n; i++) {
      const p = cloud[i];
      const slot = slots[i];

      let x = p.nx;
      let y = p.ny;
      let z = p.nz;
      let r = p.baseR;
      let xRot, yRot, zRot;
      let crest = 0;

      if (p.layer === 0) {
        // --- INNER CORE CLOUD: slower counter-rotation + soft internal pulse ---
        const corePulse = 1 + 0.045 * Math.sin(t * 1.45 * p.freq + p.ph);
        // Subtle inward compaction during converge
        const coreRad = r * corePulse * (1 - conv.glow * 0.12);
        const px0 = x * coreRad;
        const py0 = y * coreRad;
        const pz0 = z * coreRad;

        const x1 = px0 * cosCoY - pz0 * sinCoY;
        const z1 = px0 * sinCoY + pz0 * cosCoY;
        yRot = py0 * cosCoX - z1 * sinCoX;
        zRot = py0 * sinCoX + z1 * cosCoX;
        xRot = x1;
      } else if (p.layer === 1) {
        // --- MAIN FIBONACCI SHELL: organic 3D curl + simplex-like wave breathing ---
        // Multi-octave trigonometric flow field
        const w1 = Math.sin(x * 2.4 + flowT * 1.05) * Math.cos(y * 2.2 - flowT * 0.78) * Math.sin(z * 2.6 + flowT * 0.64);
        const w2 = Math.cos(x * 3.8 - flowT * 0.85 + y * 1.8) * Math.sin(z * 3.4 + flowT * 1.15);
        const wave = w1 * 0.65 + w2 * 0.35;
        crest = wave;

        // Tangent curl vector (cross product of unit normal with smooth 3D field)
        const fx = Math.sin(y * 2.7 + flowT * 0.92) + Math.cos(z * 2.3 - flowT * 0.74);
        const fy = Math.sin(z * 2.5 + flowT * 0.84) + Math.cos(x * 2.4 + flowT * 0.66);
        const fz = Math.sin(x * 2.6 - flowT * 0.88) + Math.cos(y * 2.5 + flowT * 0.71);
        const tx = y * fz - z * fy;
        const ty = z * fx - x * fz;
        const tz = x * fy - y * fx;

        // Receiving harmonic latitude ripple
        const harmonic = rippleAmp > 0.001
          ? Math.sin(p.lat * 5.2 - rippleT) * rippleAmp * (0.65 + 0.35 * Math.cos(p.lon * 2.0 + t * 1.1))
          : 0;

        const rEff = r + wave * radialWaveAmp + harmonic + Math.sin(t * 1.7 * p.freq + p.ph) * 0.016;
        let px0 = x * rEff + tx * curlAmp;
        let py0 = y * rEff + ty * curlAmp;
        let pz0 = z * rEff + tz * curlAmp;

        // Helical swirl twist during thinking / converge
        const swirl = twistAmp + conv.spinBoost * 0.25;
        if (swirl > 0.004) {
          const ang = py0 * swirl * Math.sin(t * 1.4 + 0.5);
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx1 = px0 * ca - pz0 * sa;
          const nz1 = px0 * sa + pz0 * ca;
          px0 = nx1;
          pz0 = nz1;
        }

        const x1 = px0 * cosShY - pz0 * sinShY;
        const z1 = px0 * sinShY + pz0 * cosShY;
        yRot = py0 * cosShX - z1 * sinShX;
        zRot = py0 * sinShX + z1 * cosShX;
        xRot = x1;
      } else {
        // --- SOFT OUTER HALO DUST: slow orbital drift & delicate bobbing ---
        const haloScale = isMini ? 0.90 : 1.0;
        const driftR = r * haloScale + Math.sin(t * 0.75 * p.freq + p.ph) * 0.055;
        const bobY = Math.cos(t * 0.62 * p.drift + p.ph) * 0.05;
        const px0 = x * driftR;
        const py0 = y * driftR + bobY;
        const pz0 = z * driftR;

        const x1 = px0 * cosHaY - pz0 * sinHaY;
        const z1 = px0 * sinHaY + pz0 * cosHaY;
        yRot = py0 * cosHaX - z1 * sinHaX;
        zRot = py0 * sinHaX + z1 * cosHaX;
        xRot = x1;
      }

      // True 3D perspective projection
      const persp = fov / (fov - zRot);
      slot.x = cx + xRot * rad * persp;
      slot.y = cy + yRot * rad * persp;
      slot.z = zRot;

      // Normalized depth d ∈ [0, 1] (0 = farthest back, 1 = closest front)
      const depthNorm = clamp((zRot + 1.25) / 2.5, 0, 1);

      // Rotated normal for directional key light & Fresnel rim
      const invLen = 1 / (Math.hypot(xRot, yRot, zRot) || 1);
      const rnx = xRot * invLen;
      const rny = yRot * invLen;
      const rnz = zRot * invLen;
      const lightDot = rnx * LIGHT_X + rny * LIGHT_Y + rnz * LIGHT_Z;
      const rim = Math.pow(1 - Math.max(0, rnz), 2.0);

      // Optical Depth-of-Field sizing & alpha falloff
      if (p.layer === 0) {
        // Inner core: dense, rich navy/steel depth
        const dofSize = (0.72 + depthNorm * 0.56) * persp;
        slot.r = dotUnit * p.size * dofSize * 1.08;
        slot.a = p.alpha * (0.24 + depthNorm * 0.64) * (1 + conv.glow * 0.18);
        slot.c = lightDot > 0.58 && rnz > 0.2 ? Math.min(2, p.color + 1) : p.color;
        slot.tier = isMini ? 0 : (zRot > 0.18 ? 1 : 2);
        slot.glint = 0;
      } else if (p.layer === 1) {
        // Main Fibonacci shell: crisp front focus, soft receding back, specular light gradient
        const dofSize = (0.64 + depthNorm * 0.68) * persp;
        slot.r = dotUnit * p.size * dofSize;

        // Alpha falloff: back hemisphere recedes gracefully, front is crisp & luminous
        const baseA = p.alpha * (0.16 + Math.pow(depthNorm, 1.35) * 0.84);
        slot.a = clamp(baseA * (1 + conv.glow * 0.22 + (rim > 0.45 ? 0.12 : 0)), 0.08, 0.98);

        // Lighting-driven palette mapping across strict 4-color cool ramp
        let col = p.color;
        const litScore = lightDot + crest * 0.35 + conv.glow * 0.42;
        if (rnz > 0.12 && litScore > 0.62) {
          col = 3; // Crisp ice-blue specular highlight
        } else if (rnz > -0.05 && (litScore > 0.24 || rim > 0.52)) {
          col = Math.max(col, 2); // Atmospheric cerulean
        } else if (lightDot < -0.22) {
          col = Math.min(col, 1); // Shadow side holds rich navy / steel contrast
        }
        slot.c = col;

        // Sharp sprite in front, mid in transition, soft DoF bokeh in back
        slot.tier = isMini
          ? (zRot >= -0.1 ? 0 : 1)
          : (zRot > 0.24 ? 0 : zRot > -0.22 ? 1 : 2);

        // Subtle crisp ice-blue specular pinpoint on brightest key-lit front wave crests
        if (!isMini && rnz > 0.28 && litScore > 0.54 && p.spark > 0.56) {
          const twinkle = 0.55 + 0.45 * Math.sin(t * 2.6 * p.freq + p.ph);
          slot.glint = clamp((litScore - 0.50) * 1.45 * shimmerGain * twinkle, 0, 0.85);
        } else {
          slot.glint = 0;
        }
      } else {
        // Outer halo dust: fine faint specks softly twinkling around silhouette
        const twinkle = 0.5 + 0.5 * Math.sin(t * 1.45 * p.freq + p.ph);
        const dofSize = (0.68 + depthNorm * 0.45) * persp;
        slot.r = dotUnit * p.size * dofSize;
        slot.a = p.alpha * (0.35 + depthNorm * 0.65) * (0.62 + 0.38 * twinkle) * (1 + conv.glow * 0.35);
        slot.c = p.color;
        slot.tier = isMini ? 1 : 2;
        slot.glint = 0;
      }
    }

    // ========================================================================
    // PASS 3: O(N) In-Place Insertion Sort on Persistent Depth Order
    // (Frame-to-frame z-order is nearly sorted, so insertion sort is linear!)
    // ========================================================================
    for (let i = 1; i < n; i++) {
      const cur = order[i];
      const curZ = cur.z;
      let j = i - 1;
      while (j >= 0 && order[j].z > curZ) {
        order[j + 1] = order[j];
        j--;
      }
      order[j + 1] = cur;
    }

    // ========================================================================
    // PASS 4: Daylight Optical Depth (source-over Back -> Glass Lens Veil -> Crisp Front)
    // ========================================================================
    let veilDrawn = isMini;
    ctx.globalCompositeOperation = 'source-over';

    for (let i = 0; i < n; i++) {
      const s = order[i];

      if (!veilDrawn && s.z >= 0) {
        veilDrawn = true;
        drawMidPlaneVeil(ctx, cx, cy, rad, auraGain, conv, P, t, isHero, isPeer);
      }

      if (s.a <= 0.015) continue;

      const spriteSet = s.tier === 0 ? sprites.sharp : s.tier === 1 ? sprites.mid : sprites.soft;
      const sprite = spriteSet[s.c];
      const d = s.r * 2.65;

      ctx.globalAlpha = s.z >= 0 ? clamp(s.a * 0.96, 0.34, 0.98) : clamp(s.a * 0.56, 0.18, 0.54);
      ctx.drawImage(sprite, s.x - d * 0.5, s.y - d * 0.5, d, d);

      if (s.glint > 0.06) {
        const gd = d * 1.5;
        ctx.globalAlpha = s.glint * 0.82;
        ctx.drawImage(sprites.glint, s.x - gd * 0.5, s.y - gd * 0.5, gd, gd);
      }
    }

    if (!veilDrawn) {
      drawMidPlaneVeil(ctx, cx, cy, rad, auraGain, conv, P, t, isHero, isPeer);
    }

    // ========================================================================
    // PASS 5: Ephemeral Precision Ring on Converge / Harmonic Wave on Receiving
    // ========================================================================
    if (!isMini && conv.ringP >= 0) {
      const rp = conv.ringP;
      const ringR = rad * (0.64 + rp * 0.72);
      const ringA = Math.sin(rp * Math.PI) * (1 - rp) * 0.42 * engine.convergeStrength;
      if (ringA > 0.01) {
        ctx.globalAlpha = ringA;
        ctx.strokeStyle = 'rgb(79, 70, 229)';
        ctx.lineWidth = isHero ? 1.25 : 0.9;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, TWO_PI);
        ctx.stroke();
      }
    } else if ((isHero || (isMedium && engine.baseMode === 'resonance')) && P.rippleAmp > 0.03) {
      // Soft atmospheric wave when in 'receiving' or synchronized 'resonance' state
      const waveP = (t * (engine.baseMode === 'resonance' ? 0.42 : 0.48)) % 1;
      const waveR = rad * (0.84 + waveP * 0.46);
      const waveA = Math.sin(waveP * Math.PI) * (1 - waveP) * 0.22 * (P.rippleAmp / 0.072);
      if (waveA > 0.008) {
        ctx.globalAlpha = waveA;
        ctx.strokeStyle = isPeer ? 'rgb(168, 85, 247)' : 'rgb(56, 189, 248)';
        ctx.lineWidth = isHero ? 1.05 : 0.9;
        ctx.beginPath();
        ctx.arc(cx, cy, waveR, 0, TWO_PI);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1;
  }

  function drawMidPlaneVeil(ctx, cx, cy, rad, auraGain, conv, P, t, isHero, isPeer) {
    // Translucent daylight optical glass core lens separating back from front hemisphere
    const veilCx = cx - rad * 0.15;
    const veilCy = cy - rad * 0.16;
    const veilR = rad * 0.86;
    const coreFlash = conv.glow * 0.18;
    const thinkGlow = P.twistAmp > 0.1 ? 0.035 * (0.5 + 0.5 * Math.sin(t * 3.2)) : 0;

    ctx.globalAlpha = 1;
    const gVeil = ctx.createRadialGradient(veilCx, veilCy, 0, cx, cy, veilR);
    if (isPeer) {
      gVeil.addColorStop(0.0, `rgba(255, 255, 255, ${clamp(0.46 + coreFlash, 0.3, 0.68).toFixed(4)})`);
      gVeil.addColorStop(0.48, `rgba(168, 85, 247, ${clamp(0.11 * auraGain + thinkGlow, 0, 0.26).toFixed(4)})`);
      gVeil.addColorStop(0.84, `rgba(124, 58, 237, ${clamp(0.07 * auraGain, 0, 0.18).toFixed(4)})`);
      gVeil.addColorStop(1.0, 'rgba(124, 58, 237, 0)');
    } else {
      gVeil.addColorStop(0.0, `rgba(255, 255, 255, ${clamp(0.46 + coreFlash, 0.3, 0.68).toFixed(4)})`);
      gVeil.addColorStop(0.48, `rgba(14, 165, 233, ${clamp(0.11 * auraGain + thinkGlow, 0, 0.26).toFixed(4)})`);
      gVeil.addColorStop(0.84, `rgba(79, 70, 229, ${clamp(0.07 * auraGain, 0, 0.18).toFixed(4)})`);
      gVeil.addColorStop(1.0, 'rgba(79, 70, 229, 0)');
    }

    ctx.fillStyle = gVeil;
    ctx.beginPath();
    ctx.arc(cx, cy, veilR, 0, TWO_PI);
    ctx.fill();

    if (isHero) {
      const gRim = ctx.createRadialGradient(cx, cy, rad * 0.74, cx, cy, rad * 1.02);
      gRim.addColorStop(0.0, 'rgba(14, 165, 233, 0)');
      gRim.addColorStop(0.80, `rgba(${isPeer ? '124, 58, 237' : '79, 70, 229'}, ${clamp(0.09 * auraGain + coreFlash * 0.25, 0, 0.22).toFixed(4)})`);
      gRim.addColorStop(1.0, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = gRim;
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 1.02, 0, TWO_PI);
      ctx.fill();
    }
  }

  /* --------------------------------------------------------------------------
   * Single Shared requestAnimationFrame Loop (Auto-Pruning & Auto-Idle)
   * -------------------------------------------------------------------------- */
  function pruneDisconnected() {
    for (const canvas of instances.keys()) {
      if (!canvas.isConnected) {
        instances.delete(canvas);
      }
    }
  }

  function stepPhysics(now) {
    if (!engine.lastNow) engine.lastNow = now;
    // Clamp dt cleanly so tab switches never cause physics jumps
    const rawDt = Math.min(Math.max((now - engine.lastNow) * 0.001, 0), 0.05);
    engine.lastNow = now;

    const motionScale = engine.reducedMotion ? 0.35 : 1.0;
    const dt = rawDt * motionScale;

    const target = STATE_PROFILES[engine.baseMode] || STATE_PROFILES.idle;
    const P = engine.params;
    const blendRate = 4.6;

    P.shellYawRate = damp(P.shellYawRate, target.shellYawRate, blendRate, rawDt);
    P.coreYawRate = damp(P.coreYawRate, target.coreYawRate, blendRate, rawDt);
    P.haloYawRate = damp(P.haloYawRate, target.haloYawRate, blendRate, rawDt);
    P.pitchAmp = damp(P.pitchAmp, target.pitchAmp, blendRate, rawDt);
    P.pitchFreq = damp(P.pitchFreq, target.pitchFreq, blendRate, rawDt);
    P.breathAmp = damp(P.breathAmp, target.breathAmp, blendRate, rawDt);
    P.breathFreq = damp(P.breathFreq, target.breathFreq, blendRate, rawDt);
    P.radiusScale = damp(P.radiusScale ?? 1.0, target.radiusScale ?? 1.0, blendRate, rawDt);
    P.curlAmp = damp(P.curlAmp, target.curlAmp, blendRate, rawDt);
    P.curlSpeed = damp(P.curlSpeed, target.curlSpeed, blendRate, rawDt);
    P.radialWaveAmp = damp(P.radialWaveAmp, target.radialWaveAmp, blendRate, rawDt);
    P.twistAmp = damp(P.twistAmp, target.twistAmp, blendRate, rawDt);
    P.rippleAmp = damp(P.rippleAmp, target.rippleAmp, blendRate, rawDt);
    P.rippleSpeed = damp(P.rippleSpeed, target.rippleSpeed, blendRate, rawDt);
    P.auraGain = damp(P.auraGain, target.auraGain, blendRate, rawDt);
    P.shimmerGain = damp(P.shimmerGain, target.shimmerGain, blendRate, rawDt);

    const conv = evaluateConverge(now);

    engine.simTime += dt;
    engine.shellYaw += (P.shellYawRate + conv.spinBoost) * dt;
    engine.coreYaw += (P.coreYawRate - conv.spinBoost * 0.65) * dt;
    engine.haloYaw += (P.haloYawRate + conv.spinBoost * 0.25) * dt;

    return { dt: rawDt, conv };
  }

  function tick(now) {
    engine.rafId = 0;

    pruneDisconnected();
    if (instances.size === 0) {
      engine.lastNow = 0;
      return;
    }

    if (typeof document !== 'undefined' && document.hidden) {
      engine.lastNow = now;
      engine.rafId = requestAnimationFrame(tick);
      return;
    }

    const { dt, conv } = stepPhysics(now);

    for (const inst of instances.values()) {
      renderInstance(inst, now, dt, conv);
    }

    engine.rafId = requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (instances.size === 0) return;
    if (!engine.rafId && typeof requestAnimationFrame === 'function') {
      engine.lastNow = 0;
      engine.rafId = requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (engine.rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(engine.rafId);
    }
    engine.rafId = 0;
    engine.lastNow = 0;
  }

  /* --------------------------------------------------------------------------
   * Public API
   * -------------------------------------------------------------------------- */
  function parseCanvasSize(canvas, overrideSize) {
    if (overrideSize && Number.isFinite(Number(overrideSize)) && Number(overrideSize) > 0) {
      return Math.round(Number(overrideSize));
    }
    const attr = Number(canvas.dataset && canvas.dataset.orb);
    if (Number.isFinite(attr) && attr > 0) return Math.round(attr);
    const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
    if (rect && rect.width > 0) return Math.round(rect.width);
    return 140;
  }

  function mount(canvas, opts) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;

    engine.reducedMotion = checkReducedMotion();
    bindGlobalListeners();
    const variant = (opts && opts.variant) || (canvas.dataset && canvas.dataset.orbVariant) === 'peer' ? 'peer' : 'nora';
    ensureSpriteBank(variant);

    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
    const size = parseCanvasSize(canvas, opts && opts.size);

    const existing = instances.get(canvas);
    if (existing && existing.size === size && existing.dpr === dpr && existing.variant === variant) {
      existing.rectDirty = true;
      ensureLoop();
      return existing;
    }

    const inst = createInstance(canvas, size, dpr, variant);
    instances.set(canvas, inst);
    ensureLoop();
    return inst;
  }

  function mountAll(rootEl) {
    pruneDisconnected();

    const scope = rootEl && typeof rootEl.querySelectorAll === 'function'
      ? rootEl
      : (typeof document !== 'undefined' ? document : null);

    if (!scope) return 0;

    const canvases = scope.querySelectorAll('canvas[data-orb]');
    let count = 0;

    for (let i = 0; i < canvases.length; i++) {
      if (mount(canvases[i])) count++;
    }

    if (instances.size === 0) {
      stopLoop();
    } else {
      ensureLoop();
    }

    return count;
  }

  function unmountAll() {
    instances.clear();
    stopLoop();
  }

  function setState(mode) {
    const normalized = String(mode || 'idle').trim().toLowerCase();
    if (normalized === 'converge') {
      pulse({ duration: CONVERGE_DURATION_MS, strength: 1.0 });
      return 'converge';
    }
    if (Object.prototype.hasOwnProperty.call(STATE_PROFILES, normalized)) {
      engine.baseMode = normalized;
      return engine.baseMode;
    }
    engine.baseMode = 'idle';
    return engine.baseMode;
  }

  function getState() {
    if (engine.convergeStartMs >= 0) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - engine.convergeStartMs < engine.convergeDurationMs) {
        return 'converge';
      }
    }
    return engine.baseMode;
  }

  function pulse(opts) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const duration = opts && Number(opts.duration) > 120
      ? Number(opts.duration)
      : CONVERGE_DURATION_MS;
    const strength = opts && Number(opts.strength) > 0
      ? clamp(Number(opts.strength), 0.35, 1.5)
      : 1.0;

    engine.convergeStartMs = now;
    engine.convergeDurationMs = duration;
    engine.convergeStrength = strength;
    ensureLoop();
  }

  function destroy() {
    unmountAll();
    unbindGlobalListeners();
    cloudCache.clear();
    spriteBanks.nora = null;
    spriteBanks.peer = null;
  }

  const api = {
    mountAll,
    mount,
    unmountAll,
    setState,
    getState,
    pulse,
    destroy,
    PALETTE: PALETTE.map(rgb => rgb.slice())
  };

  if (typeof window !== 'undefined') {
    window.TwinParticleOrb = api;
  } else if (typeof globalThis !== 'undefined') {
    globalThis.TwinParticleOrb = api;
  }
})();
