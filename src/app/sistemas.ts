import { DadosSistema } from './shared/sistema-links/sistema-links.component';
import admWeb from './dados/adm-web.json';
import aten from './dados/aten.json';
import atendeMais from './dados/atende-mais.json';
import cib from './dados/cib.json';
import configEgov from './dados/config-egov.json';
import egov from './dados/egov.json';
import egovDev from './dados/egov-dev.json';
import gcc from './dados/gcc.json';
import goglobal from './dados/goglobal.json';
import gproWeb from './dados/gpro-web.json';
import inscritosDivida from './dados/inscritos-divida.json';
import issonline from './dados/issonline.json';
import issonlineDev from './dados/issonline-dev.json';
import itbi from './dados/itbi.json';
import jucesp from './dados/jucesp.json';
import links from './dados/links.json';
import loginNovo from './dados/login-novo.json';
import novoTransparencia from './dados/novo-transparencia.json';
import obras from './dados/obras.json';
import pessoas from './dados/pessoas.json';
import portalTransparencia from './dados/portal-transparencia.json';
import segundaVia from './dados/segunda-via.json';
import setup from './dados/setup.json';
import suprimentos from './dados/suprimentos.json';
import transparenciaEgov from './dados/transparencia-egov.json';

export type Area = 'arrecadacao' | 'administracao' | 'financas' | 'suprimentos';

export const AREAS: { id: Area | ''; nome: string }[] = [
  { id: '', nome: 'Todas' },
  { id: 'arrecadacao', nome: 'Arrecadação' },
  { id: 'administracao', nome: 'Administração/RH' },
  { id: 'financas', nome: 'Finanças' },
  { id: 'suprimentos', nome: 'Suprimentos' }
];

// Tela sem área aparece em todos os filtros.
export interface Tela {
  id: string;
  nome: string;
  dados: DadosSistema;
  areas?: Area[];
  // Sistema com scrap de versão no /api/versao.
  versao?: string;
  // Outros nomes que a busca aceita, separados por espaço.
  apelidos?: string;
}

// Seções do menu lateral. Item sem seção fica em Sistemas.
export type Secao = 'geral' | 'sistemas' | 'links';

export const SECOES: { id: Secao; nome: string }[] = [
  { id: 'geral', nome: 'Visão geral' },
  { id: 'sistemas', nome: 'Sistemas' },
  { id: 'links', nome: 'Links' }
];

// Telas da Visão geral, sem JSON próprio. Ferramentas embute o devTools.
export const TELAS_GERAIS: { id: string; nome: string; icone: string }[] = [
  { id: 'clientes', nome: 'Clientes', icone: 'fa-solid fa-city' },
  { id: 'versoes', nome: 'Versões', icone: 'fa-solid fa-code-branch' },
  { id: 'ferramentas', nome: 'Ferramentas', icone: 'fa-solid fa-screwdriver-wrench' }
];

export interface ItemMenu {
  nome: string;
  icone: string;
  secao?: Secao;
  tela?: Tela;
  // Submenu: id do grupo e telas.
  grupo?: string;
  telas?: Tela[];
}

