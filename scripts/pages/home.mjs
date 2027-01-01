// Home page.
import { longDate } from '../../src/lib/dates.js';
import { dailyBlock, cards, sortedDates, links } from './common.mjs';

export function homePage({ themes, dates, u, today, count }) {
  const themeCount = Object.keys(themes).length;
  const upcoming = sortedDates(dates, today).slice(0, 6);
  const popular = [
    'animais',
    'frutas',
    'profissoes',
    'corpo-humano',
    'estados-do-brasil',
    'capitais-do-brasil',
    'sistema-solar',
    'folclore',
    'meio-ambiente',
    'esportes',
    'biblico',
    'ingles-animais',
  ].filter(s => themes[s]);
  const body = `
<section class="hero">
  <div>
    <h1>Atividades para <em>imprimir</em> e jogar, prontas na hora</h1>
    <p class="intro">Escolha o tema, o nível e o tamanho. O Imprime Aí monta uma folha A4 limpa, com gabarito, direto no seu navegador: caça-palavras, cruzadinha, sudoku, labirinto, continhas, tabuada, caligrafia, bingo e alfabetização.</p>
    <div class="hero-actions"><a class="btn primary" href="${u('/caca-palavras/')}">Criar um caça-palavras</a><a class="btn" href="${u('/atividades/')}">Ver por ano escolar</a><a class="btn" href="${u('/jogar/')}">Jogar online</a></div>
    <ul class="hero-badges"><li>Grátis</li><li>Sem cadastro</li><li>Sem marca-d'água</li><li>Com gabarito</li></ul>
  </div>
  <div class="hero-stack" aria-hidden="true">{{HOME_SHEET}}</div>
</section>
<section aria-labelledby="t-generators"><h2 id="t-generators">O que você quer imprimir?</h2>${cards(u)}</section>
</div>
<section class="band" aria-labelledby="t-daily"><div class="center"><h2 id="t-daily">Desafio do dia</h2><p class="intro">Um jogo novo de cada tipo todos os dias, igual para todo mundo. Sua sequência de dias fica guardada só neste aparelho.</p>${dailyBlock(u)}</div></section>
<div class="center">
<section aria-labelledby="t-how"><h2 id="t-how">Como funciona</h2>
<div class="prose"><ol><li><b>Escolha a atividade</b> e ajuste as opções: tema, nível, tamanho, quantidade.</li><li><b>Confira a prévia</b>, que já é a folha de verdade. Não gostou? Toque em <b>Gerar outra</b>.</li><li><b>Imprima</b> ou salve em PDF pelo próprio navegador. O gabarito sai em página separada.</li></ol>
<p>Cada folha tem um <b>código</b> no rodapé. O link da folha guarda esse código e as opções, então dá para reabrir, reimprimir ou enviar exatamente a mesma atividade para outra pessoa.</p></div></section>
<section aria-labelledby="t-grades"><h2 id="t-grades">Por ano escolar</h2>${links(u, [
    ['/atividades/educacao-infantil/', 'Educação infantil'],
    ['/atividades/1-ano/', '1º ano'],
    ['/atividades/2-ano/', '2º ano'],
    ['/atividades/3-ano/', '3º ano'],
    ['/atividades/4-ano/', '4º ano'],
    ['/atividades/5-ano/', '5º ano'],
    ['/atividades/para-idosos/', 'Para idosos'],
  ])}</section>
<section aria-labelledby="t-dates"><h2 id="t-dates">Próximas datas comemorativas</h2>${links(u, [...upcoming.map(d => [`/datas-comemorativas/${d.slug}/`, `${d.title} · ${longDate(d.next, false)}`]), ['/datas-comemorativas/', 'Todas as datas']])}</section>
<section aria-labelledby="t-themes"><h2 id="t-themes">Caça-palavras por tema</h2><p>São ${themeCount} temas com listas de palavras revisadas, cada um em três níveis e em versões de letras grandes.</p>${links(u, [...popular.map(s => [`/caca-palavras/${s}/`, themes[s].title]), ['/caca-palavras/', `Ver os ${themeCount} temas`]])}</section>
<section class="faq prose" aria-labelledby="t-faq"><h2 id="t-faq">Perguntas frequentes</h2>{{FAQ}}</section>
{{SUPPORT}}`;
  return {
    path: '/',
    type: 'home',
    og: 'capa',
    title: 'Imprime Aí: atividades escolares e passatempos para imprimir',
    fullTitle: true,
    description: `Gere caça-palavras, cruzadinhas, sudoku, labirintos, continhas, tabuada, caligrafia e bingo para imprimir em A4, com gabarito. Grátis, sem cadastro, ou jogue online.`,
    body,
    homeSheet: { type: 'caca-palavras', params: { nivel: 'facil', tam: 'p' }, themeSlug: 'animais' },
    faq: [
      ['É grátis mesmo?', 'Sim. Todas as folhas e jogos são gratuitos, sem cadastro e sem limite de quantidade.'],
      [
        "As folhas saem com marca-d'água?",
        'Não. Há apenas uma linha pequena no rodapé com o endereço do site e o código da folha, que serve para você reabrir a mesma atividade.',
      ],
      [
        'Posso usar na escola e tirar cópias?',
        'Pode. As folhas são feitas para isso: imprima, copie e distribua para os seus alunos, filhos ou pacientes. Só não é permitido revender as folhas ou republicar o conteúdo em massa em outro site.',
      ],
      [
        'Preciso instalar alguma coisa?',
        'Não. Tudo funciona no navegador do computador, do tablet ou do celular. Para imprimir, use o botão Imprimir da página; para guardar, escolha "Salvar como PDF" na janela de impressão.',
      ],
      [
        'O que eu digito é enviado para algum lugar?',
        'Não. As palavras, o nome da criança e as opções ficam só no seu aparelho. O site não tem cadastro nem banco de dados.',
      ],
      [
        'As atividades seguem a BNCC?',
        'As atividades são material de apoio e não trazem códigos de habilidades. Preferimos não afirmar alinhamento sem conferir habilidade por habilidade; quem define o planejamento é a professora ou o professor.',
      ],
    ],
    count,
  };
}
