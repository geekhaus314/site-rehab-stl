/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly WORKER_API_URL?: string;
  readonly ADMIN_API_SECRET?: string;
  readonly ADMIN_DEV_OPEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