export const MENU: ItemMenu[] = [
  { nome: 'GoGlobal', icone: 'fa-solid fa-globe', tela: { id: 'GoGlobal', nome: 'GoGlobal', dados: goglobal } },
  {
    nome: 'E-Gov', icone: 'fa-solid fa-building-columns', grupo: 'egov', telas: [
      { id: 'egov', nome: 'E-Gov Prod.', dados: egov, versao: 'egov', apelidos: 'tributario' },
      { id: 'egov_dev', nome: 'E-Gov Homol.', dados: egovDev },
      { id: 'config', nome: 'Config E-Gov', dados: configEgov },
      { id: 'segunda-via', nome: 'Nova Segunda Via', dados: segundaVia, areas: ['arrecadacao'], apelidos: 'guia boleto 2 via' },
      { id: 'itbi', nome: 'ITBI', dados: itbi, areas: ['arrecadacao'], versao: 'itbi', apelidos: 'transmissao imoveis' },
      { id: 'transparencia-egov', nome: 'Transparência', dados: transparenciaEgov, areas: ['financas'], versao: 'transparencia-egov' }
    ]
  },
  {
    nome: 'IssOnline', icone: 'fa-regular fa-newspaper', grupo: 'IssOnline', telas: [
      { id: 'IssOnline', nome: 'IssOnline Prod.', dados: issonline, areas: ['arrecadacao'], versao: 'issonline', apelidos: 'nfse nota fiscal' },
      { id: 'IssOnline-dev', nome: 'IssOnline Homol.', dados: issonlineDev, areas: ['arrecadacao'], apelidos: 'nfse nota fiscal' }
    ]
  },
  { nome: 'Facilita-SP', icone: 'fa-solid fa-exchange', tela: { id: 'jucesp', nome: 'Facilita-SP', dados: jucesp, areas: ['arrecadacao'], versao: 'jucesp', apelidos: 'redesim' } },
  { nome: 'Atende Mais', icone: 'fa-solid fa-phone', tela: { id: 'atende_mais', nome: 'Atende Mais', dados: atendeMais, areas: ['arrecadacao'], versao: 'atende-mais' } },
  { nome: 'CIB / SInter', icone: 'fa-solid fa-address-card', tela: { id: 'cib', nome: 'CIB / SInter', dados: cib, areas: ['arrecadacao'], versao: 'cib', apelidos: 'cadastro imobiliario brasileiro sinter' } },
  { nome: 'Obras', icone: 'fa-solid fa-helmet-safety', tela: { id: 'obras', nome: 'Obras', dados: obras, areas: ['arrecadacao'] } },
  { nome: 'ATEN', icone: 'fa-solid fa-clipboard-list', tela: { id: 'aten', nome: 'ATEN', dados: aten, areas: ['administracao'], versao: 'aten' } },
  { nome: 'GPRO WEB', icone: 'fa-solid fa-folder-open', tela: { id: 'gpro-web', nome: 'GPRO WEB', dados: gproWeb, areas: ['administracao'], versao: 'gpro-web' } },
  { nome: 'ADM-Web', icone: 'fa-solid fa-desktop', tela: { id: 'adm-web', nome: 'ADM-Web', dados: admWeb, areas: ['administracao'] } },
  { nome: 'GCC', icone: 'fa-solid fa-file-text', tela: { id: 'gcc', nome: 'GCC', dados: gcc, areas: ['suprimentos'], versao: 'gcc' } },
  { nome: 'Suprimentos', icone: 'fa-solid fa-boxes-stacked', tela: { id: 'suprimentos', nome: 'Suprimentos', dados: suprimentos, areas: ['suprimentos'], versao: 'suprimentos' } },
  {
    nome: 'Transparência', icone: 'fa-solid fa-magnifying-glass-dollar', grupo: 'transparencia', telas: [
      { id: 'portal-transparencia', nome: 'Transparência', dados: portalTransparencia, areas: ['financas'], versao: 'portal-transparencia' },
      { id: 'novo-transparencia', nome: 'Novo Transparência', dados: novoTransparencia, areas: ['financas'] },
      { id: 'inscritos-divida', nome: 'Inscritos em Dívida', dados: inscritosDivida, areas: ['arrecadacao'], apelidos: 'divida ativa' }
    ]
  },
  { nome: 'Config Contas', icone: 'fa-solid fa-user', tela: { id: 'login-novo', nome: 'Config Contas', dados: loginNovo, apelidos: 'login' } },
  { nome: 'Geosiap Setup', icone: 'fa-solid fa-sliders', tela: { id: 'setup', nome: 'Setup', dados: setup, versao: 'setup' } },
  { nome: 'Pessoas', icone: 'fa-solid fa-users', tela: { id: 'pessoas', nome: 'Pessoas', dados: pessoas, versao: 'pessoas' } },
  { nome: 'Links Úteis', icone: 'fa-solid fa-link', secao: 'links', tela: { id: 'links', nome: 'Links Úteis', dados: links } }
];

export const TELAS: Tela[] = MENU.flatMap(m => m.tela ? [m.tela] : m.telas ?? []);

export function telaPorId(id: string): Tela | undefined {
  return TELAS.find(t => t.id === id);
}

export function naArea(tela: Tela, area: Area | ''): boolean {
  return !area || !tela.areas || tela.areas.includes(area);
}
