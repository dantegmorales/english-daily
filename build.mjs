// Builds the whole app into ONE self-contained file: "English Daily.html".
// Double-click that file to open it in Chrome; no server needed.
//   pnpm run build   → build once
//   pnpm run dev     → rebuild on every change (refresh the browser tab)
import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const OUT = 'English Daily.html';
const watch = process.argv.includes('--watch');

const options = {
  entryPoints: ['src/main.tsx'],
  bundle: true,
  minify: !watch,
  format: 'iife',
  target: ['chrome115', 'safari16'],
  jsx: 'automatic',
  loader: { '.worker': 'text', '.webp': 'dataurl' },
  write: false,
  outdir: 'out',
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': watch ? '"development"' : '"production"' },
  logLevel: 'info',
};

function emit(result) {
  if (!result.outputFiles) return;
  const js = result.outputFiles.find((f) => f.path.endsWith('.js'))?.text ?? '';
  const css = result.outputFiles.find((f) => f.path.endsWith('.css'))?.text ?? '';
  const html = readFileSync('index.html', 'utf8')
    .replace('<!--CSS-->', () => `<style>${css}</style>`)
    .replace('<!--JS-->', () => `<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`);
  writeFileSync(OUT, html);
  console.log(`✓ ${OUT} (${Math.round(html.length / 1024)} KB)`);
}

if (watch) {
  const ctx = await esbuild.context({
    ...options,
    plugins: [{ name: 'emit', setup: (b) => b.onEnd((r) => r.errors.length === 0 && emit(r)) }],
  });
  await ctx.watch();
  console.log('Watching for changes… (Ctrl+C to stop)');
} else {
  emit(await esbuild.build(options));
}
