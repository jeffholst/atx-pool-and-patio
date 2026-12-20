import React, { useEffect, useRef, useState } from 'react';

type Phase = 'idle' | 'filling' | 'done';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

type AnimatedLogoProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
};

/**
 * Logo that fills with water the first time it scrolls into view: a faded gray
 * copy sits underneath while the full-color logo is revealed from the bottom up,
 * with the same rippling waterline as the transformation sliders riding the edge.
 * Afterwards a streak of sunlight sweeps across it on hover.
 * Visitors who prefer reduced motion get the finished logo with no animation.
 */
const AnimatedLogo: React.FC<AnimatedLogoProps> = ({ src, alt, width, height, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>(() =>
    prefersReducedMotion() || typeof IntersectionObserver === 'undefined' ? 'done' : 'idle'
  );

  useEffect(() => {
    if (phase !== 'idle' || !ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          setPhase('filling');
        }
      },
      { threshold: 0.35 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [phase]);

  // The logo itself is the mask, so the waterline and glint only show over its shapes.
  const mask: React.CSSProperties = { WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` };

  return (
    <div
      ref={ref}
      className={`logo-fx relative w-full ${className}`}
      style={{ maxWidth: width }}
      data-phase={phase}
    >
      <img src={src} alt="" aria-hidden="true" loading="lazy" className="logo-fx-ghost absolute inset-0 h-full w-full" />
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        className="logo-fx-color relative block h-auto w-full"
        onAnimationEnd={() => setPhase('done')}
      />
      <div aria-hidden="true" className="logo-fx-mask pointer-events-none absolute inset-0 overflow-hidden" style={mask}>
        <div className="logo-fx-wave absolute inset-x-0 h-4 overflow-hidden">
          <div className="waterline-wave animate-wave-drift h-full w-[calc(100%+120px)]" />
        </div>
      </div>
      <div aria-hidden="true" className="logo-fx-mask logo-fx-glint pointer-events-none absolute inset-0" style={mask} />
    </div>
  );
};

export default AnimatedLogo;
