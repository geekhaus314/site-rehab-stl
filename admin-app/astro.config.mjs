import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import svelte from '@astrojs/svelte';

export default defineConfig({
  output: 'static',
  adapter: cloudflare(),
  integrations: [svelte()],
  site: 'https://admin.webrehabstl.com',
});
