import { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  useAnimationFrame,
  useMotionValue,
  type Transition,
} from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { useState, useEffect, type ReactNode } from 'react';
import { useLanguage } from '../context/LanguageContext';

export const MERCURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EDITORIAL_EASE = MERCURY_EASE;

export const MERCURY_SPRING: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 32,
  mass: 0.9,
};

export const MERCURY_VIEWPORT = {
  once: true,
  amount: 0.12 as const,
};

export function ScrollProgressRail() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <div className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none">
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="h-full bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0F766E]"
      />
    </div>
  );
}

export function MercuryAurora({
  tone = 'light',
  className = '',
}: {
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {tone === 'dark' ? (
        <>
          <div
            className="absolute -top-40 right-[8%] w-[520px] h-[520px] rounded-full blur-3xl opacity-25"
            style={{
              background:
                'radial-gradient(circle, rgba(29,78,216,0.42) 0%, rgba(15,118,110,0.14) 55%, transparent 72%)',
            }}
          />
          <div
            className="absolute -bottom-44 -left-24 w-[480px] h-[480px] rounded-full blur-3xl opacity-20"
            style={{
              background:
                'radial-gradient(circle, rgba(15,118,110,0.38) 0%, transparent 70%)',
            }}
          />
        </>
      ) : (
        <div
          className="absolute -top-36 right-[-8%] w-[460px] h-[460px] rounded-full blur-3xl opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(29,78,216,0.1) 0%, rgba(15,118,110,0.05) 55%, transparent 72%)',
          }}
        />
      )}
    </div>
  );
}

export function KineticGridBackdrop({
  tone = 'light',
}: {
  tone?: 'light' | 'dark';
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${
        tone === 'dark' ? 'mercury-dark-grid-bg' : 'mercury-grid-bg'
      }`}
    />
  );
}

export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 20,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MERCURY_VIEWPORT}
      transition={{ duration: 0.55, delay, ease: MERCURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function FadeLift({
  children,
  className = '',
  delay = 0,
  y = 14,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: MERCURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MaskReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '40%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={MERCURY_VIEWPORT}
        transition={{ duration: 0.6, delay, ease: MERCURY_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function StaggeredWordReveal({
  text,
  className = '',
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(' ');
  return (
    <span className={`inline ${className}`}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom mr-[0.24em] last:mr-0"
        >
          <motion.span
            initial={{ y: '35%', opacity: 0.2 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.45,
              delay: delay + idx * 0.03,
              ease: MERCURY_EASE,
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function StaggerGroup({
  children,
  className = '',
  staggerDelay = 0.06,
}: {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={MERCURY_VIEWPORT}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: MERCURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionCard({
  children,
  className = '',
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.22, ease: MERCURY_EASE }}
      onClick={onClick}
      className={`transition-shadow duration-300 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function MagneticButton({
  children,
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 280, damping: 22 });
  const smoothY = useSpring(y, { stiffness: 280, damping: 22 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current || disabled) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    x.set(offsetX * 0.14);
    y.set(offsetY * 0.14);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      style={{ x: smoothX, y: smoothY }}
      whileTap={{ scale: 0.985 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.button>
  );
}

export function AnimatedMetric({
  value,
  prefix = '',
  suffix = '',
  className = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimated.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const start = performance.now();
          const duration = 850;
          const step = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setDisplay(Math.round(value * eased));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  useEffect(() => {
    if (hasAnimated.current) {
      setDisplay(value);
    }
  }, [value]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export function LivePulseDot({
  color = 'emerald',
}: {
  color?: 'emerald' | 'cobalt' | 'white';
}) {
  const bg =
    color === 'emerald'
      ? 'bg-[#0F766E]'
      : color === 'white'
        ? 'bg-white'
        : 'bg-[#1D4ED8]';

  return (
    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
      <span className={`relative inline-flex rounded-full h-2 w-2 ${bg}`} />
    </span>
  );
}

export function ScrollVelocityRibbon({
  items,
  tone = 'light',
}: {
  items: string[];
  tone?: 'light' | 'dark';
}) {
  const { pick } = useLanguage();
  const [isPaused, setIsPaused] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 300 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 2], {
    clamp: false,
  });

  const directionRef = useRef(-1);
  useAnimationFrame((_, delta) => {
    if (isPaused) return;
    let moveBy = directionRef.current * 0.028 * delta;
    const vf = Math.min(2.5, Math.abs(velocityFactor.get()));
    moveBy += directionRef.current * moveBy * vf;
    const next = baseX.get() + moveBy;
    baseX.set(next <= -50 ? 0 : next);
  });

  return (
    <div
      className={`border-y overflow-hidden py-1.5 select-none relative ${
        tone === 'dark'
          ? 'border-white/12 bg-[#0D171A] text-[#B8C3C8]'
          : 'border-[#E2E5E9] bg-[#F2F3F5] text-[#3F4A50]'
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setIsPaused((p) => !p)}
          aria-pressed={isPaused}
          aria-label={
            isPaused
              ? pick('Reprendre le défilement des résultats', 'Resume scrolling metrics')
              : pick('Mettre en pause le défilement des résultats', 'Pause scrolling metrics')
          }
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium shrink-0 transition-colors cursor-pointer ${
            tone === 'dark'
              ? 'border-white/20 bg-[#142126] text-white hover:bg-white/15'
              : 'border-[#D1D5DB] bg-white text-[#0D171A] hover:bg-[#FAFAF8]'
          }`}
        >
          {isPaused ? (
            <>
              <Play className="w-3 h-3" aria-hidden="true" />
              <span>{pick('Lire', 'Play')}</span>
            </>
          ) : (
            <>
              <Pause className="w-3 h-3" aria-hidden="true" />
              <span>{pick('Pause', 'Pause')}</span>
            </>
          )}
        </button>

        <div className="overflow-hidden flex-1">
          <div
            data-paused={isPaused ? 'true' : 'false'}
            className="marquee-track items-center gap-7 whitespace-nowrap"
          >
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-7" aria-hidden={dup === 1}>
                {items.map((item, idx) => (
                  <span
                    key={`${dup}-${idx}`}
                    className="text-[11.5px] font-medium tracking-wide tabular-nums flex items-center gap-3"
                  >
                    <span
                      className={`w-1 h-1 rounded-full ${
                        tone === 'dark' ? 'bg-[#5EEAD4]' : 'bg-[#0F766E]'
                      }`}
                      aria-hidden="true"
                    />
                    {item}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ParallaxMediaFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-12, 12]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="w-full h-full">
        {children}
      </motion.div>
    </div>
  );
}
