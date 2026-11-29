import { useEffect, useRef } from 'react';

/**
 * Purely visual technical canvas + geometric elements for the initial white stage.
 * - Zero text; larger, high-contrast geometric & particle elements.
 * - Cursor-momentum physics across dots, hollow rings, diamonds, and crosshairs.
 */
export default function WhiteStageField({ active = true }) {
  const canvasRef = useRef(null);
  const ringRef = useRef(null);
  const leftNodesRef = useRef(null);
  const rightNodesRef = useRef(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const mouse = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      lastX: -9999,
      lastY: -9999,
      inside: false,
    };

    const isMobileView = window.innerWidth < 768;
    const PARTICLE_COUNT = isMobileView ? 38 : 84;
    const particles = [];
    const shapes = ['dot', 'dot', 'ring', 'diamond', 'cross'];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const initParticles = () => {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const isAccent = i % 4 === 0;
        const shape = shapes[i % shapes.length];
        const size = isMobileView
          ? isAccent
            ? 1.8 + Math.random() * 1.0
            : 1.2 + Math.random() * 0.9
          : isAccent
            ? 3.4 + Math.random() * 1.8
            : 2.2 + Math.random() * 1.8;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          baseVx: (Math.random() - 0.5) * 0.35,
          baseVy: (Math.random() - 0.5) * 0.35,
          size,
          isAccent,
          shape,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.015,
          alpha: isAccent ? 0.72 : 0.32 + Math.random() * 0.22,
        });
      }
    };

    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;

      if (mouse.lastX !== -9999) {
        mouse.vx = (nx - mouse.lastX) * 0.55;
        mouse.vy = (ny - mouse.lastY) * 0.55;
      }
      mouse.x = nx;
      mouse.y = ny;
      mouse.lastX = nx;
      mouse.lastY = ny;
      mouse.inside = true;

      const normX = nx / (width || 1) - 0.5;
      const normY = ny / (height || 1) - 0.5;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${normX * 22}px, ${normY * 22}px, 0)`;
      }
      if (leftNodesRef.current) {
        leftNodesRef.current.style.transform = `translate3d(${normX * -28}px, ${normY * -20}px, 0)`;
      }
      if (rightNodesRef.current) {
        rightNodesRef.current.style.transform = `translate3d(${normX * 28}px, ${normY * 20}px, 0)`;
      }
    };

    const onMouseLeave = () => {
      mouse.inside = false;
      mouse.lastX = -9999;
      mouse.lastY = -9999;
    };

    resize();
    initParticles();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    const drawGridTicks = () => {
      const step = 88;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.09)';
      ctx.lineWidth = 1.1;
      for (let gx = step; gx < width; gx += step) {
        for (let gy = step; gy < height; gy += step) {
          ctx.beginPath();
          ctx.moveTo(gx - 4.5, gy);
          ctx.lineTo(gx + 4.5, gy);
          ctx.moveTo(gx, gy - 4.5);
          ctx.lineTo(gx, gy + 4.5);
          ctx.stroke();
        }
      }
    };

    const drawParticle = (p) => {
      const color = p.isAccent
        ? `rgba(0, 190, 100, ${p.alpha})`
        : `rgba(15, 23, 42, ${p.alpha})`;

      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.4;

      if (p.shape === 'dot') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'ring') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 1.45, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'diamond') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        const s = p.size * 1.3;
        ctx.strokeRect(-s, -s, s * 2, s * 2);
        ctx.restore();
      } else {
        // cross
        const s = p.size * 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x - s, p.y);
        ctx.lineTo(p.x + s, p.y);
        ctx.moveTo(p.x, p.y - s);
        ctx.lineTo(p.x, p.y + s);
        ctx.stroke();
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      drawGridTicks();

      // Dampen cursor velocity smoothly
      mouse.vx *= 0.92;
      mouse.vy *= 0.92;

      const influenceRadius = 210;
      const linkRadius = 145;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (mouse.inside) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);

          if (dist < influenceRadius && dist > 0.01) {
            const falloff = 1 - dist / influenceRadius;
            // Momentum transfer + radial push
            p.vx += mouse.vx * falloff * 0.22;
            p.vy += mouse.vy * falloff * 0.22;
            p.vx += (dx / dist) * falloff * 0.42;
            p.vy += (dy / dist) * falloff * 0.42;
          }
        }

        // Spring velocity smoothly back toward gentle ambient drift
        p.vx += (p.baseVx - p.vx) * 0.032;
        p.vy += (p.baseVy - p.vy) * 0.032;

        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;

        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;
        if (p.y < -16) p.y = height + 16;
        if (p.y > height + 16) p.y = -16;
      }

      // Draw constellation links
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkRadius) {
            const alpha = (1 - dist / linkRadius) * 0.22;
            ctx.strokeStyle =
              a.isAccent || b.isAccent
                ? `rgba(0, 185, 98, ${alpha * 1.45})`
                : `rgba(15, 23, 42, ${alpha})`;
            ctx.lineWidth = 1.05;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw subtle cursor field ring when hovering
      if (mouse.inside) {
        const speed = Math.min(Math.hypot(mouse.vx, mouse.vy), 30);
        ctx.strokeStyle = `rgba(0, 195, 105, ${0.14 + speed * 0.008})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 34 + speed * 0.8, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw particles
      for (let i = 0; i < particles.length; i++) {
        drawParticle(particles[i]);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [active]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Interactive cursor-momentum particle canvas */}
      <canvas ref={canvasRef} className="h-full w-full" />

      {/* Large concentric orbital reticle behind the laptop */}
      <div
        ref={ringRef}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 ease-out"
        style={{
          width: 'min(94vw, 82vh, 880px)',
          height: 'min(94vw, 82vh, 880px)',
        }}
      >
        <svg viewBox="0 0 600 600" className="h-full w-full" fill="none">
          {/* Outer rotating dashed ring */}
          <g className="origin-center animate-[spin_50s_linear_infinite]">
            <circle
              cx="300"
              cy="300"
              r="282"
              stroke="rgba(15,23,42,0.13)"
              strokeWidth="1.5"
              strokeDasharray="6 10"
            />
            <path
              d="M 300 18 A 282 282 0 0 1 498 98"
              stroke="rgba(0,195,105,0.6)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 300 582 A 282 282 0 0 1 102 502"
              stroke="rgba(0,195,105,0.5)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Orbital nodes */}
            <circle cx="300" cy="18" r="4.5" fill="#00c96d" />
            <circle cx="300" cy="582" r="4.5" fill="#00c96d" />
          </g>

          {/* Mid counter-rotating precision ring */}
          <g className="origin-center animate-[spin_38s_linear_infinite_reverse]">
            <circle
              cx="300"
              cy="300"
              r="242"
              stroke="rgba(15,23,42,0.10)"
              strokeWidth="1.2"
              strokeDasharray="2 14"
            />
            <path
              d="M 65 245 A 242 242 0 0 1 135 125"
              stroke="rgba(15,23,42,0.28)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M 535 355 A 242 242 0 0 1 465 475"
              stroke="rgba(15,23,42,0.28)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>

          {/* Inner clean technical ring */}
          <circle
            cx="300"
            cy="300"
            r="205"
            stroke="rgba(0,195,105,0.18)"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      {/* Left floating technical geometry (hexagonal wireframe + circuit nodes) */}
      <div
        ref={leftNodesRef}
        className="absolute left-[4%] top-1/2 hidden -translate-y-1/2 transition-transform duration-300 ease-out lg:block"
      >
        <svg width="160" height="240" viewBox="0 0 160 240" fill="none">
          {/* Rotating isometric hexagon */}
          <g className="origin-[64px_70px] animate-[spin_28s_linear_infinite]">
            <polygon
              points="64,22 106,46 106,94 64,118 22,94 22,46"
              stroke="rgba(15,23,42,0.22)"
              strokeWidth="1.6"
            />
            <polygon
              points="64,38 92,54 92,86 64,102 36,86 36,54"
              stroke="rgba(0,195,105,0.5)"
              strokeWidth="1.4"
            />
            <circle cx="64" cy="22" r="3.5" fill="#00c96d" />
            <circle cx="64" cy="118" r="3.5" fill="rgba(15,23,42,0.45)" />
          </g>

          {/* Circuit trace */}
          <path
            d="M 64 134 L 64 166 L 108 190 L 146 190"
            stroke="rgba(15,23,42,0.22)"
            strokeWidth="1.5"
          />
          <circle cx="64" cy="134" r="4" stroke="rgba(15,23,42,0.35)" strokeWidth="1.5" fill="#fafafa" />
          <circle cx="108" cy="190" r="3.5" fill="#00c96d" />
          <circle cx="146" cy="190" r="5" stroke="#00c96d" strokeWidth="1.8" fill="#fafafa" />
        </svg>
      </div>

      {/* Right floating technical geometry (radar arcs + circuit nodes) */}
      <div
        ref={rightNodesRef}
        className="absolute right-[4%] top-1/2 hidden -translate-y-1/2 transition-transform duration-300 ease-out lg:block"
      >
        <svg width="160" height="240" viewBox="0 0 160 240" fill="none">
          {/* Circuit trace */}
          <path
            d="M 14 54 L 56 54 L 94 82 L 94 116"
            stroke="rgba(15,23,42,0.22)"
            strokeWidth="1.5"
          />
          <circle cx="14" cy="54" r="5" stroke="#00c96d" strokeWidth="1.8" fill="#fafafa" />
          <circle cx="56" cy="54" r="3.5" fill="#00c96d" />

          {/* Concentric target / radar node */}
          <g className="origin-[94px_166px] animate-[spin_24s_linear_infinite_reverse]">
            <circle
              cx="94"
              cy="166"
              r="46"
              stroke="rgba(15,23,42,0.18)"
              strokeWidth="1.5"
              strokeDasharray="5 7"
            />
            <path
              d="M 94 120 A 46 46 0 0 1 140 166"
              stroke="rgba(0,195,105,0.65)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle
              cx="94"
              cy="166"
              r="26"
              stroke="rgba(15,23,42,0.22)"
              strokeWidth="1.4"
            />
          </g>
          <circle cx="94" cy="166" r="5" fill="#00c96d" />
          <circle cx="94" cy="166" r="11" stroke="rgba(0,195,105,0.45)" strokeWidth="1.4" />
        </svg>
      </div>

      {/* Large technical corner brackets (no text) */}
      <div className="absolute left-6 top-6 hidden h-8 w-8 border-l-2 border-t-2 border-slate-400/50 sm:block md:left-10 md:top-8">
        <span className="absolute -bottom-1.5 -left-1.5 h-2 w-2 rounded-full bg-[#00c96d]" />
      </div>
      <div className="absolute right-6 top-6 hidden h-8 w-8 border-r-2 border-t-2 border-slate-400/50 sm:block md:right-10 md:top-8">
        <span className="absolute -bottom-1.5 -right-1.5 h-2 w-2 rounded-full bg-slate-400/70" />
      </div>
      <div className="absolute bottom-6 left-6 hidden h-8 w-8 border-b-2 border-l-2 border-slate-400/50 sm:block md:bottom-8 md:left-10">
        <span className="absolute -right-1.5 -bottom-1.5 h-2 w-2 rounded-full bg-slate-400/70" />
      </div>
      <div className="absolute bottom-6 right-6 hidden h-8 w-8 border-b-2 border-r-2 border-slate-400/50 sm:block md:bottom-8 md:right-10">
        <span className="absolute -left-1.5 -bottom-1.5 h-2 w-2 rounded-full bg-[#00c96d]" />
      </div>
    </div>
  );
}
