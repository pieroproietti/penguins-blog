// Prevent "window.gtag is not a function" runtime crashes when:
// - `pnpm build` overwrites `.docusaurus/client-modules.js` while `pnpm start` is running, or
// - a browser content/privacy blocker strips the inline gtag snippet in production.
if (typeof window !== 'undefined' && typeof window.gtag !== 'function') {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
}
