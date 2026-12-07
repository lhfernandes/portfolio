// Verificação no navegador: cada página × tema, com Chrome headless.
// Falha se houver erro de console, arquivo local quebrado, violação de acessibilidade (axe)
// ou rolagem horizontal no celular (390px). Também abre o mapa 3D e confere se ele iniciou.
import puppeteer from 'puppeteer-core';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = new URL('..', import.meta.url).pathname;
const exe = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((f) => existsSync(f));
const axeSrc = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
let failures = 0;
for (const page of ['index.html', 'en/index.html']) for (const theme of ['light', 'dark']) {
  const p = await browser.newPage(); await p.bringToFront();
  const errs = [];
  await p.evaluateOnNewDocument((t, three) => { try { localStorage.setItem('theme', t); } catch (e) {} if (three) window.THREE_SRC = three; }, theme, process.env.THREE_SRC || '');
  p.on('pageerror', (e) => errs.push('erro JS: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_(TUNNEL|NAME|INTERNET|PROXY)/.test(m.text())) errs.push('console: ' + m.text()); });
  p.on('requestfailed', (r) => { if (r.url().startsWith('file:')) errs.push('404: ' + r.url()); });
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto('file://' + join(ROOT, page));
  await sleep(800);
  // leva o mapa à tela e espera o 3D iniciar
  await p.evaluate(() => document.getElementById('map')?.scrollIntoView());
  await sleep(4000);
  const map3d = await p.evaluate(() => {
    const canvas = document.getElementById('stack-canvas');
    const fallback = document.querySelector('.map-fallback');
    return { started: !!document.querySelector('.map-stages button[aria-current]'), fallback: fallback && !fallback.hidden, canvas: !!canvas };
  });
  if (!map3d.started && !map3d.fallback) errs.push('o mapa 3D não iniciou nem mostrou o aviso de fallback');
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await sleep(1500);
  await p.addScriptTag({ content: axeSrc });
  const axe = await p.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => `${v.id} (${v.nodes.length})`));
  await p.setViewport({ width: 390, height: 844 }); await sleep(800);
  const overflow = await p.evaluate(() => { const w = document.documentElement.clientWidth; return [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > w + 1).slice(0, 5).map((e) => e.tagName.toLowerCase() + '.' + e.className); });
  const ok = !errs.length && !axe.length && !overflow.length;
  if (!ok) failures++;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${page} [${theme}] 3D: ${map3d.started ? 'iniciou' : map3d.fallback ? 'fallback' : 'não iniciou'}`
    + (errs.length ? '\n  ' + errs.join('\n  ') : '') + (axe.length ? '\n  axe: ' + axe.join(', ') : '') + (overflow.length ? '\n  overflow 390px: ' + overflow.join(', ') : ''));
  await p.close();
}
await browser.close();
process.exit(failures ? 1 : 0);
