import React, {useEffect, useRef} from 'react';

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  wobblePhase: number;
  wobbleSpeed: number;
  shape: 'rect' | 'circle' | 'ribbon';
  opacity: number;
}

const CONFETTI_COLORS = [
  '#D90479',
  '#F472B6',
  '#10B981',
  '#F59E0B',
  '#0D2B4E',
  '#38BDF8',
  '#A855F7',
];

interface OrderConfettiProps {
  triggerKey: string;
}

export const OrderConfetti: React.FC<OrderConfettiProps> = ({triggerKey}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    const width = parent?.clientWidth || 400;
    const height = parent?.clientHeight || 680;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = width * 0.5;
    const originY = Math.min(180, height * 0.24);

    const createBurst = (count: number, delayScale = 1): ConfettiPiece[] =>
      Array.from({length: count}, (_, idx) => {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
        const speed = (180 + Math.random() * 290) * delayScale;
        const shapeRoll = idx % 5;
        const shape: ConfettiPiece['shape'] =
          shapeRoll === 0 ? 'circle' : shapeRoll === 1 ? 'ribbon' : 'rect';

        return {
          x: originX + (Math.random() - 0.5) * 32,
          y: originY + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (60 + Math.random() * 90),
          width: shape === 'ribbon' ? 5 : 6 + Math.random() * 5,
          height: shape === 'ribbon' ? 14 + Math.random() * 6 : 5 + Math.random() * 4,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 10,
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleSpeed: 4 + Math.random() * 5,
          shape,
          opacity: 1,
        };
      });

    const pieces: ConfettiPiece[] = createBurst(75, 1);
    let secondBurstFired = false;
    const gravity = 460;
    const drag = 0.985;
    const maxDurationMs = 3400;
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const dt = Math.min(0.032, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;

      if (!secondBurstFired && elapsed > 260) {
        secondBurstFired = true;
        pieces.push(...createBurst(35, 0.82));
      }

      ctx.clearRect(0, 0, width, height);

      let activeCount = 0;
      for (const p of pieces) {
        p.vx *= drag;
        p.vy = p.vy * drag + gravity * dt;
        p.x += p.vx * dt + Math.sin(p.wobblePhase) * 28 * dt;
        p.y += p.vy * dt;
        p.rotation += p.rotationSpeed * dt;
        p.wobblePhase += p.wobbleSpeed * dt;

        if (elapsed > 1900) {
          p.opacity = Math.max(0, 1 - (elapsed - 1900) / (maxDurationMs - 1900));
        }

        if (p.opacity <= 0.02 || p.y > height + 40) continue;
        activeCount++;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        // Simulate gentle 3D paper flutter via horizontal cosine scale
        const flutter = 0.35 + 0.65 * Math.abs(Math.cos(p.wobblePhase));
        ctx.scale(flutter, 1);
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.width * 0.48, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        }
        ctx.restore();
      }

      if (activeCount > 0 && elapsed < maxDurationMs) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [triggerKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 w-full h-full"
    />
  );
};
