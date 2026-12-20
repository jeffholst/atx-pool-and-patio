import React, { useEffect, useRef, useState } from 'react';

type Phase = 'idle' | 'filling' | 'done';

// Keep the bottom 8% of the screen (by height) clear before the fill starts.
const BOTTOM_MARGIN = 0.08;
// A logo taller than the screen starts once it covers this share of it.
const TALL_COVERAGE = 0.9;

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
    prefersReducedMotion() ? 'done' : 'idle'
  );

  useEffect(() => {
    const el = ref.current;
    if (phase !== 'idle' || !el) return;
    // Checked on every scroll and resize, in viewport pixels, so jumps (fast flicks,
    // links like /#free-quote) can't slip past between checks.
    let frame = 0;
    const check = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const safeBottom = window.innerHeight * (1 - BOTTOM_MARGIN);
      if (rect.bottom <= 0) {
        // Scrolled past without ever seeing it whole: show the finished logo.
        setPhase('done');
        return;
      }
      // Start once the whole logo is on screen, clear of the bottom edge, so a slow
      // scroller sees the water rise from the bottom instead of the fill finishing
      // offscreen. Only if the logo is taller than that space (a phone held sideways)
      // start once it covers most of it.
      const fits = rect.height <= safeBottom;
      const visible = Math.min(rect.bottom, safeBottom) - Math.max(rect.top, 0);
      const inView = fits
        ? rect.top >= 0 && rect.bottom <= safeBottom
        : visible >= safeBottom * TALL_COVERAGE;
      if (inView) setPhase('filling');
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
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
