import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';

const GLOW_SIZE = 640;

export function CursorGlow() {
  const [visible, setVisible] = useState(false);

  const rawX = useMotionValue(-GLOW_SIZE);
  const rawY = useMotionValue(-GLOW_SIZE);

  const smoothX = useSpring(rawX, { stiffness: 150, damping: 24, mass: 0.55 });
  const smoothY = useSpring(rawY, { stiffness: 150, damping: 24, mass: 0.55 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      rawX.set(e.clientX - GLOW_SIZE / 2);
      rawY.set(e.clientY - GLOW_SIZE / 2);
      setVisible((prev) => (prev ? prev : true));
    };

    const handlePointerLeave = () => {
      setVisible(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [rawX, rawY]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          width: GLOW_SIZE,
          height: GLOW_SIZE,
        }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="relative flex items-center justify-center will-change-transform"
      >
        {/* Wide ambient white halo */}
        <div
          className="absolute inset-0 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.14) 34%, rgba(255, 255, 255, 0.04) 58%, rgba(255, 255, 255, 0) 76%)',
          }}
        />
        {/* Brighter focused center core */}
        <div
          className="w-64 h-64 rounded-full blur-xl"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0.08) 55%, rgba(255, 255, 255, 0) 75%)',
          }}
        />
      </motion.div>
    </div>
  );
}
