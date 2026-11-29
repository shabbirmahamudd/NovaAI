import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { MouseEvent, ReactNode } from 'react';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  maxTilt?: number;
}

export function Tilt3DCard({
  children,
  className = '',
  delay = 0,
  maxTilt = 5,
}: Tilt3DCardProps) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const hovering = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 170, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 170, damping: 24 });
  const smoothHover = useSpring(hovering, { stiffness: 180, damping: 24 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const glareX = useTransform(smoothX, [-0.5, 0.5], [-120, 120]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], [-90, 90]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
    hovering.set(1);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    hovering.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-70px' }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1100 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="h-full"
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={`relative h-full overflow-hidden ${className}`}
      >
        {/* GPU-composited studio specular reflection following cursor */}
        <motion.div
          aria-hidden="true"
          style={{
            x: glareX,
            y: glareY,
            opacity: smoothHover,
          }}
          className="pointer-events-none absolute -top-24 left-1/2 z-10 h-64 w-64 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#93C5FD]/14 via-[#3B82F6]/8 to-transparent blur-3xl"
        />
        {children}
      </motion.div>
    </motion.div>
  );
}
