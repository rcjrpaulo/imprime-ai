// Datas comemorativas: uma página por data e o índice, na ordem da próxima ocorrência.
import { esc } from '../util.mjs';
import { porExtenso } from '../../src/lib/datas.js';
import { datasOrdenadas } from './comum.mjs';

export function paginasDatas({ temas, datas, u, hoje }) {
  const ordenadas = datasOrdenadas(datas, hoje);
  const temasDa = slug => Object.keys(temas).filter(s => temas[s].data === slug);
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
  const paginas = ordenadas.map((d, i) => {
    const meus = temasDa(d.slug);
    const principal = meus[0];
    const lista = [];
    for (const s of meus) {
      lista.push(
        [`/caca-palavras/${s}/`, `Caça-palavras: ${temas[s].titulo}`],
        [`/caca-palavras/${s}/facil/`, `Caça-palavras fácil: ${temas[s].titulo}`],
        [`/caca-palavras/${s}/letras-grandes/`, `Letras grandes: ${temas[s].titulo}`]
      );
      if (temas[s].dicas) lista.push([`/cruzadinha/${s}/`, `Cruzadinha: ${temas[s].titulo}`]);
    }
    const extras = (EXTRAS[d.slug] || []).filter(([c]) => {
      const m = c.match(/^\/(?:caca-palavras|cruzadinha)\/([a-z0-9-]+)\/$/);
      const b = c.match(/^\/bingo\/palavras-([a-z0-9-]+)\/$/);
      return (!m || temas[m[1]] || ['facil', 'dificil'].includes(m[1])) && (!b || temas[b[1]]);
    });
    const vizinhas = [1, 2, 3, 4].map(k => ordenadas[(i + k) % ordenadas.length]);
    return {
      caminho: `/datas-comemorativas/${d.slug}/`,
      cor: 'caca',
      og: 'caca-palavras',
      titulo: `Atividades de ${d.titulo} para imprimir`,
      descricao: `Atividades de ${d.titulo} para imprimir: caça-palavras${meus.some(s => temas[s].dicas) ? ', cruzadinha' : ''} e outros passatempos em A4, com gabarito. Grátis e sem cadastro.`,
      h1: `Atividades de ${d.titulo} para imprimir`,
      intro: d.texto,
      destaque: `<p class="nota tela"><b>Quando é:</b> ${esc(d.quando)}. Próxima data de referência: <b>${esc(porExtenso(d.proxima))}</b>.</p>`,
      atividade: principal
        ? { tipo: 'caca-palavras', params: { nivel: 'medio', tam: 'm' }, temaSlug: principal }
        : { tipo: 'caca-palavras', params: {} },
      secoes: principal
        ? [
            {
              h2: 'Como usar',
              html: `<p>${esc(temas[principal].comoUsar)}</p><p>A folha acima é o caça-palavras de nível médio. Abaixo estão as outras versões e atividades que combinam com a data.</p>`,
            },
          ]
        : [],
      grupos: [
        { h2: `Atividades de ${d.titulo}`, links: lista },
        ...(extras.length ? [{ h2: 'Também combinam', links: extras }] : []),
        {
          h2: 'Próximas datas',
          links: [
            ...vizinhas.map(v => [`/datas-comemorativas/${v.slug}/`, `${v.titulo} · ${porExtenso(v.proxima, false)}`]),
            ['/datas-comemorativas/', 'Todas as datas'],
          ],
        },
      ],
      migalhas: [['Datas comemorativas', '/datas-comemorativas/']],
    };
  });
  paginas.push({
    caminho: '/datas-comemorativas/',
    tipo: 'texto',
    og: 'capa',
    titulo: 'Atividades de datas comemorativas para imprimir',
    descricao:
      'Atividades para imprimir nas datas comemorativas do calendário escolar: Páscoa, Dia das Mães, festa junina, folclore, Dia das Crianças, Natal e outras. Com gabarito.',
    h1: 'Datas comemorativas',
    intro: 'Passatempos prontos para as datas do calendário escolar, em ordem: as próximas aparecem primeiro.',
    corpo: `<ul class="grade-cartoes">${ordenadas.map(d => `<li><a class="cartao cor-tab" href="${u(`/datas-comemorativas/${d.slug}/`)}"><span class="etiqueta">${esc(porExtenso(d.proxima))}</span><h3>${esc(d.titulo)}</h3><p>${esc(d.quando.charAt(0).toUpperCase() + d.quando.slice(1))}.</p></a></li>`).join('')}</ul><p class="nota">As datas móveis (Carnaval, Páscoa, Dia das Mães e Dia dos Pais) são calculadas automaticamente a cada ano. A volta às aulas varia conforme a rede de ensino: a data mostrada é só uma referência.</p>`,
    grupos: [
      {
        h2: 'Veja também',
        links: [
          ['/atividades/', 'Atividades por ano escolar'],
          ['/caca-palavras/', 'Todos os temas de caça-palavras'],
          ['/bingo/', 'Bingos para festas'],
        ],
      },
    ],
    migalhas: [],
  });
  return paginas;
}
