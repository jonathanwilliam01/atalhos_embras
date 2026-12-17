const api = globalThis.browser ?? chrome;
const PORTAL = 'https://atalhos-embras.vercel.app';
const MAX_ITENS = 80;
const HORAS_CACHE = 1;
const HORAS_VERSAO = 0.5;

const busca = document.getElementById('busca');
const lista = document.getElementById('lista');
const rodape = document.getElementById('status');

const ICONES = {
  copiar: '<svg viewBox="0 0 16 16"><path d="M4 1h7a2 2 0 0 1 2 2v7h-1.5V3a.5.5 0 0 0-.5-.5H4zM2 4h7a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/></svg>',
  nome: '<svg viewBox="0 0 16 16"><path d="M2 2h12v2H9v10H7V4H2z"/></svg>',
  estrela: '<svg viewBox="0 0 16 16"><polygon points="8,1 10,6 15,6.2 11,9.5 12.4,14.7 8,11.8 3.6,14.7 5,9.5 1,6.2 6,6"/></svg>'
};

let indice = { itens: [], porUrl: new Map() };
let versaoDados = '';
let favoritos = [];
let recentes = [];
let visiveis = [];
let sel = 0;
let fichasAbertas = new Set();
let grupos = [];
let aviso;
let menus = [];
let menuAberto = null;
let usos = {};
let abaHost = '';
let versoes = {};
let versoesQuando = {};
const ultimas = {};
const pedidos = new Set();

const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function mostrar(texto) {
  clearTimeout(aviso);
  rodape.textContent = texto;
  rodape.classList.add('aviso');
  aviso = setTimeout(() => {
    rodape.classList.remove('aviso');
    rodape.textContent = resumo();
  }, 1600);
}

const resumo = () => `${indice.itens.length} links`;

async function copiar(texto, msg) {
  try {
    await navigator.clipboard.writeText(texto);
    mostrar(msg);
  } catch {
    mostrar('Não foi possível copiar');
  }
}

function abrir(url, segundoPlano) {
  recentes = [url, ...recentes.filter(u => u !== url)].slice(0, 20);
  usos[url] = (usos[url] ?? 0) + 1;
  api.storage.local.set({ recentes, usos });
  api.tabs.create({ url, active: !segundoPlano });
  if (!segundoPlano) window.close();
  else if (!busca.value) desenhar();
}

function alternarFavorito(url) {
  favoritos = favoritos.includes(url) ? favoritos.filter(u => u !== url) : [url, ...favoritos];
  api.storage.local.set({ favoritos });
  desenhar(true);
}

function chipVersao(i) {
  const v = versoes[i.chave]?.[i.url];
  if (v == null) return '';
  if (v === false) return '<span class="ver fora" title="Não respondeu na última verificação">fora</span>';
  const atual = ultimas[i.chave] ??= Busca.maisRecente(Object.values(versoes[i.chave]));
  const velha = atual && /^[\d.]+$/.test(v) && Busca.comparar(v, atual) < 0;
  return `<span class="ver${velha ? ' velha' : ''}" title="${velha ? `Desatualizada (atual ${esc(atual)})` : 'Versão'}">${esc(v)}</span>`;
}

