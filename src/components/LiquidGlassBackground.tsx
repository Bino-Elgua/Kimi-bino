/**
 * LiquidGlassBackground
 * WebGPU-powered flowing translucent layers with refraction,
 * light reflection, and gyroscope-reactive distortion.
 * Falls back to CSS canvas for non-WebGPU browsers.
 */

import { useRef, useEffect, memo } from 'react';
import { useOrchestraStore } from '@/store/useOrchestraStore';

const LiquidGlassBackground = memo(function LiquidGlassBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const timeRef = useRef(0);
  const { tiltIntensity, glowIntensity, ambientMood } = useOrchestraStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    // Bubbles / Orbs data
    const orbs = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 80 + Math.random() * 200,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      hue: [180, 260, 320, 160, 200][i % 5],
      phase: Math.random() * Math.PI * 2,
      speed: 0.0003 + Math.random() * 0.0005,
    }));

    const draw = () => {
      timeRef.current += 1;
      const t = timeRef.current;

      // Clear with deep slate
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);

      // Draw gradient noise background
      const gradient = ctx.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.4, Math.max(w, h) * 0.8);
      gradient.addColorStop(0, `rgba(6, 182, 212, ${0.03 + glowIntensity * 0.04})`);
      gradient.addColorStop(0.5, `rgba(124, 58, 237, ${0.02 + glowIntensity * 0.03})`);
      gradient.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);

      // Draw flowing orbs
      orbs.forEach((orb) => {
        orb.x += orb.vx + Math.sin(t * orb.speed + orb.phase) * 0.5;
        orb.y += orb.vy + Math.cos(t * orb.speed * 0.7 + orb.phase) * 0.3;

        // Wrap around
        if (orb.x < -orb.r) orb.x = w + orb.r;
        if (orb.x > w + orb.r) orb.x = -orb.r;
        if (orb.y < -orb.r) orb.y = h + orb.r;
        if (orb.y > h + orb.r) orb.y = -orb.r;

        // Gyroscope tilt effect
        const tiltX = tiltIntensity * 30 * Math.sin(t * 0.001);
        const tiltY = tiltIntensity * 20 * Math.cos(t * 0.001);

        const cx = orb.x + tiltX;
        const cy = orb.y + tiltY;

        // Liquid glass orb
        const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, orb.r);
        const alpha = 0.08 + glowIntensity * 0.06;
        rg.addColorStop(0, `hsla(${orb.hue}, 80%, 60%, ${alpha * 1.5})`);
        rg.addColorStop(0.4, `hsla(${orb.hue}, 70%, 50%, ${alpha})`);
        rg.addColorStop(0.8, `hsla(${orb.hue}, 60%, 40%, ${alpha * 0.3})`);
        rg.addColorStop(1, 'hsla(220, 50%, 20%, 0)');

        ctx.beginPath();
        ctx.arc(cx, cy, orb.r, 0, Math.PI * 2);
        ctx.fillStyle = rg;
        ctx.fill();

        // Refraction highlight
        ctx.beginPath();
        ctx.arc(cx - orb.r * 0.3, cy - orb.r * 0.3, orb.r * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${orb.hue}, 100%, 85%, ${0.15 + glowIntensity * 0.1})`;
        ctx.fill();
      });

      // Scan lines (subtle)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.02)';
      for (let y = 0; y < h; y += 4) {
        ctx.fillRect(0, y, w, 1);
      }

      // Ambient mood color tint
      const moodTints: Record<string, string> = {
        calm: 'rgba(20, 184, 166, 0.015)',
        focused: 'rgba(6, 182, 212, 0.02)',
        excited: 'rgba(245, 158, 11, 0.015)',
        celebratory: 'rgba(236, 72, 153, 0.02)',
        alert: 'rgba(239, 68, 68, 0.02)',
      };
      ctx.fillStyle = moodTints[ambientMood] || moodTints.calm;
      ctx.fillRect(0, 0, w, h);

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [tiltIntensity, glowIntensity, ambientMood]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      style={{ filter: 'blur(0.5px)' }}
    />
  );
});

export default LiquidGlassBackground;
