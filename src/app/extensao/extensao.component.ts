import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { ULTIMA_VERSAO } from '../notas-versao/notas';

interface Navegador {
  id: string;
  nome: string;
  pagina: string;
  passos: string[];
}

const CARREGAR = 'Clique em <b>Carregar sem compactação</b> e escolha a pasta descompactada.';

export const NAVEGADORES: Navegador[] = [
  {
    id: 'chrome', nome: 'Chrome', pagina: 'chrome://extensions',
    passos: [
      'Ligue o <b>Modo do desenvolvedor</b>, no canto superior direito.',
      CARREGAR,
      'Clique no ícone de peça de quebra-cabeça da barra e fixe o <b>Atalhos Embras</b>.'
    ]
  },
  {
    id: 'edge', nome: 'Edge', pagina: 'edge://extensions',
    passos: [
      'Ligue o <b>Modo do desenvolvedor</b>, no menu à esquerda.',
      'Clique em <b>Carregar descompactada</b> e escolha a pasta descompactada.',
      'Clique no ícone de peça da barra e fixe o <b>Atalhos Embras</b>.'
    ]
  },
  {
    id: 'firefox', nome: 'Firefox', pagina: 'about:debugging#/runtime/this-firefox',
    passos: [
      'Clique em <b>Carregar extensão temporária…</b>.',
      'Escolha o arquivo <b>manifest.json</b> dentro da pasta descompactada.',
      'No Firefox a extensão é temporária: some ao fechar o navegador e precisa ser carregada de novo.'
    ]
  },
  {
    id: 'vivaldi', nome: 'Vivaldi', pagina: 'vivaldi://extensions',
    passos: [
      'Ligue o <b>Modo do desenvolvedor</b>, no canto superior direito.',
      CARREGAR,
      'Fixe o <b>Atalhos Embras</b> na barra de extensões.'
    ]
  }
];

const atalhos: Record<string, string> = {
  chrome: 'chrome://extensions/shortcuts',
  edge: 'edge://extensions/shortcuts',
  firefox: 'about:addons (engrenagem → Gerenciar atalhos das extensões)',
  vivaldi: 'vivaldi://extensions (Atalhos de teclado)'
};

@Component({
  selector: 'app-extensao',
  templateUrl: './extensao.component.html',
  styleUrl: './extensao.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ExtensaoComponent {
  @Output() close = new EventEmitter<void>();

  readonly navegadores = NAVEGADORES;
  readonly versao = ULTIMA_VERSAO?.versao ?? '';
  atual = this.detectar();
  copiado = false;

  get navegador(): Navegador { return NAVEGADORES.find(n => n.id === this.atual) ?? NAVEGADORES[0]; }
  get paginaAtalhos(): string { return atalhos[this.atual]; }

  private detectar(): string {
    const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
    return /Edg\//.test(ua) ? 'edge' : /Firefox\//.test(ua) ? 'firefox' : /Vivaldi/.test(ua) ? 'vivaldi' : 'chrome';
  }

  copiarPagina() {
    navigator.clipboard.writeText(this.navegador.pagina).then(() => {
      this.copiado = true;
      setTimeout(() => this.copiado = false, 2000);
    });
  }
}
