import { motion, type HTMLMotionProps } from 'motion/react';
import { useState, type ReactNode } from 'react';

interface GlowCardProps extends Omit<HTMLMotionProps<'article'>, 'children'> {
  children: ReactNode;
  className?: string;
}

export function GlowCard({ children, className = '', onMouseEnter, onMouseLeave, ...rest }: GlowCardProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.article
      {...rest}
      onMouseEnter={(e) => {
        setHovered(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setHovered(false);
        onMouseLeave?.(e);
      }}
      className={`relative rounded-md ${className}`}
    >
      {/* Moving white border stroke — visible only while cursor is over this card */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-[1px] z-20 rounded-md overflow-hidden p-[1.5px] transition-opacity duration-200 ${
          hovered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          maskComposite: 'exclude',
        }}
      >
        <div
          className={`absolute left-1/2 top-1/2 aspect-square w-[max(220%,920px)] -translate-x-1/2 -translate-y-1/2 ${
            hovered ? 'animate-[spin_2.8s_linear_infinite]' : ''
          }`}
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, transparent 210deg, rgba(255, 255, 255, 0.2) 260deg, rgba(255, 255, 255, 0.95) 315deg, rgba(255, 255, 255, 0.4) 345deg, transparent 360deg)',
          }}
        />
      </div>

      {children}
    </motion.article>
  );
}
