// Empacota extensao/ + dados.json em src/assets/atalhos-embras-extensao.zip. Roda no prebuild, depois de expor-dados.mjs.
import { crc32, deflateRawSync } from 'node:zlib';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const ORIGEM = join(RAIZ, 'extensao');
const SAIDA = join(RAIZ, 'src/assets/atalhos-embras-extensao.zip');

const { versoes } = JSON.parse(readFileSync(join(RAIZ, 'src/app/notas-versao/notas_versao.json'), 'utf8'));
const atual = versoes.map(v => v.versao).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).at(-1);

const listar = dir => readdirSync(dir).flatMap(n => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? listar(p) : [p];
});

const arquivos = listar(ORIGEM).map(p => {
  const nome = relative(ORIGEM, p).split(sep).join('/');
  let dados = readFileSync(p);
  if (nome === 'manifest.json') {
    const m = JSON.parse(dados.toString());
    m.version = atual.slice(1);
    dados = Buffer.from(JSON.stringify(m, null, 2));
  }
  return { nome, dados };
});
arquivos.push({ nome: 'dados.json', dados: readFileSync(join(RAIZ, 'src/assets/dados.json')) });

const d = new Date();
const hora = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
const data = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
const locais = [];
const centrais = [];
let pos = 0;

for (const { nome, dados } of arquivos) {
  const n = Buffer.from(nome);
  const comp = deflateRawSync(dados, { level: 9 });
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6);
  local.writeUInt16LE(8, 8);
  local.writeUInt16LE(hora, 10);
  local.writeUInt16LE(data, 12);
  local.writeUInt32LE(crc32(dados), 14);
  local.writeUInt32LE(comp.length, 18);
  local.writeUInt32LE(dados.length, 22);
  local.writeUInt16LE(n.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  local.copy(central, 6, 4, 30);
  central.writeUInt32LE(pos, 42);
  locais.push(local, n, comp);
  centrais.push(central, n);
  pos += local.length + n.length + comp.length;
}

const fim = Buffer.alloc(22);
fim.writeUInt32LE(0x06054b50, 0);
fim.writeUInt16LE(arquivos.length, 8);
fim.writeUInt16LE(arquivos.length, 10);
fim.writeUInt32LE(centrais.reduce((s, b) => s + b.length, 0), 12);
fim.writeUInt32LE(pos, 16);

writeFileSync(SAIDA, Buffer.concat([...locais, ...centrais, fim]));
console.log(`extensão ${atual}: ${arquivos.length} arquivos`);
