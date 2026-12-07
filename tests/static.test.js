// Validações estáticas: rodam em segundos, sem navegador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import vm from 'node:vm';

const ROOT = new URL('..', import.meta.url).pathname;
const PAGES = ['index.html', 'en/index.html'];
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

test('as duas páginas existem e declaram o idioma certo', () => {
  assert.match(read('index.html'), /<html lang="pt-BR">/);
  assert.match(read('en/index.html'), /<html lang="en">/);
});

for (const page of PAGES) {
  test(`${page}: todo arquivo local referenciado existe`, () => {
    const html = read(page);
    const refs = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1])
      .filter((u) => !/^(https?:|mailto:|data:|\/\/)/.test(u));
    const missing = refs.filter((u) => !existsSync(normalize(join(ROOT, dirname(page), u))));
    assert.deepEqual(missing, [], `arquivos não encontrados: ${missing.join(', ')}`);
  });

  test(`${page}: sem e-mail ou telefone publicados`, () => {
    const text = read(page);
    assert.doesNotMatch(text, /mailto:|[\w.+-]+@[\w-]+\.[\w.]+/, 'há um e-mail na página');
    assert.doesNotMatch(text, /tel:|\(\d{2}\)\s?\d{4,5}-?\d{4}|\+55\s?\d/, 'há um telefone na página');
  });

  test(`${page}: JSON-LD válido`, () => {
    const m = read(page).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(m, 'JSON-LD ausente');
    const ld = JSON.parse(m[1]);
    assert.equal(ld['@type'], 'Person');
  });
}

test('site.webmanifest é JSON válido e os ícones existem', () => {
  const man = JSON.parse(read('site.webmanifest'));
  for (const i of man.icons) assert.ok(existsSync(join(ROOT, i.src)), `ícone ausente: ${i.src}`);
});

test('assets/data.js: camadas e ligações coerentes', () => {
  const ctx = { window: {} };
  vm.runInNewContext(read('assets/data.js'), ctx);
  const { GROUPS, LINKS } = ctx.window.PORTFOLIO;
  const ids = new Map();
  for (const g of GROUPS) for (const [id] of g.items) {
    assert.ok(!ids.has(id), `tecnologia repetida em duas camadas: ${id}`);
    ids.set(id, g.id);
  }
  assert.ok(GROUPS.filter((g) => g.side).length <= 1, 'mais de uma camada transversal');
  const seen = new Set(), degree = new Map();
  for (const [a, b] of LINKS) {
    assert.ok(ids.has(a) && ids.has(b), `ligação com id inexistente: ${a} → ${b}`);
    assert.notEqual(a, b, `ligação de ${a} com ele mesmo`);
    const key = [a, b].sort().join('|');
    assert.ok(!seen.has(key), `ligação duplicada: ${a} ↔ ${b}`);
    seen.add(key);
    degree.set(a, (degree.get(a) || 0) + 1); degree.set(b, (degree.get(b) || 0) + 1);
  }
  const isolated = [...ids.keys()].filter((id) => !degree.has(id));
  assert.deepEqual(isolated, [], `tecnologias sem nenhuma ligação: ${isolated.join(', ')}`);
});

test('scripts JS têm sintaxe válida', () => {
  for (const f of ['assets/data.js', 'assets/stack3d.js', 'assets/analytics.js']) new vm.Script(read(f), { filename: f });
  for (const page of PAGES) {
    const scripts = [...read(page).matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    scripts.forEach((s, i) => new vm.Script(s, { filename: `${page}#script${i}` }));
  }
});

test('telemetria: as duas páginas carregam assets/analytics.js e só medem no domínio publicado', () => {
  assert.match(read('index.html'), /<script src="assets\/analytics\.js" defer><\/script>/);
  assert.match(read('en/index.html'), /<script src="\.\.\/assets\/analytics\.js" defer><\/script>/);
  const js = read('assets/analytics.js').replace(/^\s*\/\/.*$/gm, '');
  assert.match(js, /DOMAINS = \['lhfernandes\.github\.io'\]/);
  assert.match(js, /data-do-not-track/);
  assert.doesNotMatch(js, /document\.cookie|localStorage\.setItem\(/, 'a telemetria não deve gravar cookies nem dados no navegador');
});
