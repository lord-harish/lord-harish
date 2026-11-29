import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Particles from '../Particles/Particles.jsx';

const dynamicOrbs = [
  {
    id: 1,
    size: 'h-[420px] w-[420px] sm:h-[600px] sm:w-[600px]',
    color: 'radial-gradient(circle, rgba(0, 255, 136, 0.22) 0%, rgba(0, 255, 136, 0.08) 38%, transparent 70%)',
    x: [0, 120, -80, 0],
    y: [0, -100, 60, 0],
    scale: [1, 1.2, 0.85, 1],
    duration: 18,
    position: '-left-[10%] -top-[10%]',
  },
  {
    id: 2,
    size: 'h-[380px] w-[380px] sm:h-[550px] sm:w-[550px]',
    color: 'radial-gradient(circle, rgba(60, 255, 176, 0.18) 0%, rgba(60, 255, 176, 0.06) 38%, transparent 70%)',
    x: [0, -100, 70, 0],
    y: [0, 90, -80, 0],
    scale: [1, 0.85, 1.25, 1],
    duration: 22,
    position: '-right-[10%] top-[15%]',
  },
  {
    id: 3,
    size: 'h-[340px] w-[340px] sm:h-[500px] sm:w-[500px]',
    color: 'radial-gradient(circle, rgba(0, 255, 136, 0.16) 0%, rgba(0, 255, 136, 0.05) 38%, transparent 70%)',
    x: [0, 90, -110, 0],
    y: [0, -70, 90, 0],
    scale: [0.9, 1.2, 0.95, 0.9],
    duration: 25,
    position: 'left-[20%] top-[45%]',
  },
  {
    id: 4,
    size: 'h-[380px] w-[380px] sm:h-[560px] sm:w-[560px]',
    color: 'radial-gradient(circle, rgba(60, 255, 176, 0.14) 0%, rgba(60, 255, 176, 0.04) 38%, transparent 70%)',
    x: [0, -80, 100, 0],
    y: [0, 110, -60, 0],
    scale: [1.1, 0.9, 1.15, 1.1],
    duration: 20,
    position: 'right-[15%] bottom-[10%]',
  },
];

const particleDpr =
  typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;

function MomentumBallsCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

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
    const BALL_COUNT = isMobileView ? 32 : 62;
    const balls = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const initBalls = () => {
      balls.length = 0;
      for (let i = 0; i < BALL_COUNT; i++) {
        const isBright = i % 3 === 0;
        const radius = isMobileView
          ? isBright
            ? 2.0 + Math.random() * 1.1
            : 1.3 + Math.random() * 0.9
          : isBright
            ? 3.4 + Math.random() * 2.2
            : 2.3 + Math.random() * 1.7;
        balls.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          baseVx: (Math.random() - 0.5) * 0.42,
          baseVy: (Math.random() - 0.5) * 0.42,
          radius,
          isBright,
          alpha: isBright ? 0.72 + Math.random() * 0.2 : 0.35 + Math.random() * 0.25,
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
    };

    const onMouseLeave = () => {
      mouse.inside = false;
      mouse.lastX = -9999;
      mouse.lastY = -9999;
    };

    resize();
    initBalls();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      mouse.vx *= 0.92;
      mouse.vy *= 0.92;

      const influenceRadius = 210;
      const linkRadius = 140;

      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];

        if (mouse.inside) {
          const dx = b.x - mouse.x;
          const dy = b.y - mouse.y;
          const dist = Math.hypot(dx, dy);

          if (dist < influenceRadius && dist > 0.01) {
            const falloff = 1 - dist / influenceRadius;
            b.vx += mouse.vx * falloff * 0.24;
            b.vy += mouse.vy * falloff * 0.24;
            b.vx += (dx / dist) * falloff * 0.45;
            b.vy += (dy / dist) * falloff * 0.45;
          }
        }

        b.vx += (b.baseVx - b.vx) * 0.032;
        b.vy += (b.baseVy - b.vy) * 0.032;

        b.x += b.vx;
        b.y += b.vy;

        if (b.x < -16) b.x = width + 16;
        if (b.x > width + 16) b.x = -16;
        if (b.y < -16) b.y = height + 16;
        if (b.y > height + 16) b.y = -16;
      }

      // Subtle neon filaments between nearby balls
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkRadius) {
            const alpha = (1 - dist / linkRadius) * 0.18;
            ctx.strokeStyle = `rgba(0, 255, 136, ${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw glowing moving balls
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];

        // Soft outer glow halo
        const glowRadius = b.radius * 3.0;
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, glowRadius);
        grad.addColorStop(0, b.isBright ? `rgba(60, 255, 176, ${b.alpha * 0.45})` : `rgba(0, 255, 136, ${b.alpha * 0.3})`);
        grad.addColorStop(1, 'rgba(0, 255, 136, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp glowing ball core
        ctx.fillStyle = b.isBright
          ? `rgba(60, 255, 176, ${b.alpha})`
          : `rgba(0, 255, 136, ${b.alpha})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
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
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-10 h-full w-full" />;
}

export default function ParticleBackground({ fixed = true }) {
  return (
    <div
      className={`pointer-events-none ${fixed ? 'fixed' : 'absolute'} inset-0 z-0 overflow-hidden`}
      aria-hidden="true"
    >
      {/* Subtle grid mask */}
      <div className="grid-mask absolute inset-0 opacity-20" />

      {/* Dynamic Moving Soft Gradient Orbs (pure GPU transform) */}
      {dynamicOrbs.map((orb) => (
        <motion.div
          key={orb.id}
          animate={{
            x: orb.x,
            y: orb.y,
            scale: orb.scale,
          }}
          transition={{
            duration: orb.duration,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
          className={`absolute rounded-full ${orb.size} ${orb.position}`}
          style={{
            background: orb.color,
            willChange: 'transform',
          }}
        />
      ))}

      {/* WebGL Particles Effect (smaller on mobile, larger on desktop) */}
      <div className="absolute inset-0 z-0 opacity-75">
        <Particles
          particleColors={['#00ffa5']}
          particleCount={240}
          particleSpread={10}
          speed={0.2}
          particleBaseSize={typeof window !== 'undefined' && window.innerWidth < 768 ? 85 : 145}
          moveParticlesOnHover={false}
          alphaParticles
          disableRotation
          pixelRatio={particleDpr}
        />
      </div>

      {/* Interactive Cursor-Momentum Moving Balls */}
      <MomentumBallsCanvas />
    </div>
  );
}
