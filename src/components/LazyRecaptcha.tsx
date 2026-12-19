import React, { Suspense, forwardRef, lazy, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type ReCAPTCHAWidget from 'react-google-recaptcha';
import { RECAPTCHA_SITE_KEY } from '@/lib/email';

// The widget's wrapper and Google's script (~500 KB with its iframes) are only
// fetched once a form is about to be used, not on every page view.
const ReCAPTCHA = lazy(() => import('react-google-recaptcha'));

/** The parts of the reCAPTCHA widget the forms call through their ref. */
export interface RecaptchaHandle {
  reset(): void;
}

interface LazyRecaptchaProps {
  onChange: (token: string | null) => void;
  onExpired: () => void;
}

// Start loading when the form is this close to the screen, so the widget is
// ready before a visitor scrolls down to it.
const LOAD_MARGIN = '600px 0px';

// Same size as the standard widget, so nothing shifts when it appears.
const Placeholder = () => (
  <div aria-hidden="true" className="w-[304px] h-[78px] max-w-full rounded bg-gray-100" />
);

/**
 * reCAPTCHA v2 checkbox that loads when its form nears the screen, or as soon
 * as someone focuses or types in the form (e.g. after jumping to it).
 */
const LazyRecaptcha = forwardRef<RecaptchaHandle, LazyRecaptchaProps>(
  ({ onChange, onExpired }, ref) => {
    const [shouldLoad, setShouldLoad] = useState(false);
    const anchorRef = useRef<HTMLDivElement>(null);
    const widgetRef = useRef<ReCAPTCHAWidget>(null);

    // Expose only reset() to the form. It's a no-op until the widget has loaded,
    // when there is nothing to reset.
    useImperativeHandle(ref, () => ({ reset: () => widgetRef.current?.reset() }), []);

    useEffect(() => {
      if (shouldLoad) return;
      const anchor = anchorRef.current;
      if (!anchor) return;

      const load = () => setShouldLoad(true);
      if (typeof IntersectionObserver === 'undefined') {
        load();
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) load();
        },
        { rootMargin: LOAD_MARGIN }
      );
      observer.observe(anchor);

      const form = anchor.closest('form');
      form?.addEventListener('focusin', load);
      form?.addEventListener('input', load);

      return () => {
        observer.disconnect();
        form?.removeEventListener('focusin', load);
        form?.removeEventListener('input', load);
      };
    }, [shouldLoad]);

    return (
      <div ref={anchorRef} className="min-h-[78px]">
        {shouldLoad ? (
          <Suspense fallback={<Placeholder />}>
            <ReCAPTCHA
              ref={widgetRef}
              sitekey={RECAPTCHA_SITE_KEY}
              onChange={onChange}
              onExpired={onExpired}
            />
          </Suspense>
        ) : (
          <Placeholder />
        )}
      </div>
    );
  }
);
LazyRecaptcha.displayName = 'LazyRecaptcha';

export default LazyRecaptcha;
