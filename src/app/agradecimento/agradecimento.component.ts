import { Component, EventEmitter, HostListener, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-agradecimento',
    templateUrl: './agradecimento.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './agradecimento.component.scss'
})
export class AgradecimentoComponent {
  @Output() close = new EventEmitter<void>();

  readonly destaques = [
    { icone: 'fa-magnifying-glass', titulo: 'Busca rápida (Ctrl K)', texto: 'por cliente, sistema, apelido ou versão.' },
    { icone: 'fa-star', titulo: 'Favoritos e Recentes', texto: 'seus links do dia a dia na tela inicial.' },
    { icone: 'fa-users', titulo: 'Tela Clientes', texto: 'brasão, contatos, links e anotações de cada município.' },
    { icone: 'fa-code-branch', titulo: 'Versões dos clientes', texto: 'quem está desatualizado ou fora do ar.' },
    { icone: 'fa-layer-group', titulo: 'Tudo em um só lugar', texto: 'o Atalhos Tributário agora faz parte do portal.' },
    { icone: 'fa-palette', titulo: 'Com a sua cara', texto: 'temas de cores, decoração de época e app instalável.' },
  ];

  @HostListener('document:keydown.escape')
  fechar() {
    this.close.emit();
  }
}
