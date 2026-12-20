import React, { useCallback, useEffect, useRef, useState } from 'react';

type Mode = 'fill' | 'wipe';

type Transformation = {
  before: string;
  after: string;
  title: string;
  subtitle: string;
  tags: string[];
};

// Repairs (portrait shots): the "after" rises from the bottom like water filling the pool.
const fillTransformations: Transformation[] = [
  {
    before: 'pool_a_before.webp',
    after: 'pool_a_after.webp',
    title: 'Community Lap Pool',
    subtitle: 'Worn, flaking finish brought back to clear, swim-ready water.',
    tags: ['Resurface', 'Tile', 'Refill'],
  },
  {
    before: 'pool_b_before.webp',
    after: 'pool_b_after.webp',
    title: 'Backyard Pool & Spa',
    subtitle: 'An empty shell turned into a backyard swimming pool.',
    tags: ['Interior Finish', 'Spa', 'Start-Up'],
  },
  {
    before: 'pool_c_before.webp',
    after: 'pool_c_after.webp',
    title: 'Spa Tile Makeover',
    subtitle: 'Stained, patched spa tile replaced with a crisp new waterline.',
    tags: ['Tile Replacement', 'Spa', 'Repair'],
  },
];

// Pools that were already full but green: a left/right wipe from algae to clear.
const wipeTransformations: Transformation[] = [
  {
    before: 'green.webp',
    after: 'blue.jpg',
    title: 'Swamp to Swim-Ready',
    subtitle: 'A full algae bloom cleared and balanced back to blue.',
    tags: ['Green Pool Recovery', 'Water Chemistry'],
  },
  {
    before: 'green2.jpg',
    after: 'blue2.jpg',
    title: 'Algae Bloom, Cleared',
    subtitle: 'Cloudy green water brought back to crystal clear.',
    tags: ['Green Pool Recovery', 'Filtration'],
  },
];

const clamp = (v: number) => Math.max(0, Math.min(100, v));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Before/after card. `level` is how much of the "after" photo is showing (0-100).
 * - fill: portrait; the after photo rises from the bottom like water filling the pool.
 * - wipe: landscape; the after photo is revealed from the right with a vertical divider.
 * Auto-plays once when scrolled into view; then the user can drag, tap, use the
 * arrow keys, or the two buttons below.
 */
