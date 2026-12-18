import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const webRoot = dirname(fileURLToPath(import.meta.url));

/**
 * إعدادات Vite — PWA كاملة الأهلية مع تخزين مؤقت ذكي:
 * الاستجابات القديمة تُعرض فورًا ثم تُحدّث في الخلفية (Stale-While-Revalidate)
 * حتى يعمل المطبخ دون اتصال — جوهر التجربة في شبكات اليمن المتقطعة.
 *
 * الحزمة المشتركة تُستهلك من مصدرها مباشرة داخل المستودع (تجاوز نسخة CJS)
 * حتى يعمل محرك «ماذا أطبخ؟» في المتصفح من نفس مصدر الخادم دون إعادة بناء.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@qidra/shared': resolve(webRoot, '../../packages/shared/src/index.ts'),
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.svg'],
      manifest: {
        name: 'قِدرة — مطبخ اليمن المفتوح',
        short_name: 'قِدرة',
        description:
          'ماذا أطبخ بما عندي؟ وصفات يمنية مرجعية ومحرك مطابقة مخزن غذائي وتحجيم أفراد ووصفات مجتمعية — يعمل دون اتصال',
        dir: 'rtl',
        lang: 'ar',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#17100b',
        theme_color: '#17100b',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: /\/v1\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'qidra-api-cache',
              expiration: { maxEntries: 120, maxAgeSeconds: 86_400 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5175,
    proxy: {
      '/v1': { target: 'http://localhost:3005', changeOrigin: true },
    },
  },
  preview: {
    port: 5175,
    proxy: {
      '/v1': { target: 'http://localhost:3005', changeOrigin: true },
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
