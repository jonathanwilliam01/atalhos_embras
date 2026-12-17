const Busca = (() => {
  const UFS = { 'São Paulo': 'SP', 'Rio de Janeiro': 'RJ', 'Minas Gerais': 'MG' };
  const SUFIXO = /\s+homolog\.?$/i;
  const norm = t => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  const slug = t => norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function host(url) {
    try { return new URL(url).host; } catch { return url; }
  }

  // Um item por link ativo de cada tela; "texto" já vem normalizado para a busca.
  function indexar(dados) {
    const fichas = new Map(dados.clientes.map(c => [c.id, c]));
    const itens = [];
    for (const t of dados.telas) {
      for (const g of t.grupos) {
        const uf = UFS[g.nome];
        for (const i of g.itens) {
          const homolog = SUFIXO.test(i.cliente) || /homol/i.test(t.nome);
          const titulo = uf ? i.cliente.replace(SUFIXO, '').trim() : t.sistema.replace(SUFIXO, '');
          const rotulo = uf ? t.sistema : i.cliente;
          itens.push({
            url: i.url,
            chave: t.versaoApi ?? null,
            menu: t.menu ?? t.sistema,
            host: host(i.url),
            titulo,
            rotulo: homolog && !/homol/i.test(rotulo) ? `${rotulo} Homolog.` : rotulo,
            uf: uf ?? g.nome,
            porSistema: !uf,
            ficha: uf ? fichas.get(`${slug(titulo)}-${uf.toLowerCase()}`) ?? null : null,
            homolog,
            texto: norm([t.nome, t.titulo, t.apelidos, t.sistema, g.nome, uf, i.cliente, i.url].filter(Boolean).join(' '))
          });
        }
      }
    }
    return { itens, porUrl: new Map(itens.map(i => [i.url, i])) };
  }

  function agrupar(itens) {
    const grupos = new Map();
    for (const i of itens) {
      const chave = `${norm(i.titulo)}|${i.porSistema ? i.uf : ''}`;
      if (!grupos.has(chave)) grupos.set(chave, { titulo: i.titulo, uf: i.uf, porSistema: i.porSistema, ficha: i.ficha, itens: [] });
      grupos.get(chave).itens.push(i);
    }
    return [...grupos.values()];
  }

  // Todos os termos, sem acento; produção antes de homologação.
  function buscar(indice, termo) {
    const termos = norm(termo).split(/\s+/).filter(Boolean);
    if (!termos.length) return [];
    const grupos = agrupar(indice.itens.filter(i => termos.every(t => i.texto.includes(t))));
    const comeca = g => norm(g.titulo).startsWith(termos[0]) ? 0 : 1;
    for (const g of grupos) g.itens.sort((a, b) => a.homolog - b.homolog);
    return grupos.sort((a, b) => comeca(a) - comeca(b) || a.titulo.localeCompare(b.titulo, 'pt-BR'));
  }

  function comparar(a, b) {
    return a.localeCompare(b, undefined, { numeric: true });
  }

  // Maior versão numérica; build de staging ("10.1.staging.244") não conta.
  function maisRecente(versoes) {
    let atual = null;
    for (const v of versoes) if (typeof v === 'string' && /^[\d.]+$/.test(v) && (!atual || comparar(v, atual) > 0)) atual = v;
    return atual;
  }

  return { indexar, agrupar, buscar, comparar, maisRecente, norm, host };
})();

if (typeof module !== 'undefined') module.exports = Busca;
