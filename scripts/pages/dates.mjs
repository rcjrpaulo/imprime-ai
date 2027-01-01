// Commemorative dates: one page per date and the index, in order of the next occurrence.
import { esc } from '../util.mjs';
import { longDate } from '../../src/lib/dates.js';
import { sortedDates } from './common.mjs';

export function datePages({ themes, dates, u, today }) {
  const sorted = sortedDates(dates, today);
  const themesOf = slug => Object.keys(themes).filter(s => themes[s].date === slug);
  const EXTRAS = {
    'festa-junina': [
      ['/bingo/palavras-festa-junina/', 'Bingo de palavras de festa junina'],
      ['/bingo/numeros/', 'Bingo de números para o arraial'],
    ],
    natal: [
      ['/bingo/palavras-natal/', 'Bingo de palavras de Natal'],
      ['/labirinto/facil/', 'Labirinto fácil'],
    ],
    pascoa: [
      ['/bingo/palavras-pascoa/', 'Bingo de palavras de Páscoa'],
      ['/labirinto/facil/', 'Labirinto fácil'],
    ],
    'volta-as-aulas': [
      ['/caligrafia/nome-da-crianca/', 'Caligrafia com o nome da criança'],
      ['/bingo/letras/', 'Bingo de letras'],
      ['/bingo/palavras-material-escolar/', 'Bingo do material escolar'],
    ],
    'dia-das-criancas': [
      ['/labirinto/', 'Labirintos'],
      ['/sudoku/infantil/', 'Sudoku infantil'],
      ['/bingo/', 'Bingos'],
      ['/jogar/', 'Jogos online'],
    ],
    'dia-do-professor': [
      ['/caca-palavras/', 'Caça-palavras com os nomes da turma'],
      ['/cruzadinha/', 'Cruzadinha com as suas dicas'],
    ],
    'meio-ambiente': [
      ['/caca-palavras/animais-do-brasil/', 'Caça-palavras: animais do Brasil'],
      ['/caca-palavras/plantas/', 'Caça-palavras: plantas'],
      ['/caca-palavras/agua/', 'Caça-palavras: água'],
    ],
    'dia-da-agua': [
      ['/caca-palavras/meio-ambiente/', 'Caça-palavras: meio ambiente'],
      ['/caca-palavras/reciclagem/', 'Caça-palavras: reciclagem'],
    ],
    folclore: [
      ['/caca-palavras/brinquedos-e-brincadeiras/', 'Caça-palavras: brinquedos e brincadeiras'],
      ['/caca-palavras/ritmos-brasileiros/', 'Caça-palavras: ritmos brasileiros'],
    ],
    primavera: [
      ['/caca-palavras/flores/', 'Caça-palavras: flores'],
      ['/caca-palavras/insetos/', 'Caça-palavras: insetos'],
      ['/caca-palavras/plantas/', 'Caça-palavras: plantas'],
    ],
    independencia: [
      ['/caca-palavras/estados-do-brasil/', 'Caça-palavras: estados do Brasil'],
      ['/cruzadinha/capitais-do-brasil/', 'Cruzadinha: capitais do Brasil'],
    ],
    'povos-indigenas': [
      ['/caca-palavras/animais-do-brasil/', 'Caça-palavras: animais do Brasil'],
      ['/caca-palavras/regioes-e-biomas/', 'Caça-palavras: regiões e biomas'],
    ],
    'consciencia-negra': [
      ['/caca-palavras/ritmos-brasileiros/', 'Caça-palavras: ritmos brasileiros'],
      ['/caca-palavras/comidas-brasileiras/', 'Caça-palavras: comidas brasileiras'],
    ],
    'dia-das-maes': [
      ['/caligrafia/frases/', 'Caligrafia de frases (escreva a sua mensagem)'],
      ['/caca-palavras/familia/', 'Caça-palavras: família'],
      ['/caca-palavras/flores/', 'Caça-palavras: flores'],
    ],
    'dia-dos-pais': [
      ['/caligrafia/frases/', 'Caligrafia de frases (escreva a sua mensagem)'],
      ['/caca-palavras/familia/', 'Caça-palavras: família'],
      ['/caca-palavras/profissoes/', 'Caça-palavras: profissões'],
    ],
    carnaval: [
      ['/caca-palavras/ritmos-brasileiros/', 'Caça-palavras: ritmos brasileiros'],
      ['/caca-palavras/instrumentos-musicais/', 'Caça-palavras: instrumentos musicais'],
      ['/caca-palavras/cores/', 'Caça-palavras: cores'],
    ],
    'ano-novo': [
      ['/caca-palavras/dias-e-meses/', 'Caça-palavras: dias e meses'],
      ['/sudoku/', 'Sudoku'],
      ['/labirinto/', 'Labirintos'],
    ],
    transito: [
      ['/cruzadinha/meios-de-transporte/', 'Cruzadinha: meios de transporte'],
      ['/caca-palavras/cidade/', 'Caça-palavras: cidade'],
    ],
  };
  const pages = sorted.map((d, i) => {
    const own = themesOf(d.slug);
    const main = own[0];
    const list = [];
    for (const s of own) {
      list.push(
        [`/caca-palavras/${s}/`, `Caça-palavras: ${themes[s].title}`],
        [`/caca-palavras/${s}/facil/`, `Caça-palavras fácil: ${themes[s].title}`],
        [`/caca-palavras/${s}/letras-grandes/`, `Letras grandes: ${themes[s].title}`]
      );
      if (themes[s].clues) list.push([`/cruzadinha/${s}/`, `Cruzadinha: ${themes[s].title}`]);
    }
    const extras = (EXTRAS[d.slug] || []).filter(([c]) => {
      const m = c.match(/^\/(?:caca-palavras|cruzadinha)\/([a-z0-9-]+)\/$/);
      const b = c.match(/^\/bingo\/palavras-([a-z0-9-]+)\/$/);
      return (!m || themes[m[1]] || ['facil', 'dificil'].includes(m[1])) && (!b || themes[b[1]]);
    });
    const nextDates = [1, 2, 3, 4].map(k => sorted[(i + k) % sorted.length]);
    return {
      path: `/datas-comemorativas/${d.slug}/`,
      color: 'search',
      og: 'caca-palavras',
      title: `Atividades de ${d.title} para imprimir`,
      description: `Atividades de ${d.title} para imprimir: caça-palavras${own.some(s => themes[s].clues) ? ', cruzadinha' : ''} e outros passatempos em A4, com gabarito. Grátis e sem cadastro.`,
      h1: `Atividades de ${d.title} para imprimir`,
      intro: d.text,
      highlight: `<p class="note screen"><b>Quando é:</b> ${esc(d.when)}. Próxima data de referência: <b>${esc(longDate(d.next))}</b>.</p>`,
      activity: main
        ? { type: 'caca-palavras', params: { nivel: 'medio', tam: 'm' }, themeSlug: main }
        : { type: 'caca-palavras', params: {} },
      sections: main
        ? [
            {
              h2: 'Como usar',
              html: `<p>${esc(themes[main].howToUse)}</p><p>A folha acima é o caça-palavras de nível médio. Abaixo estão as outras versões e atividades que combinam com a data.</p>`,
            },
          ]
        : [],
      groups: [
        { h2: `Atividades de ${d.title}`, links: list },
        ...(extras.length ? [{ h2: 'Também combinam', links: extras }] : []),
        {
          h2: 'Próximas datas',
          links: [
            ...nextDates.map(v => [`/datas-comemorativas/${v.slug}/`, `${v.title} · ${longDate(v.next, false)}`]),
            ['/datas-comemorativas/', 'Todas as datas'],
          ],
        },
      ],
      breadcrumbs: [['Datas comemorativas', '/datas-comemorativas/']],
    };
  });
  pages.push({
    path: '/datas-comemorativas/',
    type: 'text',
    og: 'capa',
    title: 'Atividades de datas comemorativas para imprimir',
    description:
      'Atividades para imprimir nas datas comemorativas do calendário escolar: Páscoa, Dia das Mães, festa junina, folclore, Dia das Crianças, Natal e outras. Com gabarito.',
    h1: 'Datas comemorativas',
    intro: 'Passatempos prontos para as datas do calendário escolar, em ordem: as próximas aparecem primeiro.',
    body: `<ul class="card-grid">${sorted.map(d => `<li><a class="card color-times" href="${u(`/datas-comemorativas/${d.slug}/`)}"><span class="tag">${esc(longDate(d.next))}</span><h3>${esc(d.title)}</h3><p>${esc(d.when.charAt(0).toUpperCase() + d.when.slice(1))}.</p></a></li>`).join('')}</ul><p class="note">As datas móveis (Carnaval, Páscoa, Dia das Mães e Dia dos Pais) são calculadas automaticamente a cada ano. A volta às aulas varia conforme a rede de ensino: a data mostrada é só uma referência.</p>`,
    groups: [
      {
        h2: 'Veja também',
        links: [
          ['/atividades/', 'Atividades por ano escolar'],
          ['/caca-palavras/', 'Todos os temas de caça-palavras'],
          ['/bingo/', 'Bingos para festas'],
        ],
      },
    ],
    breadcrumbs: [],
  });
  return pages;
}
