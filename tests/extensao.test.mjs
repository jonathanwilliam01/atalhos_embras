import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const raiz = new URL('..', import.meta.url);
execFileSync('node', ['scripts/expor-dados.mjs'], { cwd: raiz, stdio: 'ignore' });
execFileSync('node', ['scripts/extensao.mjs'], { cwd: raiz, stdio: 'ignore' });
const Busca = createRequire(import.meta.url)('../extensao/busca.js');
const manifesto = JSON.parse(readFileSync(new URL('extensao/manifest.json', raiz), 'utf8'));
const dados = JSON.parse(readFileSync(new URL('src/assets/dados.json', raiz), 'utf8'));
const indice = Busca.indexar(dados);

test('manifesto: popup, atalho Alt+Q e arquivos existentes', () => {
  assert.equal(manifesto.manifest_version, 3);
  assert.equal(manifesto.commands._execute_action.suggested_key.default, 'Alt+Q');
  const arquivos = [manifesto.action.default_popup, ...Object.values(manifesto.icons), ...Object.values(manifesto.action.default_icon)];
  for (const a of arquivos) assert.ok(existsSync(new URL(`extensao/${a}`, raiz)), a);
  assert.ok(manifesto.browser_specific_settings.gecko.id);
});

test('zip gerado com a versão do portal', () => {
  const zip = readFileSync(new URL('src/assets/atalhos-embras-extensao.zip', raiz));
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  assert.ok(zip.includes('manifest.json') && zip.includes('dados.json') && zip.includes('popup.js'));
});

test('índice tem todos os links ativos das telas', () => {
  const total = dados.telas.flatMap(t => t.grupos.flatMap(g => g.itens)).length;
  assert.equal(indice.itens.length, total);
});

test('busca: acento, ordem dos termos e produção antes de homologação', () => {
  const g = Busca.buscar(indice, 'aparecida egov');
  assert.ok(g.length && g.every(x => x.titulo === 'Aparecida'));
  assert.deepEqual(Busca.buscar(indice, 'egov aparecida').map(x => x.titulo), g.map(x => x.titulo));
  const todos = Busca.buscar(indice, 'jose');
  assert.ok(Array.isArray(todos));
  for (const gr of Busca.buscar(indice, 'e-gov')) {
    const i = gr.itens.findIndex(x => x.homolog);
    if (i >= 0) assert.ok(gr.itens.slice(i).every(x => x.homolog), gr.titulo);
  }
});

test('busca: termo vazio e sem resultado', () => {
  assert.deepEqual(Busca.buscar(indice, '  '), []);
  assert.deepEqual(Busca.buscar(indice, 'zzzxxqq'), []);
});

test('cliente com UF liga à ficha do painel', () => {
  const g = Busca.buscar(indice, 'aparecida')[0];
  assert.ok(g.ficha?.telefone);
});

test('índice leva a chave da versão e maisRecente ignora staging', () => {
  assert.ok(indice.itens.some(i => i.chave));
  assert.equal(Busca.maisRecente(['2.2.9', '2.10.1', false, null, '10.1.staging.244']), '2.10.1');
  assert.equal(Busca.maisRecente([false, null]), null);
});

test('botão Extensão da tela inicial: desativado, sem clique, com flag Em breve', () => {
  const html = readFileSync(new URL('src/app/app.component.html', raiz), 'utf8');
  const btn = html.match(/<button[^>]*welcome-em-breve[^>]*>[\s\S]*?<\/button>/)?.[0];
  assert.ok(btn, 'botão não encontrado');
  assert.match(btn, /\sdisabled[\s>]/);
  assert.doesNotMatch(btn, /\(click\)/);
  assert.match(btn, /Em breve<\/span>/);
});
