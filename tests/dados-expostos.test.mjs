import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

execFileSync('node', ['scripts/expor-dados.mjs'], { cwd: new URL('..', import.meta.url), stdio: 'ignore' });
const dados = JSON.parse(readFileSync(new URL('../src/assets/dados.json', import.meta.url), 'utf8'));
const { sistemas } = createRequire(import.meta.url)('../api/versao.js');

test('portal, telas e clientes preenchidos', () => {
  assert.match(dados.portal.versao, /^V\d+\.\d{2}\.\d{2}\.\d{2}$/);
  assert.ok(dados.telas.length && dados.clientes.length);
});

test('cliente tem id uf-slug e ao menos um link', () => {
  for (const c of dados.clientes) {
    assert.match(c.id, /^[a-z0-9-]+-(sp|rj|mg)$/);
    assert.ok(c.links.length, c.id);
  }
});

test('versaoApi existe no api/versao.js', () => {
  for (const t of dados.telas.filter(t => t.versaoApi)) assert.ok(sistemas[t.versaoApi], t.id);
});
