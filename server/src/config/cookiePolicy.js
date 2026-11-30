/**
 * Shared attributes for every auth cookie (access, refresh, CSRF anchor).
 *
 * The web app and API can live on different sites (e.g. a Vercel frontend calling a
 * Render API). Browsers never attach SameSite=Strict/Lax cookies to cross-site XHRs,
 * so with 'strict' the session cookies set at login were silently dropped on the very
 * next request and users bounced back to the login screen after 2FA.
 *
 * Production therefore defaults to SameSite=None (which requires Secure). CSRF stays
 * covered by the x-csrf-token header check plus the CORS origin allowlist.
 * Override with COOKIE_SAME_SITE=strict|lax|none if the deployment is same-site.
 */
const VALID_SAME_SITE = new Set(['strict', 'lax', 'none']);

const resolveSameSite = () => {
  const configured = (process.env.COOKIE_SAME_SITE || '').trim().toLowerCase();
  if (VALID_SAME_SITE.has(configured)) return configured;
  return process.env.NODE_ENV === 'production' ? 'none' : 'lax';
};

export const baseCookieOptions = () => {
  const sameSite = resolveSameSite();
  // Browsers reject SameSite=None cookies that are not Secure.
  const secure = sameSite === 'none' || process.env.NODE_ENV === 'production';
  return { httpOnly: true, secure, sameSite, path: '/' };
};

export default { baseCookieOptions };