const PoolCompare: React.FC<Transformation & { mode: Mode; delay?: number }> = ({
  before,
  after,
  title,
  subtitle,
  tags,
  mode,
  delay = 0,
}) => {
  const isFill = mode === 'fill';
  const frameRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>();
  const draggingRef = useRef(false);
  const autoplayTimerRef = useRef<number>();
  const userTookOverRef = useRef(false); // once the user interacts, never autoplay
  const [level, setLevel] = useState(0); // 0 = empty (before), 100 = full (after)
  const [touched, setTouched] = useState(false);
  const levelRef = useRef(level);
  levelRef.current = level;

  const stopAnim = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = undefined;
  };

  // Tween from current level to target; chains through a list of steps.
  const animateTo = useCallback((steps: { to: number; ms: number; hold?: number }[]) => {
    stopAnim();
    if (steps.length === 0) return;
    // Reduced motion: jump straight to the final position, no tween.
    if (prefersReducedMotion()) {
      setLevel(steps[steps.length - 1].to);
      return;
    }
    let from: number | null = null;
    let i = 0;
    let start = 0;
    let holdUntil = 0;

    const tick = (now: number) => {
      const step = steps[i];
      if (!step) return;
      if (holdUntil) {
        if (now < holdUntil) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }
        holdUntil = 0;
      }
      if (from === null) {
        start = now;
        from = levelRef.current;
      }
      const t = Math.min(1, (now - start) / step.ms);
      const v = from + (step.to - from) * easeInOut(t);
      setLevel(v);
      if (t >= 1) {
        i += 1;
        from = null;
        if (step.hold) holdUntil = now + step.hold;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  // Auto-play the "fill" once, when the card scrolls into view.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setLevel(50);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          if (userTookOverRef.current) return;
          autoplayTimerRef.current = window.setTimeout(() => {
            if (userTookOverRef.current) return;
            animateTo([
              { to: 100, ms: 2600, hold: 900 },
              { to: 50, ms: 1100 },
            ]);
          }, delay);
        }
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(autoplayTimerRef.current);
      stopAnim();
    };
  }, [animateTo, delay]);

  // Fill: waterline height from the bottom. Wipe: divider sits at x = 100 - level.
  const levelFromPointer = (clientX: number, clientY: number) => {
    const rect = frameRef.current!.getBoundingClientRect();
    return isFill
      ? clamp(100 - ((clientY - rect.top) / rect.height) * 100)
      : clamp(100 - ((clientX - rect.left) / rect.width) * 100);
  };

  // Any user input cancels both a running animation and a pending autoplay.
  const interact = () => {
    userTookOverRef.current = true;
    window.clearTimeout(autoplayTimerRef.current);
    stopAnim();
    setTouched(true);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    interact();
    const isHandle = (e.target as HTMLElement).closest('[data-handle]');
    // Mouse/pen can drag anywhere. On touch, a vertical drag would fight page scrolling,
    // so fill mode only drags from the handle; wipe mode drags anywhere (touch-action: pan-y).
    if (e.pointerType !== 'touch' || isHandle || !isFill) {
      draggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setLevel(levelFromPointer(e.clientX, e.clientY));
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    setLevel(levelFromPointer(e.clientX, e.clientY));
  };

  const endDrag = () => {
    draggingRef.current = false;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 3;
    let next: number | null = null;
    // Keys move the handle in the direction pressed.
    const more = isFill ? ['ArrowUp'] : ['ArrowLeft'];
    const less = isFill ? ['ArrowDown'] : ['ArrowRight'];
    if (more.includes(e.key)) next = level + step;
    if (less.includes(e.key)) next = level - step;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = 100;
    if (next !== null) {
      e.preventDefault();
      interact();
      setLevel(clamp(next));
    }
  };

  const edge = 100 - level; // waterline top (fill) or divider left (wipe), in %
  const reduced = prefersReducedMotion();
  const midway = level > 0.5 && level < 99.5;

  return (
    <figure className="group">
      <div
        ref={frameRef}
        role="slider"
        tabIndex={0}
        aria-label={`${title}: drag to compare before and after`}
        aria-orientation={isFill ? 'vertical' : 'horizontal'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(level)}
        aria-valuetext={`${Math.round(level)}% after`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        style={isFill ? undefined : { touchAction: 'pan-y' }}
        className={`relative w-full overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/10 select-none outline-none focus-visible:ring-4 focus-visible:ring-poolblue ${
          isFill ? 'aspect-[3/4] cursor-ns-resize' : 'aspect-[940/569] cursor-ew-resize'
        }`}
      >
        {/* BEFORE */}
        <img
          src={before}
          alt={`${title} before`}
          loading="lazy"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Slight desaturation on the before shot to sell the contrast */}
        <div className="absolute inset-0 bg-slate-900/15 mix-blend-multiply pointer-events-none" />

        {/* AFTER: rises from the bottom (fill) or is revealed from the right (wipe) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ clipPath: isFill ? `inset(${edge}% 0 0 0)` : `inset(0 0 0 ${edge}%)` }}
        >
          <img
            src={after}
            alt={`${title} after`}
            loading="lazy"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* moving caustic shimmer on the "water" */}
          {isFill && !reduced && <div className="absolute inset-0 caustics pointer-events-none" />}
        </div>

        {/* Waterline (fill) */}
        {isFill && (
        <div
          className="absolute inset-x-0 pointer-events-none"
          style={{ top: `${edge}%`, opacity: midway ? 1 : 0, transition: 'opacity 200ms' }}
        >
          <div className="absolute inset-x-0 -top-3 h-6 overflow-hidden">
            <div className={`waterline-wave h-full w-[200%] ${reduced ? '' : 'animate-wave-drift'}`} />
          </div>
          <div className="absolute inset-x-0 top-0 h-[2px] bg-white/90 shadow-[0_0_12px_2px_rgba(125,211,252,0.9)]" />

          {/* Drag handle */}
          <div
            data-handle
            className="pointer-events-auto absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-poolblue-dark shadow-lg ring-4 ring-poolblue/30 transition-transform group-hover:scale-110"
            style={{ touchAction: 'none' }}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4M16 15l-4 4-4-4" />
            </svg>
            {touched ? `${Math.round(level)}%` : 'Drag'}
          </div>
        </div>
        )}

        {/* Divider (wipe): tinted green on the algae side, blue on the clear side */}
        {!isFill && (
          <div
            className="absolute inset-y-0 pointer-events-none"
            style={{ left: `${edge}%`, opacity: midway ? 1 : 0, transition: 'opacity 200ms' }}
          >
            <div className="absolute inset-y-0 -left-[1px] w-[3px] bg-gradient-to-b from-lime-300 via-white to-sky-300 shadow-[0_0_14px_2px_rgba(125,211,252,0.8)]" />
            <div
              data-handle
              className="pointer-events-auto absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-poolblue-dark shadow-lg ring-4 ring-poolblue/30 transition-transform group-hover:scale-110"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 8l-4 4 4 4M15 8l4 4-4 4" />
              </svg>
              {touched ? `${Math.round(level)}%` : 'Drag'}
            </div>
          </div>
        )}

        {/* Labels */}
        <span
          className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white backdrop-blur-sm transition-opacity duration-300"
          style={{ opacity: edge > 12 ? 1 : 0 }}
        >
          Before
        </span>
        <span
          className={`absolute right-4 ${isFill ? 'bottom-4' : 'top-4'} rounded-full bg-poolblue px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white shadow-lg transition-opacity duration-300`}
          style={{ opacity: level > 12 ? 1 : 0 }}
        >
          After
        </span>

        {/* Depth gauge (fill) */}
        {isFill && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 h-1/2 w-1.5 rounded-full bg-white/25 backdrop-blur-sm pointer-events-none hidden sm:block">
          <div
            className="absolute bottom-0 inset-x-0 rounded-full bg-gradient-to-t from-poolblue-dark to-sky-300"
            style={{ height: `${level}%` }}
          />
        </div>
        )}
      </div>

      <figcaption className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-white">{title}</h3>
          <p className="mt-1 text-sm text-sky-100/80">{subtitle}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-sky-300/30 bg-sky-300/10 px-2.5 py-0.5 text-xs font-medium text-sky-200"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 overflow-hidden rounded-full border border-white/20 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              interact();
              animateTo([{ to: 0, ms: 900 }]);
            }}
            className={`px-3 py-1.5 transition-colors ${
              level < 50
                ? isFill ? 'bg-white text-slate-900' : 'bg-lime-400 text-slate-900'
                : 'text-white hover:bg-white/10'
            }`}
          >
            {isFill ? 'Drain' : 'Green'}
          </button>
          <button
            type="button"
            onClick={() => {
              interact();
              animateTo([{ to: 100, ms: 900 }]);
            }}
            className={`px-3 py-1.5 transition-colors ${level >= 50 ? 'bg-poolblue text-white' : 'text-white hover:bg-white/10'}`}
          >
            {isFill ? 'Fill' : 'Clear'}
          </button>
        </div>
      </figcaption>
    </figure>
  );
};

