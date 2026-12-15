// Set PUBLIC_AUDIT_API after deploying the Worker, e.g. https://webrehabstl-audit.<account>.workers.dev
// Leave empty to use mailto fallback.
export const AUDIT_API =
  (typeof import.meta !== "undefined" &&
    (import.meta as any).env?.PUBLIC_AUDIT_API) ||
  "";