function carregarVersoes(itens) {
  for (const c of new Set(itens.map(i => i.chave).filter(Boolean))) {
    if (pedidos.has(c) || Date.now() - (versoesQuando[c] ?? 0) < HORAS_VERSAO * 3600e3) continue;
    pedidos.add(c);
    fetch(`${PORTAL}/api/versao?sistema=${encodeURIComponent(c)}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(v => {
        versoes[c] = v;
        versoesQuando[c] = Date.now();
        delete ultimas[c];
        api.storage.local.set({ versoes, versoesQuando });
        desenhar(true);
      })
      .catch(() => {});
  }
}

function itensDaAba() {
  if (!abaHost) return null;
  const achados = indice.itens.filter(i => !i.porSistema && i.host === abaHost);
  if (new Set(achados.map(i => `${i.titulo}|${i.uf}`)).size !== 1) return null;
  const { titulo, uf } = achados[0];
  return { titulo, itens: indice.itens.filter(i => !i.porSistema && i.titulo === titulo && i.uf === uf).sort((a, b) => a.homolog - b.homolog) };
}

function linhaItem(i, posicao, comCliente, rotuloHtml) {
  const fav = favoritos.includes(i.url);
  return `<div class="item" data-i="${posicao}" title="${esc(i.url)}">
    <span class="rot">${rotuloHtml ?? `${comCliente ? `${esc(i.titulo)} <small>·</small> ` : ''}${esc(i.rotulo)}`}</span>${chipVersao(i)}<span class="host">${esc(i.host)}</span>
    <button data-a="fav" class="${fav ? 'on' : ''}" title="${fav ? 'Remover dos favoritos' : 'Favoritar'}">${ICONES.estrela}</button>
    <button data-a="copiar" title="Copiar link">${ICONES.copiar}</button>
    <button data-a="nome" title="Copiar com o nome (Cliente - Sistema: link)">${ICONES.nome}</button>
  </div>`;
}

function montarMenus() {
  const mapa = new Map();
  for (const i of indice.itens) {
    const m = mapa.get(i.menu) ?? mapa.set(i.menu, { nome: i.menu, rotulos: new Set(), ufs: new Map(), total: 0 }).get(i.menu);
    m.rotulos.add(i.rotulo);
    m.total++;
    if (!m.ufs.has(i.uf)) m.ufs.set(i.uf, []);
    m.ufs.get(i.uf).push(i);
  }
  menus = [...mapa.values()];
  for (const m of menus) {
    m.multi = m.rotulos.size > 1;
    for (const itens of m.ufs.values()) if (!itens[0].porSistema) itens.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
  }
}

function rotuloMenu(i, multi) {
  if (i.porSistema) return esc(i.rotulo);
  return multi ? `${esc(i.titulo)} <small>·</small> ${esc(i.rotulo)}` : esc(i.titulo);
}

function htmlMenus() {
  let html = '<div class="titulo">Sistemas</div><div class="menus">';
  for (const m of menus) {
    const aberto = m.nome === menuAberto;
    html += `<div class="menu${aberto ? ' aberto' : ''}"><button class="menu-cab" data-a="menu" data-m="${esc(m.nome)}" title="${m.total} links"><span>${esc(m.nome)}</span><small>${m.total}</small></button>`;
    if (aberto) {
      for (const [uf, itens] of m.ufs) {
        html += `<div class="menu-uf"><span>${esc(uf)}</span><small>${itens.length}</small></div><div class="menu-links" data-k="${esc(uf)}">`;
        for (const i of itens) { html += linhaItem(i, visiveis.length, false, rotuloMenu(i, m.multi)); visiveis.push(i); }
        html += '</div>';
      }
    }
    html += '</div>';
  }
  return html + '</div>';
}

function htmlFicha(g, n) {
  const f = g.ficha ?? {};
  const campos = [['Site', 'site'], ['Telefone', 'telefone'], ['Endereço', 'endereco']].filter(([, k]) => f[k]);
  const linhas = campos.map(([rot, k]) =>
    `<div><b>${rot}</b><span>${esc(f[k])}</span><button data-a="cf" data-g="${n}" data-k="${k}" title="Copiar">${ICONES.copiar}</button></div>`).join('');
  return `<div class="ficha">${linhas}<button class="todos" data-a="todos" data-g="${n}">Copiar todos os links (${g.itens.length})</button></div>`;
}

function desenhar(manter) {
  visiveis = [];
  grupos = [];
  const termo = busca.value.trim();
  let html = '';
  const vistos = new Set();
  const bloco = (titulo, itens, comCliente = true) => {
    itens = itens.filter(i => !vistos.has(i.url));
    if (!itens.length) return;
    html += `<div class="titulo">${titulo}</div>`;
    for (const i of itens) { vistos.add(i.url); html += linhaItem(i, visiveis.length, comCliente); visiveis.push(i); }
  };
  const doIndice = urls => urls.map(u => indice.porUrl.get(u)).filter(Boolean);

  if (!termo) {
    const daAba = itensDaAba();
    if (daAba) bloco(`Aba atual · ${esc(daAba.titulo)}`, daAba.itens, false);
    else html += htmlMenus();
    bloco('★ Favoritos', doIndice(favoritos));
    const top = Object.entries(usos).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([u]) => u);
    bloco('Mais usados', doIndice(top).slice(0, 8));
    bloco('Recentes', doIndice(recentes).slice(0, 8));
    if (!html) html = '<div class="vazio">Digite para buscar.<br>Favorite um link com a estrela para vê-lo aqui.</div>';
  } else {
    grupos = Busca.buscar(indice, termo);
    let usados = 0;
    grupos.forEach((g, n) => {
      if (usados >= MAX_ITENS) return;
      html += `<div class="grupo"><span class="nome">${esc(g.titulo)}</span><span class="uf">${esc(g.uf)}</span>${g.porSistema ? '' : `<button data-a="ficha" data-g="${n}">dados</button>`}</div>`;
      if (fichasAbertas.has(n)) html += htmlFicha(g, n);
      for (const i of g.itens) {
        if (usados++ >= MAX_ITENS) break;
        html += linhaItem(i, visiveis.length);
        visiveis.push(i);
      }
    });
    const total = grupos.reduce((s, g) => s + g.itens.length, 0);
    if (!total) html = '<div class="vazio">Nenhum resultado.</div>';
    else if (total > MAX_ITENS) html += `<div class="vazio">Mostrando ${MAX_ITENS} de ${total}. Refine a busca.</div>`;
  }

  const topo = lista.scrollTop;
  const internos = new Map([...lista.querySelectorAll('.menu-links')].map(el => [el.dataset.k, el.scrollTop]));
  lista.innerHTML = html;
  if (manter) lista.querySelectorAll('.menu-links').forEach(el => { el.scrollTop = internos.get(el.dataset.k) ?? 0; });
  carregarVersoes(visiveis);
  if (!manter) sel = 0;
  sel = Math.min(sel, Math.max(visiveis.length - 1, 0));
  marcar(false);
  lista.scrollTop = manter ? topo : 0;
}

function marcar(rolar = true) {
  lista.querySelector('.item.sel')?.classList.remove('sel');
  const el = lista.querySelector(`.item[data-i="${sel}"]`);
  el?.classList.add('sel');
  if (rolar) el?.scrollIntoView({ block: 'nearest' });
}

const comNome = i => `${i.titulo} - ${i.rotulo}: ${i.url}`;

lista.addEventListener('click', e => {
  const botao = e.target.closest('[data-a]');
  const linha = e.target.closest('.item');
  const i = linha ? visiveis[linha.dataset.i] : null;
  if (!botao) {
    if (i) abrir(i.url, e.ctrlKey || e.metaKey);
    return;
  }
  const g = grupos[botao.dataset.g];
  switch (botao.dataset.a) {
    case 'menu':
      menuAberto = menuAberto === botao.dataset.m ? null : botao.dataset.m;
      sel = 0;
      desenhar(true);
      return lista.querySelector('.menu.aberto')?.scrollIntoView({ block: 'start' });
    case 'fav': return alternarFavorito(i.url);
    case 'copiar': return copiar(i.url, 'Link copiado');
    case 'nome': return copiar(comNome(i), 'Copiado com o nome');
    case 'ficha':
      fichasAbertas.has(+botao.dataset.g) ? fichasAbertas.delete(+botao.dataset.g) : fichasAbertas.add(+botao.dataset.g);
      return desenhar(true);
    case 'cf': return copiar(g.ficha[botao.dataset.k], 'Copiado');
    case 'todos': return copiar(g.itens.map(comNome).join('\n'), 'Links copiados');
  }
});

busca.addEventListener('input', () => {
  fichasAbertas.clear();
  desenhar();
});

document.addEventListener('keydown', e => {
  const ctrl = e.ctrlKey || e.metaKey;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (!visiveis.length) return;
    sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + visiveis.length) % visiveis.length;
    marcar();
  } else if (e.key === 'Enter' && visiveis[sel]) {
    e.preventDefault();
    abrir(visiveis[sel].url, ctrl);
  } else if (ctrl && e.key.toLowerCase() === 'c' && visiveis[sel] && busca.selectionStart === busca.selectionEnd) {
    e.preventDefault();
    copiar(visiveis[sel].url, 'Link copiado');
  } else if (e.key === 'Escape') {
    if (busca.value) { busca.value = ''; desenhar(); } else window.close();
  }
});

function usar(dados) {
  indice = Busca.indexar(dados);
  montarMenus();
  versaoDados = dados.portal.versao;
  rodape.textContent = resumo();
  rodape.title = `Dados ${versaoDados}`;
  desenhar(true);
}

async function abaAtual() {
  try {
    const [aba] = await api.tabs.query({ active: true, currentWindow: true });
    return aba?.url ? new URL(aba.url).host : '';
  } catch {
    return '';
  }
}

// Dados do zip abrem na hora; o portal atualiza em segundo plano e fica em cache.
function focar() {
  window.focus();
  busca.focus();
  busca.select();
}
window.addEventListener('focus', focar);
document.addEventListener('DOMContentLoaded', focar);
let tentativas = 0;
const insistir = setInterval(() => {
  if ((document.hasFocus() && document.activeElement === busca) || ++tentativas > 20) return clearInterval(insistir);
  focar();
}, 50);

async function iniciar() {
  focar();
  const [guardado, embutido, host] = await Promise.all([
    api.storage.local.get(['dados', 'quando', 'favoritos', 'recentes', 'usos', 'versoes', 'versoesQuando']),
    fetch('dados.json').then(r => r.json()),
    abaAtual()
  ]);
  favoritos = guardado.favoritos ?? [];
  recentes = guardado.recentes ?? [];
  abaHost = host;
  usos = guardado.usos ?? {};
  versoes = guardado.versoes ?? {};
  versoesQuando = guardado.versoesQuando ?? {};
  const cache = guardado.dados && Busca.comparar(guardado.dados.portal.versao, embutido.portal.versao) >= 0 ? guardado.dados : null;
  usar(cache ?? embutido);

  const velho = !guardado.quando || Date.now() - guardado.quando > HORAS_CACHE * 3600e3;
  if (!velho) return;
  try {
    const novo = await fetch(`${PORTAL}/assets/dados.json`).then(r => r.json());
    if (!novo.telas?.length) return;
    await api.storage.local.set({ dados: novo, quando: Date.now() });
    if (novo.portal.versao !== versaoDados) usar(novo);
  } catch {}
}

iniciar();