const Transformations: React.FC = () => {
  return (
    <section
      id="transformations"
      className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-[#06283f] to-poolblue-dark section-padding"
    >
      {/* Ambient light blobs */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-poolblue/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-sky-400/20 blur-3xl" />

      <div className="container relative mx-auto px-4 md:px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
          <span className="inline-block rounded-full border border-sky-300/30 bg-sky-300/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-sky-200">
            Real Austin Pools
          </span>
          <h2 className="mt-5 text-4xl font-black tracking-tight text-white md:text-5xl">
            Watch the{' '}
            <span className="bg-gradient-to-r from-sky-300 to-cyan-200 bg-clip-text text-transparent">
              transformation
            </span>
          </h2>
          <p className="mt-4 text-balance text-lg text-sky-100/80">
            These pools came to us cracked, faded and crying out for help. Now they&rsquo;re sparkling
            and <span className="whitespace-nowrap">cannonball-ready.</span> Drag the waterline to see
            each one before and after.
          </p>
        </div>

        {/* Centered wrap so an odd card never sits alone on the left */}
        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-12 md:gap-8">
          {fillTransformations.map((t, i) => (
            <div key={t.title} className="w-full md:w-[calc(50%-1rem)] lg:w-[calc((100%-4rem)/3)]">
              <PoolCompare {...t} mode="fill" delay={i * 450} />
            </div>
          ))}
        </div>

        {/* Green pool recovery */}
        <div className="mx-auto mt-20 max-w-5xl md:mt-24">
          <div className="mb-10 flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-lime-300/60" />
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-lime-200">
                Green Pool Recovery
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-sky-300/60" />
            </div>
            <h3 className="text-3xl font-black tracking-tight text-white md:text-4xl">
              From{' '}
              <span className="bg-gradient-to-r from-lime-300 to-emerald-300 bg-clip-text text-transparent">
                algae
              </span>{' '}
              to{' '}
              <span className="bg-gradient-to-r from-sky-300 to-cyan-200 bg-clip-text text-transparent">
                crystal clear
              </span>
            </h3>
            <p className="max-w-xl text-sky-100/80">
              Pool gone green? Slide across to see how we bring it back.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-10">
            {wipeTransformations.map((t, i) => (
              <PoolCompare key={t.title} {...t} mode="wipe" delay={i * 450} />
            ))}
          </div>
        </div>

        <div className="mt-14 text-center">
          <a
            href="#free-quote"
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 font-semibold text-poolblue-dark shadow-xl transition-all hover:-translate-y-0.5 hover:shadow-2xl"
          >
            Get results like these
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Transformations;
