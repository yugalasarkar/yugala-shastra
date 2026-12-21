import { defineConfig, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

interface GitaVerse {
  chapter_number: number;
  verse_number: number;
  text: string;
  transliteration: string;
  word_meanings: string;
}

const archiveProxy: Record<string, ProxyOptions> = {
  '/api/library/': { target: process.env.YUGALA_TOOLS_ORIGIN || 'https://book.yugala.org', changeOrigin: true },
  '/api/report': {
    target: 'https://book.yugala.org', changeOrigin: true,
    configure(proxy) {
      proxy.on('proxyReq', (upstream, request) => {
        const origin = request.headers.origin;
        if (origin && origin === 'http://' + request.headers.host &&
            /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) {
          upstream.setHeader('Origin', 'https://book.yugala.org');
        }
      });
    },
  },
  '/data/': { target: 'https://book.yugala.org', changeOrigin: true },
};

export default defineConfig({
  server: { proxy: archiveProxy },
  preview: { proxy: archiveProxy },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'gita-reader-data',
      enforce: 'pre',
      transform(source, id) {
        if (!id.endsWith('/src/data/gita.json')) return;
        const verses: GitaVerse[] = JSON.parse(source);
        return JSON.stringify(verses.map(({ chapter_number, verse_number, text, transliteration, word_meanings }) => ({
          chapter_number, verse_number, text, transliteration,
          word_meanings: word_meanings.split(';').filter((entry) => entry.includes('—'))
            .map((entry) => entry.split('—', 1)[0].trim()).filter(Boolean).join(' · '),
        })));
      },
    },
    {
      name: 'archive-verse-preview',
      configurePreviewServer(server) {
        server.middlewares.use((request, _response, next) => {
          const path = request.url?.split('?')[0];
          const chapter = path?.match(/^\/(mahabharata|srimad-bhagavatam)\/([1-9]\d*)\/([1-9]\d*)\/[^/]+\/?$/);
          const appendix = path?.match(/^(\/mahabharata\/harivamsha\/(?:harivamsha|vishnu|bhavishya)-parva)\/[1-9]\d*(?:\/[^/]+)?\/?$/);
          if (appendix) {
            const dist = resolve(server.config.root, server.config.build.outDir);
            if (existsSync(resolve(dist, '.' + appendix[1] + '.html'))) request.url = appendix[1] + '.html';
          } else if (chapter) {
            const page = chapter.slice(1, 4).join('/') + '.html';
            const dist = resolve(server.config.root, server.config.build.outDir);
            if (existsSync(resolve(dist, page))) request.url = '/' + page;
          }
          next();
        });
      },
    },
  ],
  build: {
    outDir: "dist",
    sourcemap: false
  }
});
