import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

interface GreetingRotatorProps {
  name: string;
  greetings?: string[];
  intervalMs?: number;
}

const DEFAULT_GREETINGS = [
  'Hi',
  'Halo',
  'Hello',
  'Bonjour',
  'Hola',
  'Ciao',
  'Hallo',
  'Olá',
  'Konnichiwa',
  'Annyeong',
  'Salam',
];

export function GreetingRotator({
  name,
  greetings = DEFAULT_GREETINGS,
  intervalMs = 2400,
}: GreetingRotatorProps) {
  const [index, setIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion || greetings.length <= 1) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % greetings.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [greetings.length, intervalMs, shouldReduceMotion]);

  const currentGreeting = greetings[index] ?? 'Hi';

  if (shouldReduceMotion) {
    return (
      <span>
        {greetings[0] ?? 'Hi'}, {name}
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-baseline">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={currentGreeting}
          initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
          animate={{
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
          }}
          exit={{
            opacity: 0,
            y: -10,
            filter: 'blur(4px)',
            transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
          }}
          className="inline-block"
        >
          {currentGreeting}
        </motion.span>
      </AnimatePresence>
      <motion.span layout transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
        , {name}
      </motion.span>
    </span>
  );
}
