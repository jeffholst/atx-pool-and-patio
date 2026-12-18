import emailjs, { EmailJSResponseStatus, type StorageProvider } from '@emailjs/browser';

/**
 * EmailJS + reCAPTCHA configuration for the site's forms.
 * These IDs are public by design (they ship in the browser bundle). Real protection
 * comes from EmailJS verifying the reCAPTCHA token server-side, which must be enabled
 * per template in the EmailJS dashboard (Email Templates → Settings → "Enable reCAPTCHA V2
 * verification", with the reCAPTCHA secret key).
 */
export const RECAPTCHA_SITE_KEY = '6LeZqOcqAAAAAAwsaZxNBKWgcsGgwXpu4-tSOHTI';

const SERVICE_ID = 'service_0a98hc8';
const PUBLIC_KEY = 'BT0Lh4gv5Z1T0wMq8';

export const TEMPLATES = {
  contact: 'template_i3rtczo',
  freeQuote: 'template_8d48mpb',
} as const;

// localStorage-backed store for the rate limiter. Passed explicitly because
// emailjs.init() replaces the SDK's default store with `undefined` when this option
// is omitted, which silently disables `limitRate` (seen in @emailjs/browser 5.0.3).
const localStore: StorageProvider | undefined =
  typeof localStorage === 'undefined'
    ? undefined
    : {
        get: async (key) => localStorage.getItem(key),
        set: async (key, value) => localStorage.setItem(key, value),
        remove: async (key) => localStorage.removeItem(key),
      };

emailjs.init({
  publicKey: PUBLIC_KEY,
  // Reject sends from headless browsers (common for spam bots).
  blockHeadless: true,
  // At most one send per 10s per browser, across both forms.
  limitRate: { id: 'atx-forms', throttle: 10_000 },
  storageProvider: localStore,
});

/**
 * Send a form through EmailJS with its reCAPTCHA token. EmailJS reads the
 * `g-recaptcha-response` param and, when verification is enabled on the template,
 * rejects the request unless Google confirms the token.
 */
export const sendWithCaptcha = (
  template: (typeof TEMPLATES)[keyof typeof TEMPLATES],
  params: Record<string, string>,
  captchaToken: string
) =>
  emailjs.send(SERVICE_ID, template, {
    ...params,
    'g-recaptcha-response': captchaToken,
  });

/** User-facing message for a failed send. */
export const sendErrorMessage = (error: unknown) => {
  if (error instanceof EmailJSResponseStatus && error.status === 429) {
    return 'You just sent a message. Please wait a few seconds before sending another.';
  }
  return 'There was an error sending your message. Please try again, or call us at (512) 638-7703.';
};
