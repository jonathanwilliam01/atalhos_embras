// Gera src/assets/dados.json: telas, links e clientes para apps externos (git-calm). Roda no prebuild.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const RAIZ = new URL('../src/', import.meta.url);
const BASE = 'https://atalhos-embras.vercel.app';
const UFS = { 'São Paulo': 'SP', 'Rio de Janeiro': 'RJ', 'Minas Gerais': 'MG' };
const SUFIXO_HOMOLOG = /\s+Homolog\.?$/i;
const normalizar = t => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
const slug = t => normalizar(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const lerJson = caminho => JSON.parse(readFileSync(new URL(caminho, RAIZ), 'utf8'));

const fonte = readFileSync(new URL('app/sistemas.ts', RAIZ), 'utf8');
const arquivos = Object.fromEntries([...fonte.matchAll(/import (\w+) from '\.\/dados\/([\w-]+)\.json'/g)].map(m => [m[1], m[2]]));

const telas = [];
let menu = '';
let secao = 'sistemas';
for (const linha of fonte.split('\n')) {
  const item = linha.match(/^\s*\{ nome: '([^']+)'/) ?? linha.match(/^\s*nome: '([^']+)', icone/);
  if (item) {
    menu = item[1];
    secao = linha.match(/secao: '(\w+)'/)?.[1] ?? 'sistemas';
  }
  const t = linha.match(/\{ id: '([^']+)', nome: '([^']+)', dados: (\w+)(.*?) \}/);
  if (!t) continue;
  const [, id, nome, dados, resto] = t;
  const dado = lerJson(`app/dados/${arquivos[dados]}.json`);
  telas.push({
    id, nome, menu, secao,
    sistema: dado.sistema,
    titulo: dado.titulo,
    areas: resto.match(/areas: \[([^\]]*)\]/)?.[1].match(/\w+/g) ?? [],
    apelidos: resto.match(/apelidos: '([^']+)'/)?.[1] ?? '',
    versaoApi: resto.match(/versao: '([^']+)'/)?.[1] ?? null,
    grupos: dado.grupos
      .map(g => ({ nome: g.nome, itens: g.itens.filter(i => i.url && !i.inativo).map(i => ({ cliente: i.cliente, url: i.url })) }))
      .filter(g => g.itens.length)
  });
}

const fichas = lerJson('app/clientes/clientes.json');
const brasoes = new Set(readdirSync(new URL('assets/brasoes/', RAIZ)));
const clientes = new Map();
for (const tela of telas) {
  for (const grupo of tela.grupos) {
    const uf = UFS[grupo.nome];
    if (!uf) continue;
    for (const item of grupo.itens) {
      const nome = item.cliente.replace(SUFIXO_HOMOLOG, '').trim();
      const id = `${slug(nome)}-${uf.toLowerCase()}`;
      if (!clientes.has(id)) {
        const ficha = fichas[id] ?? {};
        clientes.set(id, {
          id, nome, uf,
          site: ficha.site ?? null,
          endereco: ficha.endereco ?? null,
          telefone: ficha.telefone ?? null,
          brasao: brasoes.has(`${id}.webp`) ? `${BASE}/assets/brasoes/${id}.webp` : null,
          links: []
        });
      }
      clientes.get(id).links.push({
        tela: tela.id,
        sistema: tela.sistema,
        url: item.url,
        homologacao: SUFIXO_HOMOLOG.test(item.cliente) || /Homol/i.test(tela.nome),
        versaoApi: tela.versaoApi
      });
    }
  }
}

const { versoes } = lerJson('app/notas-versao/notas_versao.json');
const atual = versoes.map(v => v.versao).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).at(-1);

const saida = {
  portal: { url: BASE, versao: atual },
  versaoApi: `${BASE}/api/versao?sistema={versaoApi}`,
  telas,
  clientes: [...clientes.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
};
writeFileSync(new URL('assets/dados.json', RAIZ), JSON.stringify(saida));
console.log(`dados.json: ${telas.length} telas, ${saida.clientes.length} clientes`);
