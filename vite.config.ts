import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function readAppVersion(): string {
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, 'public/version.json'), 'utf8');
    const parsed = JSON.parse(raw) as { version?: string };
    return parsed.version || '1.0.0';
  } catch {
    return '1.0.0';
  }
}

function collectFilesRecursive(rootDir: string, baseDir: string, skipDirs: Set<string>, out: string[]): void {
  if (!fs.existsSync(rootDir)) return;
  const entries = fs.readdirSync(rootDir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const absPath = path.join(rootDir, entry.name);
    const relPath = path.relative(baseDir, absPath).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      if (skipDirs.has(relPath) || skipDirs.has(entry.name)) continue;
      collectFilesRecursive(absPath, baseDir, skipDirs, out);
    } else if (entry.isFile()) {
      if (
        relPath === 'public/version.json' ||
        relPath === 'public/sw.js' ||
        relPath === 'public/registerSW.js' ||
        /^public\/workbox-.*\.js$/i.test(relPath)
      ) {
        continue;
      }
      out.push(relPath);
    }
  }
}

function computeAppContentHash(): string {
  const hash = crypto.createHash('sha256');
  const skipDirs = new Set(['node_modules', 'dist', 'dev-dist', '.git', 'public/assets/aistudio']);
  const files: string[] = [];

  for (const singleFile of ['index.html', 'package.json']) {
    if (fs.existsSync(path.resolve(__dirname, singleFile))) {
      files.push(singleFile);
    }
  }
  collectFilesRecursive(path.resolve(__dirname, 'src'), __dirname, skipDirs, files);
  collectFilesRecursive(path.resolve(__dirname, 'public'), __dirname, skipDirs, files);
  files.sort();

  for (const relPath of files) {
    hash.update(relPath);
    hash.update('\0');
    hash.update(fs.readFileSync(path.resolve(__dirname, relPath)));
    hash.update('\n');
  }
  return hash.digest('hex').slice(0, 12);
}

export default defineConfig(() => {
  const appVersion = readAppVersion();
  const appBuildId = `${appVersion}-${computeAppContentHash()}`;

  const devVersionMiddleware: Plugin = {
    name: 'serve-dev-version-json',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqPath = (req.url || '').split('?')[0];
        if (reqPath !== '/version.json') {
          next();
          return;
        }
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.end(JSON.stringify({ version: appVersion, buildId: appBuildId }, null, 2));
      });
    },
  };

  return {
    define: {
      __APP_VERSION__: JSON.stringify(appVersion),
      __APP_BUILD_ID__: JSON.stringify(appBuildId),
    },
    plugins: [
      react(),
      tailwindcss(),
      devVersionMiddleware,
      VitePWA({
        registerType: 'prompt',
        includeAssets: [
          'favicon.ico',
          'apple-touch-icon.png',
          'icon.svg',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'Carrom Fair',
          short_name: 'Carrom Fair',
          description:
            'Online 1v1 multiplayer Carrom board game with Google Sign-In, cloud saves, leaderboards, and offline bot mode.',
          theme_color: '#56038B',
          background_color: '#190335',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          ignoreURLParametersMatching: [/^v$/, /^upd$/, /^utm_/, /^fbclid$/],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,jpg,jpeg,mp3,woff,woff2,json}'],
          globIgnores: ['**/assets/aistudio/**', '**/version.json'],
          navigateFallbackDenylist: [/^\/api\//, /^\/download/],
          runtimeCaching: [
            {
              urlPattern: /\/api\//,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/version\.json$/,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/(carrom-game\.html|cf-upgrade\.(js|css))(\?.*)?$/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'carrom-game-shell-cache',
                networkTimeoutSeconds: 3,
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /\/assets\/game\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'carrom-game-assets-cache',
                expiration: {
                  maxEntries: 500,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /\/game\/.*/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'carrom-game-modules-cache',
                networkTimeoutSeconds: 3,
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
          navigateFallback: 'index.html',
        },
      }),
      // Stamps dist/version.json with the exact content-based buildId baked into the client bundle
      {
        name: 'write-build-version-json',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(
              path.join(distDir, 'version.json'),
              JSON.stringify({ version: appVersion, buildId: appBuildId }, null, 2),
              'utf8'
            );
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs still resolve in production builds.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
