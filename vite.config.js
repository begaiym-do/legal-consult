import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-vercel';
import { defineConfig } from 'vite';
import { cspDirectives } from './src/config/security.js';

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter(),
      // Content-Security-Policy: origins only from src/config/security.js (spec 4.3)
      csp: { mode: 'auto', directives: cspDirectives },
      // the phone app registers its worker itself, only when switched on (features/install-app/register.js)
      serviceWorker: { register: false }
    })
  ],
  server: { fs: { allow: ['content'] } },
  test: {
    include: ['tests/**/*.test.js', 'src/**/*.test.js']
  }
});
