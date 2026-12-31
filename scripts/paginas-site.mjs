// Capa, jogos online, datas comemorativas, atividades por ano e páginas institucionais.
import { esc } from './util.mjs';
import { proximaOcorrencia, porExtenso } from '../src/lib/datas.js';
import * as cp from '../src/lib/caca-palavras.js';
import * as sd from '../src/lib/sudoku.js';
import * as lb from '../src/lib/labirinto.js';

// Ícones próprios (traço simples) dos nove geradores
const I = miolo =>
  `<svg class="mini" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${miolo}</svg>`;
export const ICONES = {
  'caca-palavras': I(
    '<rect x="5" y="5" width="38" height="38" rx="5"/><path d="M12 15h4M22 15h4M32 15h4M12 33h4M32 33h4M22 33h4"/><rect x="9" y="20" width="30" height="8" rx="4" fill="currentColor" fill-opacity=".22"/><path d="M13 24h3M22.5 24h3M32 24h3"/>'
  ),
  cruzadinha: I('<path d="M5 17h38v10H5zM19 5h10v38H19z"/><path d="M12 17v10M36 17v10M19 34h10M19 12h10"/>'),
  sudoku: I(
    '<rect x="5" y="5" width="38" height="38" rx="4"/><path d="M17.7 5v38M30.3 5v38M5 17.7h38M5 30.3h38"/><path d="M10 10l3 3M34 34h4"/><circle cx="24" cy="24" r="2.4" fill="currentColor"/>'
  ),
  labirinto: I('<path d="M12 5h31v38H5V12"/><path d="M5 5v0M14 14h20v20H14V22M22 22h4v4"/>'),
  continhas: I('<path d="M10 14h10M15 9v10M28 14h10M11 30l8 8M19 30l-8 8M28 31h10M28 37h10"/>'),
  tabuada: I(
    '<rect x="6" y="6" width="36" height="36" rx="5"/><path d="M17 18l8 8M25 18l-8 8M30 20h6M30 25h6M14 33h20"/>'
  ),
  caligrafia: I(
    '<path d="M4 34h40M4 14h40" stroke-width="1.6"/><path d="M4 24h40" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M9 33c5-2 8-9 8-14s-5-4-5 2c0 9 6 13 11 13s6-5 6-9-5-3-5 1 4 8 9 8 6-3 8-5"/>'
  ),
  bingo: I(
    '<rect x="6" y="8" width="36" height="32" rx="4"/><path d="M6 18h36M18 18v22M30 18v22M6 29h36"/><circle cx="24" cy="23.5" r="2.6" fill="currentColor"/><circle cx="36" cy="34.5" r="2.6" fill="currentColor"/><circle cx="12" cy="34.5" r="2.6" fill="currentColor"/>'
  ),
  alfabetizacao: I(
    '<path d="M6 36l7-22h2l7 22M9 28h10"/><rect x="27" y="14" width="15" height="22" rx="3"/><path d="M31 21h7M31 26h7M31 31h4"/>'
  ),
};

export const GERADORES = [
  [
    'caca-palavras',
    '/caca-palavras/',
    'Caça-palavras',
    'caca',
    'Com as suas palavras ou em dezenas de temas. Três níveis e letras grandes.',
  ],
  [
    'cruzadinha',
    '/cruzadinha/',
    'Cruzadinha',
    'cruz',
    'Escreva palavra e dica: o encaixe e a numeração são automáticos.',
  ],
  ['sudoku', '/sudoku/', 'Sudoku', 'sudoku', '4 × 4 e 6 × 6 para crianças, 9 × 9 em três níveis. Solução única.'],
  ['labirinto', '/labirinto/', 'Labirinto', 'lab', 'Do fácil ao muito difícil, com o caminho desenhado no gabarito.'],
  ['continhas', '/continhas/', 'Continhas', 'contas', 'As quatro operações, armadas ou em linha, do 1º ao 5º ano.'],
  ['tabuada', '/tabuada/', 'Tabuada', 'tab', 'Do 1 ao 10, tabela completa, embaralhada e treino online.'],
  [
    'caligrafia',
    '/caligrafia/',
    'Caligrafia',
    'cali',
    'Letras, sílabas, nomes e frases pontilhadas, em cursiva ou bastão.',
  ],
  ['bingo', '/bingo/', 'Bingo', 'bingo', 'Cartelas diferentes de números, letras, sílabas, tabuada e palavras.'],
  [
    'alfabetizacao',
    '/alfabetizacao/',
    'Alfabetização',
    'alfa',
    'Vogais, sílabas, letra inicial e ligue palavra e figura.',
  ],
];

export const JOGOS = [
  ['caca-palavras', 'Caça-palavras', 'caca', 'Arraste o dedo sobre cada palavra.'],
  ['sudoku', 'Sudoku', 'sudoku', 'Teclado numérico na tela e progresso salvo.'],
  ['cruzadinha', 'Cruzadinha', 'cruz', 'Toque na dica e digite a resposta.'],
  ['labirinto', 'Labirinto', 'lab', 'Leve a bolinha até a estrela.'],
  ['tabuada', 'Treino de tabuada', 'tab', '20 perguntas contra o relógio.'],
];

const cartoes = (u, lista = GERADORES) =>
  `<ul class="grade-cartoes">${lista.map(([id, caminho, nome, cor, texto]) => `<li><a class="cartao cor-${cor}" href="${u(caminho)}">${ICONES[id]}<h3>${esc(nome)}</h3><p>${esc(texto)}</p></a></li>`).join('')}</ul>`;
const links = (u, lista) =>
  `<ul class="lista-links">${lista.map(([c, r]) => `<li><a href="${u(c)}">${esc(r)}</a></li>`).join('')}</ul>`;
const blocoDia = u =>
  `<ul class="dia">${JOGOS.map(([id, nome]) => `<li><a href="${u(`/jogar/${id}/`)}"><b>${esc(nome)}</b><small data-seq-jogo="${id}">Desafio de hoje</small></a></li>`).join('')}</ul>`;

/** Datas ordenadas pela próxima ocorrência a partir do dia do build. */
export function datasOrdenadas(datas, hoje) {
  return Object.entries(datas)
    .map(([slug, d]) => ({ slug, ...d, proxima: proximaOcorrencia(d.regra, hoje) }))
    .sort((a, b) => a.proxima - b.proxima);
}

// ------------------------------------------------------------------ capa
export function paginaCapa({ temas, datas, u, hoje, contagem }) {
  const nTemas = Object.keys(temas).length;
  const proximas = datasOrdenadas(datas, hoje).slice(0, 6);
  const populares = [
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
  ].filter(s => temas[s]);
  const corpo = `
<section class="capa">
  <div>
    <h1>Atividades para <em>imprimir</em> e jogar, prontas na hora</h1>
    <p class="intro">Escolha o tema, o nível e o tamanho. O Imprime Aí monta uma folha A4 limpa, com gabarito, direto no seu navegador: caça-palavras, cruzadinha, sudoku, labirinto, continhas, tabuada, caligrafia, bingo e alfabetização.</p>
    <div class="capa-acoes"><a class="btn primario" href="${u('/caca-palavras/')}">Criar um caça-palavras</a><a class="btn" href="${u('/atividades/')}">Ver por ano escolar</a><a class="btn" href="${u('/jogar/')}">Jogar online</a></div>
    <ul class="capa-selos"><li>Grátis</li><li>Sem cadastro</li><li>Sem marca-d'água</li><li>Com gabarito</li></ul>
  </div>
  <div class="capa-pilha" aria-hidden="true">{{FOLHA_CAPA}}</div>
</section>
<section aria-labelledby="t-geradores"><h2 id="t-geradores">O que você quer imprimir?</h2>${cartoes(u)}</section>
</div>
<section class="faixa" aria-labelledby="t-dia"><div class="centro"><h2 id="t-dia">Desafio do dia</h2><p class="intro">Um jogo novo de cada tipo todos os dias, igual para todo mundo. Sua sequência de dias fica guardada só neste aparelho.</p>${blocoDia(u)}</div></section>
<div class="centro">
<section aria-labelledby="t-como"><h2 id="t-como">Como funciona</h2>
<div class="texto"><ol><li><b>Escolha a atividade</b> e ajuste as opções: tema, nível, tamanho, quantidade.</li><li><b>Confira a prévia</b>, que já é a folha de verdade. Não gostou? Toque em <b>Gerar outra</b>.</li><li><b>Imprima</b> ou salve em PDF pelo próprio navegador. O gabarito sai em página separada.</li></ol>
<p>Cada folha tem um <b>código</b> no rodapé. O link da folha guarda esse código e as opções, então dá para reabrir, reimprimir ou enviar exatamente a mesma atividade para outra pessoa.</p></div></section>
<section aria-labelledby="t-anos"><h2 id="t-anos">Por ano escolar</h2>${links(u, [
    ['/atividades/educacao-infantil/', 'Educação infantil'],
    ['/atividades/1-ano/', '1º ano'],
    ['/atividades/2-ano/', '2º ano'],
    ['/atividades/3-ano/', '3º ano'],
    ['/atividades/4-ano/', '4º ano'],
    ['/atividades/5-ano/', '5º ano'],
    ['/atividades/para-idosos/', 'Para idosos'],
  ])}</section>
<section aria-labelledby="t-datas"><h2 id="t-datas">Próximas datas comemorativas</h2>${links(u, [...proximas.map(d => [`/datas-comemorativas/${d.slug}/`, `${d.titulo} · ${porExtenso(d.proxima, false)}`]), ['/datas-comemorativas/', 'Todas as datas']])}</section>
<section aria-labelledby="t-temas"><h2 id="t-temas">Caça-palavras por tema</h2><p>São ${nTemas} temas com listas de palavras revisadas, cada um em três níveis e em versões de letras grandes.</p>${links(u, [...populares.map(s => [`/caca-palavras/${s}/`, temas[s].titulo]), ['/caca-palavras/', `Ver os ${nTemas} temas`]])}</section>
<section class="faq texto" aria-labelledby="t-faq"><h2 id="t-faq">Perguntas frequentes</h2>{{FAQ}}</section>
{{APOIO}}`;
  return {
    caminho: '/',
    tipo: 'capa',
    og: 'capa',
    titulo: 'Imprime Aí: atividades escolares e passatempos para imprimir',
    tituloCompleto: true,
    descricao: `Gere caça-palavras, cruzadinhas, sudoku, labirintos, continhas, tabuada, caligrafia e bingo para imprimir em A4, com gabarito. Grátis, sem cadastro, ou jogue online.`,
    corpo,
    folhaCapa: { tipo: 'caca-palavras', params: { nivel: 'facil', tam: 'p' }, temaSlug: 'animais' },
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
    contagem,
  };
}

// ------------------------------------------------------------------ jogar online
export function paginasJogar({ temas, u }) {
  const slugs = Object.keys(temas);
  const op = (lista, sel) =>
    lista.map(([v, r]) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(r)}</option>`).join('');
  const selTema = (lista, sel) =>
    `<label>Tema<select name="tema">${op(
      lista.map(s => [s, temas[s].titulo]).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR')),
      sel
    )}</select></label>`;
  const FORM = {
    'caca-palavras': `${selTema(slugs, 'animais')}<label>Nível<select name="nivel">${op(
      Object.entries(cp.NIVEIS).map(([k, v]) => [k, v.rotulo]),
      'medio'
    )}</select></label><label>Tamanho<select name="tam">${op(
      Object.entries(cp.TAMANHOS)
        .filter(([k]) => k !== 'gg')
        .map(([k, v]) => [k, v.rotulo]),
      'm'
    )}</select></label><input type="hidden" name="lista" value="">`,
    sudoku: `<label>Formato<select name="tam">${op(
      Object.entries(sd.FORMATOS).map(([k, v]) => [k, v.rotulo]),
      '9'
    )}</select></label><label>Nível<select name="nivel">${op(Object.entries(sd.ROTULOS_NIVEL), 'facil')}</select></label>`,
    cruzadinha: `${selTema(
      slugs.filter(s => temas[s].dicas),
      'animais'
    )}<label>Palavras<select name="q">${op(
      [
        ['6', 'Até 6'],
        ['8', 'Até 8'],
        ['10', 'Até 10'],
        ['12', 'Até 12'],
      ],
      '10'
    )}</select></label><input type="hidden" name="lista" value="">`,
    labirinto: `<label>Nível<select name="nivel">${op(
      Object.entries(lb.NIVEIS).map(([k, v]) => [k, v.rotulo]),
      'medio'
    )}</select></label>`,
    tabuada: '',
  };
  const T = {
    'caca-palavras': {
      titulo: 'Caça-palavras online grátis: jogue no celular ou no computador',
      h1: 'Caça-palavras online',
      descricao: `Jogue caça-palavras online grátis, sem instalar nada: desafio do dia e jogo livre com ${slugs.length} temas e três níveis. Funciona bem no celular.`,
      intro:
        'Arraste o dedo (ou o mouse) da primeira à última letra de cada palavra. Se preferir, toque na primeira letra e depois na última.',
      como: '<p>No <b>desafio do dia</b> o tema muda todos os dias e é o mesmo para todo mundo: dá para comparar o tempo com a família ou com a turma. No <b>jogo livre</b> você escolhe tema, nível e tamanho.</p><p>As palavras aparecem no diagrama sem acento, sem espaço e sem hífen. Pelo teclado, ande com as setas e use Enter na primeira e na última letra.</p>',
      imprimir: '/caca-palavras/',
    },
    sudoku: {
      titulo: 'Sudoku online grátis: fácil, médio, difícil e infantil',
      h1: 'Sudoku online',
      descricao:
        'Jogue sudoku online grátis: desafio do dia e jogo livre em 4 × 4, 6 × 6 e 9 × 9, com três níveis, destaque de números repetidos e progresso salvo no aparelho.',
      intro:
        'Toque em uma casa e depois em um número. Números repetidos na linha, na coluna ou no bloco ficam em vermelho.',
      como: '<p>Todos os jogos têm <b>solução única</b>, conferida por um verificador. O <b>desafio do dia</b> é fácil na segunda e na terça, médio de quarta a sexta e difícil no fim de semana.</p><p>O progresso de cada jogo fica salvo só neste aparelho: pode fechar a página e continuar depois. No computador, use as setas e os números do teclado.</p>',
      imprimir: '/sudoku/',
    },
    cruzadinha: {
      titulo: 'Cruzadinha online grátis: palavras cruzadas por tema',
      h1: 'Cruzadinha online',
      descricao:
        'Resolva cruzadinhas online grátis: desafio do dia e jogo livre por tema, com dicas claras, conferência das respostas e ajuda de uma letra. Funciona no celular.',
      intro:
        'Toque em uma casa ou em uma dica e digite. O cursor anda sozinho; tocar de novo na mesma casa troca entre horizontal e vertical.',
      como: '<p>As respostas são escritas sem acento, e o Ç tem casa própria. O botão <b>Conferir</b> pinta de verde as letras certas e de vermelho as erradas; <b>Revelar uma letra</b> ajuda quando a palavra empacar.</p>',
      imprimir: '/cruzadinha/',
    },
    labirinto: {
      titulo: 'Labirinto online grátis: jogue no celular',
      h1: 'Labirinto online',
      descricao:
        'Jogue labirinto online grátis: desafio do dia e quatro níveis, do fácil ao muito difícil. Arraste o dedo, use as setas do teclado ou os botões na tela.',
      intro:
        'Leve a bolinha até a estrela: arraste o dedo pelo caminho, use as setas do teclado ou os botões abaixo do labirinto.',
      como: '<p>Os botões de direção andam até a próxima bifurcação, o que facilita no celular. Voltar pelo mesmo caminho apaga o rastro. No fim, o jogo mostra quantos passos você deu e qual era o caminho mais curto.</p>',
      imprimir: '/labirinto/',
    },
    tabuada: {
      titulo: 'Treino de tabuada online cronometrado (grátis)',
      h1: 'Treino de tabuada online',
      descricao:
        'Treine a tabuada online com cronômetro: 20 perguntas, teclado numérico na tela e correção na hora. Escolha as tabuadas e tente bater o seu recorde.',
      intro: 'Vinte multiplicações, uma de cada vez. Digite a resposta: o jogo confere sozinho e marca o seu tempo.',
      como: '<p>No <b>desafio do dia</b> entram as tabuadas do 2 ao 9. No <b>jogo livre</b> você marca quais tabuadas quer treinar. Quem acerta as 20 registra o tempo: o recorde fica salvo só neste aparelho, e a ideia é ganhar de si mesmo.</p><p>As contas erradas aparecem no fim, para revisar antes da próxima rodada.</p>',
      imprimir: '/tabuada/',
    },
  };
  const paginas = JOGOS.map(([id, nome, cor]) => {
    const t = T[id];
    return {
      caminho: `/jogar/${id}/`,
      tipo: 'jogo',
      jogo: id,
      cor,
      og: id === 'tabuada' ? 'tabuada' : id,
      nomeJogo: nome,
      titulo: t.titulo,
      descricao: t.descricao,
      h1: t.h1,
      intro: t.intro,
      form: FORM[id],
      imprimir: t.imprimir,
      secoes: [{ h2: 'Como jogar', html: t.como }],
      grupos: [
        { h2: 'Outros jogos', links: JOGOS.filter(([j]) => j !== id).map(([j, n]) => [`/jogar/${j}/`, n]) },
        {
          h2: 'Para imprimir',
          links: [[t.imprimir, `${nome === 'Treino de tabuada' ? 'Tabuada' : nome} para imprimir`]],
        },
      ],
      migalhas: [['Jogar online', '/jogar/']],
    };
  });
  paginas.push({
    caminho: '/jogar/',
    tipo: 'texto',
    og: 'capa',
    titulo: 'Jogar online: caça-palavras, sudoku, cruzadinha, labirinto e tabuada',
    descricao:
      'Passatempos online grátis que funcionam bem no celular: caça-palavras, sudoku, cruzadinha, labirinto e treino de tabuada, com desafio do dia para cada um.',
    h1: 'Jogar online',
    intro:
      'Os mesmos geradores das folhas, agora na tela. Cada jogo tem um desafio do dia, igual para todo mundo, e um modo livre com as suas opções.',
    corpo: `<h2>Desafio do dia</h2>${blocoDia(u)}<div class="texto"><h2>Como funciona a sequência</h2><p>Ao terminar o desafio do dia de um jogo, você soma um dia na sequência daquele jogo. Se pular um dia, a contagem recomeça. A sequência fica guardada apenas neste aparelho, no armazenamento do navegador: não existe conta, ranking nem cadastro. Para zerar tudo, use o botão "Apagar meus dados deste aparelho" na <a href="${u('/privacidade/')}#preferencias">página de privacidade</a>.</p><p>Todo jogo livre pode ser compartilhado: o link guarda o código do jogo, e quem abrir recebe exatamente o mesmo diagrama.</p></div>`,
    grupos: [{ h2: 'Prefere no papel?', links: GERADORES.slice(0, 6).map(([, c, n]) => [c, `${n} para imprimir`]) }],
    migalhas: [],
  });
  return paginas;
}

// ------------------------------------------------------------------ datas comemorativas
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

// ------------------------------------------------------------------ atividades por ano
export function paginasAnos({ u }) {
  const AVISO =
    '<p class="nota">A seleção por ano é uma sugestão do site, baseada no que costuma ser trabalhado em cada etapa. Não é um documento oficial e não traz códigos de habilidades: adapte ao planejamento da escola e ao ritmo de cada criança.</p>';
  const ANOS = [
    [
      'educacao-infantil',
      'educação infantil',
      'a educação infantil',
      'Para os pequenos, de 4 e 5 anos: traçado, letras do nome, números até 10 e passatempos bem simples.',
      { tipo: 'caligrafia', params: { estilo: 'bastao', tam: 'g', modo: 'misto', texto: 'A E I O U\nA\nE\nI' } },
      [
        [
          'Coordenação e traçado',
          [
            ['/caligrafia/letra-bastao/', 'Alfabeto em letra bastão'],
            ['/caligrafia/vogais/', 'Vogais'],
            ['/caligrafia/numeros/', 'Números de 0 a 9'],
            ['/caligrafia/nome-da-crianca/', 'Nome da criança'],
            ['/labirinto/facil/', 'Labirinto fácil'],
          ],
        ],
        [
          'Letras e sons',
          [
            ['/alfabetizacao/letra-inicial/', 'Letra inicial das figuras'],
            ['/alfabetizacao/ligue-palavra-e-figura/', 'Ligue palavra e figura'],
            ['/bingo/letras/', 'Bingo de letras'],
          ],
        ],
        [
          'Números e lógica',
          [
            ['/bingo/numeros-ate-30/', 'Bingo de números até 30'],
            ['/sudoku/4x4/', 'Sudoku 4 × 4'],
            ['/caca-palavras/letras-grandes/', 'Caça-palavras de letras grandes'],
          ],
        ],
      ],
    ],
    [
      '1-ano',
      '1º ano',
      'o 1º ano',
      'Alfabetização em andamento: vogais, sílabas simples, primeiras somas e subtrações e passatempos com letras grandes.',
      { tipo: 'alfabetizacao', params: { tipo: 'vogais' } },
      [
        [
          'Língua portuguesa',
          [
            ['/alfabetizacao/complete-com-as-vogais/', 'Complete com as vogais'],
            ['/alfabetizacao/silaba-que-falta/', 'Sílaba que falta'],
            ['/alfabetizacao/letra-inicial/', 'Letra inicial'],
            ['/caligrafia/vogais/', 'Caligrafia das vogais'],
            ['/caligrafia/', 'Caligrafia letra por letra'],
            ['/caca-palavras/facil/', 'Caça-palavras fácil'],
            ['/bingo/silabas/', 'Bingo de sílabas'],
          ],
        ],
        [
          'Matemática',
          [
            ['/continhas/1-ano/', 'Continhas do 1º ano'],
            ['/continhas/adicao-ate-10/', 'Adição até 10'],
            ['/continhas/subtracao-ate-10/', 'Subtração até 10'],
            ['/bingo/numeros-ate-50/', 'Bingo de números até 50'],
          ],
        ],
        [
          'Passatempos',
          [
            ['/labirinto/facil/', 'Labirinto fácil'],
            ['/sudoku/4x4/', 'Sudoku 4 × 4'],
          ],
        ],
      ],
    ],
    [
      '2-ano',
      '2º ano',
      'o 2º ano',
      'Leitura ganhando fluência, contas armadas com dezenas e as primeiras tabuadas.',
      { tipo: 'continhas', params: { op: 'ano2', f: 'armada' } },
      [
        [
          'Língua portuguesa',
          [
            ['/alfabetizacao/silabas-embaralhadas/', 'Sílabas embaralhadas'],
            ['/alfabetizacao/separe-as-silabas/', 'Separe as sílabas'],
            ['/alfabetizacao/escreva-o-nome-da-figura/', 'Escreva o nome da figura'],
            ['/caligrafia/alfabeto-cursivo/', 'Alfabeto cursivo'],
            ['/caligrafia/frases/', 'Frases curtas'],
            ['/caca-palavras/animais/facil/', 'Caça-palavras fácil: animais'],
            ['/cruzadinha/animais/', 'Cruzadinha: animais'],
          ],
        ],
        [
          'Matemática',
          [
            ['/continhas/2-ano/', 'Continhas do 2º ano'],
            ['/continhas/adicao-sem-reagrupamento/', 'Adição sem reagrupamento'],
            ['/continhas/adicao-com-reagrupamento/', 'Adição com reagrupamento'],
            ['/continhas/subtracao-sem-reagrupamento/', 'Subtração sem reagrupamento'],
            ['/tabuada/do-2/', 'Tabuada do 2'],
            ['/tabuada/do-5/', 'Tabuada do 5'],
            ['/tabuada/do-10/', 'Tabuada do 10'],
          ],
        ],
        [
          'Passatempos',
          [
            ['/labirinto/medio/', 'Labirinto médio'],
            ['/sudoku/4x4/', 'Sudoku 4 × 4'],
            ['/sudoku/6x6/', 'Sudoku 6 × 6'],
          ],
        ],
      ],
    ],
    [
      '3-ano',
      '3º ano',
      'o 3º ano',
      'Tabuadas até o 10, divisão exata, números até 999 e passatempos de nível médio.',
      { tipo: 'tabuada', params: { modo: 'embaralhada', de: '2', ate: '5' } },
      [
        [
          'Matemática',
          [
            ['/continhas/3-ano/', 'Continhas do 3º ano'],
            ['/tabuada/', 'Tabuada de cada número'],
            ['/tabuada/embaralhada/', 'Tabuada embaralhada'],
            ['/tabuada/para-preencher/', 'Tabela de multiplicação para preencher'],
            ['/continhas/subtracao-com-reagrupamento/', 'Subtração com reagrupamento'],
            ['/continhas/divisao/', 'Divisão'],
            ['/bingo/tabuada/', 'Bingo da tabuada'],
            ['/jogar/tabuada/', 'Treino de tabuada online'],
          ],
        ],
        [
          'Língua portuguesa e ciências',
          [
            ['/caca-palavras/corpo-humano/', 'Caça-palavras: corpo humano'],
            ['/cruzadinha/corpo-humano/', 'Cruzadinha: corpo humano'],
            ['/caca-palavras/lingua-portuguesa/', 'Caça-palavras: língua portuguesa'],
            ['/cruzadinha/animais-do-brasil/', 'Cruzadinha: animais do Brasil'],
          ],
        ],
        [
          'Passatempos',
          [
            ['/sudoku/6x6/', 'Sudoku 6 × 6'],
            ['/labirinto/medio/', 'Labirinto médio'],
          ],
        ],
      ],
    ],
    [
      '4-ano',
      '4º ano',
      'o 4º ano',
      'Multiplicação e divisão armadas, números grandes, geografia do Brasil e passatempos mais desafiadores.',
      { tipo: 'continhas', params: { op: 'ano4', f: 'armada' } },
      [
        [
          'Matemática',
          [
            ['/continhas/4-ano/', 'Continhas do 4º ano'],
            ['/continhas/multiplicacao/', 'Multiplicação'],
            ['/continhas/divisao-com-resto/', 'Divisão com resto'],
            ['/tabuada/embaralhada/', 'Tabuada embaralhada'],
            ['/continhas/contas-com-lacuna/', 'Contas com lacuna'],
          ],
        ],
        [
          'Geografia, história e ciências',
          [
            ['/caca-palavras/estados-do-brasil/', 'Caça-palavras: estados do Brasil'],
            ['/cruzadinha/capitais-do-brasil/', 'Cruzadinha: capitais do Brasil'],
            ['/caca-palavras/regioes-e-biomas/', 'Caça-palavras: regiões e biomas'],
            ['/cruzadinha/sistema-solar/', 'Cruzadinha: sistema solar'],
            ['/cruzadinha/meio-ambiente/', 'Cruzadinha: meio ambiente'],
          ],
        ],
        [
          'Passatempos',
          [
            ['/sudoku/facil/', 'Sudoku fácil 9 × 9'],
            ['/labirinto/dificil/', 'Labirinto difícil'],
            ['/caca-palavras/dificil/', 'Caça-palavras difícil'],
          ],
        ],
      ],
    ],
    [
      '5-ano',
      '5º ano',
      'o 5º ano',
      'Operações com números grandes, divisão por dois algarismos, vocabulário de ciências e inglês e passatempos difíceis.',
      { tipo: 'continhas', params: { op: 'ano5', f: 'armada' } },
      [
        [
          'Matemática',
          [
            ['/continhas/5-ano/', 'Continhas do 5º ano'],
            ['/continhas/multiplicacao-por-2-algarismos/', 'Multiplicação por 2 algarismos'],
            ['/continhas/divisao-por-2-algarismos/', 'Divisão por 2 algarismos'],
            ['/jogar/tabuada/', 'Treino de tabuada online'],
          ],
        ],
        [
          'Outras áreas',
          [
            ['/cruzadinha/paises/', 'Cruzadinha: países'],
            ['/caca-palavras/continentes-e-oceanos/', 'Caça-palavras: continentes e oceanos'],
            ['/cruzadinha/ingles-animais/', 'Cruzadinha: inglês (animais)'],
            ['/cruzadinha/matematica/', 'Cruzadinha: matemática'],
            ['/caca-palavras/tecnologia/', 'Caça-palavras: tecnologia'],
          ],
        ],
        [
          'Passatempos',
          [
            ['/sudoku/medio/', 'Sudoku médio'],
            ['/labirinto/dificil/', 'Labirinto difícil'],
            ['/caca-palavras/dificil/', 'Caça-palavras difícil'],
          ],
        ],
      ],
    ],
  ];
  const linksAnos = [
    ...ANOS.map(([slug, nome]) => [`/atividades/${slug}/`, nome.charAt(0).toUpperCase() + nome.slice(1)]),
    ['/atividades/para-idosos/', 'Para idosos'],
  ];
  const paginas = ANOS.map(([slug, nome, comArtigo, intro, atividade, blocos]) => ({
    caminho: `/atividades/${slug}/`,
    cor: 'alfa',
    og: 'capa',
    titulo: `Atividades para ${comArtigo} para imprimir, com gabarito`,
    descricao:
      `Atividades para ${comArtigo} para imprimir em A4: ${blocos.map(([b]) => b.toLowerCase()).join(', ')}. Folhas geradas na hora, com gabarito, grátis e sem cadastro.`.slice(
        0,
        170
      ),
    h1: `Atividades para ${comArtigo}`,
    intro,
    atividade,
    secoes: [
      {
        h2: 'Sobre esta seleção',
        html: `<p>Reunimos aqui o que mais serve para ${comArtigo}. A folha acima é só um exemplo: cada link abaixo abre um gerador com as opções já ajustadas, e você ainda pode mudar a dificuldade.</p>${AVISO}`,
      },
    ],
    grupos: [
      ...blocos.map(([h2, l]) => ({ h2, links: l })),
      { h2: 'Outros anos', links: linksAnos.filter(([c]) => c !== `/atividades/${slug}/`) },
    ],
    migalhas: [['Atividades por ano', '/atividades/']],
  }));
  paginas.push({
    caminho: '/atividades/para-idosos/',
    cor: 'caca',
    og: 'caca-palavras',
    titulo: 'Atividades para idosos para imprimir: passatempos com letras grandes',
    descricao:
      'Passatempos para idosos para imprimir: caça-palavras com letras grandes, sudoku com números grandes, cruzadinhas e bingo. Folhas A4 limpas, com gabarito, grátis.',
    h1: 'Atividades para idosos',
    intro:
      'Passatempos com letras e números grandes, bom contraste e nível ajustável, para imprimir em casa, no centro de convivência ou na instituição.',
    atividade: { tipo: 'caca-palavras', params: { nivel: 'facil', tam: 'm', letras: 'grandes' }, temaSlug: 'flores' },
    secoes: [
      {
        h2: 'Para familiares e cuidadores',
        html: '<p>Escolha temas que tenham a ver com a história da pessoa: flores, receitas, músicas, cidades, objetos de antigamente. O passatempo rende mais quando vira conversa.</p><p>Comece pelo nível fácil e só aumente se a pessoa pedir. Boa luz, lápis macio e nenhuma pressa ajudam mais do que qualquer técnica.</p><p class="nota">Este material é recreativo. Ele não é tratamento nem avaliação, e não substitui a orientação de profissionais de saúde.</p>',
      },
    ],
    grupos: [
      {
        h2: 'Caça-palavras',
        links: [
          ['/caca-palavras/para-idosos/', 'Todos os temas para idosos'],
          ['/caca-palavras/letras-grandes/', 'Letras grandes'],
          ['/caca-palavras/antigamente/idosos/', 'Tema: antigamente'],
          ['/caca-palavras/ervas-e-temperos/idosos/', 'Tema: ervas e temperos'],
          ['/caca-palavras/ritmos-brasileiros/idosos/', 'Tema: ritmos brasileiros'],
          ['/caca-palavras/biblico/idosos/', 'Tema: bíblico'],
        ],
      },
      {
        h2: 'Outros passatempos',
        links: [
          ['/sudoku/para-idosos/', 'Sudoku com números grandes'],
          ['/cruzadinha/comidas-brasileiras/', 'Cruzadinha: comidas brasileiras'],
          ['/cruzadinha/capitais-do-brasil/', 'Cruzadinha: capitais do Brasil'],
          ['/bingo/numeros/', 'Bingo de números'],
          ['/labirinto/facil/', 'Labirinto fácil'],
        ],
      },
      {
        h2: 'Na tela',
        links: [
          ['/jogar/caca-palavras/', 'Caça-palavras online'],
          ['/jogar/sudoku/', 'Sudoku online'],
        ],
      },
    ],
    migalhas: [['Atividades por ano', '/atividades/']],
  });
  paginas.push({
    caminho: '/atividades/',
    tipo: 'texto',
    og: 'capa',
    titulo: 'Atividades para imprimir por ano escolar (educação infantil ao 5º ano)',
    descricao:
      'Atividades para imprimir organizadas por ano escolar: educação infantil, 1º, 2º, 3º, 4º e 5º ano, além de passatempos para idosos. Com gabarito, grátis e sem cadastro.',
    h1: 'Atividades por ano escolar',
    intro:
      'Um atalho para o que costuma servir em cada etapa. Todas as folhas são geradas na hora, com gabarito, e podem ser ajustadas.',
    corpo: `<ul class="grade-cartoes">${[...ANOS.map(([slug, nome, , intro]) => [slug, nome, intro]), ['para-idosos', 'para idosos', 'Passatempos com letras e números grandes, bom contraste e nível ajustável.']].map(([slug, nome, intro]) => `<li><a class="cartao cor-alfa" href="${u(`/atividades/${slug}/`)}"><h3>${esc(nome.charAt(0).toUpperCase() + nome.slice(1))}</h3><p>${esc(intro)}</p></a></li>`).join('')}</ul>${AVISO}<h2>Todos os geradores</h2>${cartoes(u)}`,
    grupos: [
      {
        h2: 'Veja também',
        links: [
          ['/datas-comemorativas/', 'Datas comemorativas'],
          ['/jogar/', 'Jogar online'],
        ],
      },
    ],
    migalhas: [],
  });
  return paginas;
}

// ------------------------------------------------------------------ institucionais
export function paginasInstitucionais({ config, u, enderecoExibido, hoje, nTemas }) {
  const email = config.emailContato;
  const temAds = !!config.adsenseClient,
    temGa = !!config.ga4Id;
  const ext = (href, texto) => `<a href="${esc(href)}" rel="noopener noreferrer" target="_blank">${esc(texto)}</a>`;
  const contato = email
    ? `pelo e-mail <a href="mailto:${esc(email)}">${esc(email)}</a>`
    : 'pelo canal indicado na <a href="' +
      u('/contato/') +
      '">página de contato</a> (o endereço de e-mail ainda não foi publicado; ele será informado aqui antes de qualquer anúncio ou estatística ser ativado)';
  const dataPolitica = porExtenso(hoje);
  const estado = ligado => (ligado ? '<b>ligado</b>, e só funciona depois que você aceitar' : '<b>desligado</b>');

  const privacidade = `
<p class="intro">Resumo: o Imprime Aí não tem cadastro, não tem banco de dados e não recebe nada do que você digita. As folhas e os jogos são montados no seu próprio aparelho.</p>
<p><small>Última atualização: ${esc(dataPolitica)}.</small></p>

<h2>1. Quem responde por este site</h2>
<p>O controlador dos dados, nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018, a LGPD), é a Equipe Imprime Aí, responsável pelo site publicado em ${esc(enderecoExibido)}. Para qualquer assunto de privacidade, fale conosco ${contato}.</p>

<h2>2. O que fica no seu aparelho (e não sai dele)</h2>
<p>Estas informações ficam guardadas apenas no armazenamento do seu navegador (o chamado <i>localStorage</i>). Elas <b>não são enviadas</b> para nós nem para terceiros, e por isso não temos como vê-las, copiá-las ou recuperá-las:</p>
<ul>
<li><b>Preferência de impressão</b> (imprimir ou não o gabarito): para lembrar a sua escolha.</li>
<li><b>Sequência de dias do desafio do dia</b> e <b>recorde do treino de tabuada</b>: para mostrar o seu progresso.</li>
<li><b>Progresso dos jogos de sudoku</b>: para você poder continuar depois.</li>
<li><b>Sua escolha sobre anúncios e estatísticas</b>, quando esses recursos estiverem ligados: para não perguntar de novo a cada página.</li>
</ul>
<p><b>O que você digita</b> (palavras de um caça-palavras, dicas de uma cruzadinha, título da folha, o nome de uma criança na folha de caligrafia) é usado só para desenhar a folha na sua tela. Esse texto fica no endereço da página, depois do sinal <code>#</code>, uma parte do endereço que os navegadores não enviam ao servidor. Atenção: se você copiar o link da folha e mandar para alguém, o texto vai junto dentro do link.</p>
<p>Como nada disso chega até nós, não realizamos tratamento desses dados. Você pode apagá-los a qualquer momento com o botão da seção 9.</p>

<h2>3. O que a hospedagem registra</h2>
<p>O site é hospedado no GitHub Pages, serviço da GitHub, Inc. Como qualquer servidor da internet, ele recebe o endereço IP de quem acessa e pode guardar registros técnicos de acesso (IP, data e hora, página pedida e identificação do navegador) por motivos de segurança. Nós não temos acesso a esses registros. A base legal é o legítimo interesse em manter o site funcionando e seguro (LGPD, art. 7º, IX). Veja a ${ext('https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement', 'declaração de privacidade do GitHub')}.</p>

<h2>4. Estatísticas e anúncios</h2>
<p>Situação atual deste site: estatísticas de acesso (Google Analytics) ${estado(temGa)}; anúncios (Google AdSense) ${estado(temAds)}.</p>
<p>Quando algum desses recursos estiver ligado, vale o seguinte:</p>
<ul>
<li><b>Nada carrega antes da sua escolha.</b> Um aviso pergunta, com opções separadas para estatísticas e para anúncios, sem nada marcado de antemão. Recusar é tão fácil quanto aceitar, e o site funciona igual se você recusar.</li>
<li><b>Estatísticas (Google Analytics 4):</b> se você aceitar, o Google recebe dados de navegação (páginas vistas, tipo de aparelho, cidade aproximada, identificadores em cookies) para sabermos quais atividades são mais usadas. Base legal: o seu consentimento (LGPD, art. 7º, I). Os dados ficam no Google pelo prazo de retenção configurado na ferramenta, de no máximo 14 meses.</li>
<li><b>Anúncios (Google AdSense):</b> se você aceitar, o Google exibe anúncios e pode usar cookies para limitar repetições e medir resultados. Como o site é usado por crianças e para crianças, pedimos <b>apenas anúncios não personalizados</b>: eles não se baseiam no seu histórico de navegação. Base legal: o seu consentimento (LGPD, art. 7º, I).</li>
<li>Para mudar de ideia ou revogar, use o link <b>Preferências de privacidade</b>, no rodapé de todas as páginas.</li>
</ul>

<h2>5. Com quem os dados são compartilhados</h2>
<p>Por padrão, com ninguém: o site não envia dados seus a terceiros. As únicas exceções são as descritas acima: a hospedagem (GitHub), que recebe o seu IP para entregar as páginas, e o Google, apenas quando estatísticas ou anúncios estiverem ligados <b>e</b> você tiver aceitado. Essas empresas têm servidores fora do Brasil, o que caracteriza transferência internacional de dados (LGPD, art. 33). Não vendemos dados.</p>

<h2>6. Por quanto tempo</h2>
<p>O que fica no seu aparelho permanece até você apagar (seção 9) ou limpar os dados do navegador. Os registros de acesso da hospedagem e os dados do Google seguem os prazos dessas empresas.</p>

<h2>7. Crianças e adolescentes</h2>
<p>O site é feito para ser usado por adultos (professores, familiares, cuidadores) e também por crianças, com acompanhamento. Por isso, seguindo o art. 14 da LGPD:</p>
<ul>
<li>não pedimos cadastro, nome, idade, foto ou qualquer dado de crianças;</li>
<li>o nome digitado na folha de caligrafia nunca sai do aparelho;</li>
<li>não há perfis, ranking público, bate-papo ou envio de conteúdo;</li>
<li>se anúncios forem ligados, serão apenas não personalizados.</li>
</ul>

<h2>8. Seus direitos</h2>
<p>A LGPD (art. 18) garante a você, entre outros, o direito de: confirmar se há tratamento de dados; acessar os dados; corrigir dados incompletos ou desatualizados; pedir anonimização, bloqueio ou eliminação de dados desnecessários; pedir a portabilidade; pedir a eliminação dos dados tratados com consentimento; saber com quem os dados foram compartilhados; ser informado sobre a possibilidade de não consentir e as consequências; e revogar o consentimento.</p>
<p>Na prática, como os dados ficam no seu aparelho, você mesmo exerce a maior parte desses direitos: vê os dados nas ferramentas do navegador, apaga pelo botão abaixo e revoga o consentimento em "Preferências de privacidade". Para qualquer outro pedido, fale conosco ${contato}. Respondemos sem custo.</p>
<p>Você também tem o direito de apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD): ${ext('https://www.gov.br/anpd/pt-br', 'www.gov.br/anpd')}.</p>

<h2 id="preferencias">9. Preferências de privacidade e como apagar os seus dados</h2>
<p>O botão abaixo apaga tudo o que este site guardou neste aparelho: sequências, recordes, progresso de jogos, preferências e a escolha sobre anúncios e estatísticas.</p>
<div class="privacidade-acoes"><button type="button" class="btn" data-apagar-dados aria-controls="apagar-resultado">Apagar meus dados deste aparelho</button>${temAds || temGa ? '<button type="button" class="btn" data-preferencias>Mudar a escolha sobre anúncios e estatísticas</button>' : ''}<output id="apagar-resultado" role="status"></output></div>
<noscript><p class="nota">Com o JavaScript desligado, o site não guarda nada no seu aparelho.</p></noscript>
${temAds || temGa ? '' : '<p>No momento não há nada para aceitar ou recusar, porque estatísticas e anúncios estão desligados.</p>'}

<h2>10. Segurança</h2>
<p>O site não tem área de login, formulário de envio nem banco de dados: não há onde guardar dados seus do nosso lado, o que reduz muito o que pode dar errado. As páginas são servidas por conexão segura (HTTPS), não carregam códigos de outros sites na configuração padrão e usam uma política de segurança de conteúdo restritiva.</p>

<h2>11. Mudanças nesta política</h2>
<p>Se esta política mudar (por exemplo, se anúncios forem ligados), a data no alto da página será atualizada e a situação descrita na seção 4 mudará junto.</p>`;

  const termos = `
<p><small>Última atualização: ${esc(dataPolitica)}.</small></p>
<h2>1. O que é o Imprime Aí</h2>
<p>Um site gratuito que gera atividades escolares e passatempos para imprimir ou jogar online. Não há cadastro nem cobrança.</p>
<h2>2. O que você pode fazer</h2>
<ul><li>Imprimir, salvar em PDF e tirar cópias das folhas, quantas quiser.</li><li>Usar as folhas em casa, na escola, em reforço escolar, em instituições e em atendimentos, inclusive em trabalho remunerado de aula ou cuidado.</li><li>Compartilhar o link de qualquer folha ou jogo.</li></ul>
<h2>3. O que não é permitido</h2>
<ul><li>Vender as folhas, em papel ou em arquivo, como se fossem um produto seu, ou incluí-las em apostilas e pacotes pagos.</li><li>Copiar em massa as páginas, listas de palavras, dicas e textos do site para republicar em outro site ou aplicativo.</li><li>Remover a linha de rodapé das folhas ao redistribuir os arquivos.</li><li>Usar meios automatizados que sobrecarreguem o site ou tentar burlar seus mecanismos de segurança.</li></ul>
<h2>4. Conteúdo que você digita</h2>
<p>As palavras, dicas e nomes que você escreve nos geradores são de sua responsabilidade e ficam apenas no seu aparelho (veja a <a href="${u('/privacidade/')}">Política de Privacidade</a>). Não use os geradores para produzir material ofensivo ou ilegal.</p>
<h2>5. Sem garantias</h2>
<p>Fazemos o possível para que tudo esteja correto: os geradores têm testes automáticos e as listas de palavras são revisadas. Mesmo assim, o material é oferecido como está, sem garantia de ausência de erros. Confira a folha e o gabarito antes de aplicar a atividade. As atividades são material de apoio: não substituem o planejamento pedagógico nem a orientação de profissionais de educação ou de saúde.</p>
<h2>6. Indicações por ano escolar</h2>
<p>As sugestões por ano escolar e por idade são apenas referências do site. Elas não são documento oficial e o site não afirma alinhamento a nenhum currículo.</p>
<h2>7. Fontes e figuras</h2>
<p>As folhas de caligrafia usam as fontes Playwrite BR e Raleway Dots, e o site usa a fonte Fredoka, todas sob a licença aberta SIL Open Font License 1.1. As figuras das atividades de alfabetização foram desenhadas para o site.</p>
<h2>8. Publicidade e apoio</h2>
<p>O site pode exibir anúncios, sempre identificados com a palavra "Publicidade", e links de afiliado, sempre identificados como "link de afiliado". Situação atual: anúncios ${temAds ? 'ligados (dependem do seu aceite)' : 'desligados'}.</p>
<h2>9. Mudanças e lei aplicável</h2>
<p>Estes termos podem ser atualizados; a data no alto da página indica a versão em vigor. Aplica-se a legislação brasileira.</p>`;

  const sobre = `
<p class="intro">O Imprime Aí nasceu de uma ideia simples: quem precisa de uma atividade para amanhã cedo não deveria ter de criar conta, fechar dez janelas de propaganda nem aceitar uma marca-d'água atravessando a folha.</p>
<h2>O que o site faz</h2>
<p>São nove geradores (caça-palavras, cruzadinha, sudoku, labirinto, continhas, tabuada, caligrafia, bingo e alfabetização), ${nTemas} temas de palavras e cinco jogos para a tela. Você escolhe as opções e recebe uma folha A4 pronta, com gabarito.</p>
<h2>Como as folhas são feitas</h2>
<ul>
<li><b>No seu aparelho.</b> O sorteio e o desenho acontecem no navegador. O site não recebe o que você digita.</li>
<li><b>Com código.</b> Cada folha nasce de um código curto. O mesmo código gera sempre a mesma folha, e é isso que permite reabrir e compartilhar uma atividade.</li>
<li><b>Com conferência automática.</b> Todo sudoku passa por um verificador de solução única; todo labirinto tem exatamente um caminho; o caça-palavras confere que cada palavra aparece uma única vez e que nenhum palavrão se formou por acaso; as contas respeitam a opção de reagrupamento. Há testes automáticos para essas regras.</li>
</ul>
<h2>O que o site não promete</h2>
<ul>
<li><b>Não afirmamos alinhamento à BNCC.</b> As folhas não trazem códigos de habilidades, e as indicações por ano escolar são sugestões nossas.</li>
<li><b>Não substituímos professores nem profissionais de saúde.</b> As atividades são material de apoio e passatempo.</li>
<li><b>Não há depoimentos, selos ou números de usuários</b> nesta página porque não inventamos nenhum.</li>
</ul>
<h2>Quem faz</h2>
<p>O conteúdo é assinado pela Equipe Imprime Aí. As listas de palavras, as dicas das cruzadinhas e os textos de orientação foram escritos para o site. Encontrou um erro em uma lista, uma dica ambígua ou uma folha que não imprimiu direito? Avise pela <a href="${u('/contato/')}">página de contato</a>.</p>
<h2>Como o site se mantém</h2>
<p>O projeto é gratuito. Ele pode vir a exibir anúncios (sempre identificados, não personalizados e só com o seu aceite), links de afiliado (sempre identificados) e um pedido de apoio voluntário. Situação atual: anúncios ${temAds ? 'ligados' : 'desligados'}; estatísticas de acesso ${temGa ? 'ligadas' : 'desligadas'}.</p>
<h2>Créditos</h2>
<p>Fontes: Playwrite BR (TypeTogether), Raleway Dots e Fredoka, sob a SIL Open Font License 1.1, hospedadas no próprio site. O site não usa imagens de terceiros.</p>`;

  const contatoHtml = `
<p class="intro">Erros em listas de palavras, dicas confusas, folha que saiu cortada na sua impressora, sugestão de tema: tudo isso ajuda a melhorar o site.</p>
${email ? `<p>Escreva para <a href="mailto:${esc(email)}">${esc(email)}</a>. Se for um problema em uma folha, mande junto o <b>link da folha</b> (botão "Copiar link desta folha"): com ele conseguimos abrir exatamente a mesma atividade.</p>` : '<p class="nota">O e-mail de contato do site ainda não foi publicado. Esta página será atualizada assim que ele estiver disponível.</p><p>Quando escrever sobre um problema em uma folha, inclua o <b>link da folha</b> (botão "Copiar link desta folha"): com ele dá para abrir exatamente a mesma atividade.</p>'}
<h2>Antes de escrever</h2>
<ul>
<li><b>A folha saiu cortada?</b> Na janela de impressão, escolha papel A4, margens "Padrão" ou "Nenhuma" e escala 100%.</li>
<li><b>O gabarito não saiu?</b> Confira se a opção "Imprimir também o gabarito" está marcada. Algumas folhas (tabela da tabuada, caligrafia) não têm gabarito.</li>
<li><b>Quer a mesma folha de novo?</b> Use o link da folha ou anote o código do rodapé.</li>
</ul>
<h2>Privacidade</h2>
<p>Pedidos sobre dados pessoais também podem ser feitos por este canal. Veja a <a href="${u('/privacidade/')}">Política de Privacidade</a>.</p>`;

  return [
    {
      caminho: '/sobre/',
      tipo: 'texto',
      og: 'capa',
      titulo: 'Sobre o Imprime Aí',
      descricao:
        'Quem faz o Imprime Aí, como as folhas são geradas no seu navegador, o que o site promete e o que não promete, e como o projeto se mantém.',
      h1: 'Sobre o Imprime Aí',
      corpo: `<div class="texto">${sobre}</div>`,
      migalhas: [],
    },
    {
      caminho: '/contato/',
      tipo: 'texto',
      og: 'capa',
      titulo: 'Contato',
      descricao:
        'Fale com a Equipe Imprime Aí: avise sobre erros em listas de palavras, problemas de impressão ou sugira novos temas de atividades.',
      h1: 'Contato',
      corpo: `<div class="texto">${contatoHtml}</div>`,
      migalhas: [],
    },
    {
      caminho: '/privacidade/',
      tipo: 'texto',
      og: 'capa',
      titulo: 'Política de Privacidade',
      descricao:
        'O Imprime Aí não tem cadastro nem banco de dados: o que você digita fica no seu aparelho. Veja quais dados existem, seus direitos pela LGPD e como apagar tudo.',
      h1: 'Política de Privacidade',
      corpo: `<div class="texto">${privacidade}</div>`,
      migalhas: [],
    },
    {
      caminho: '/termos/',
      tipo: 'texto',
      og: 'capa',
      titulo: 'Termos de Uso',
      descricao:
        'Termos de uso do Imprime Aí: o que você pode fazer com as folhas (imprimir, copiar, usar na escola), o que não é permitido e os limites de responsabilidade.',
      h1: 'Termos de Uso',
      corpo: `<div class="texto">${termos}</div>`,
      migalhas: [],
    },
    {
      caminho: '/404.html',
      tipo: 'texto',
      og: 'capa',
      semIndice: true,
      titulo: 'Página não encontrada',
      descricao: 'A página que você procurou não existe ou mudou de endereço.',
      h1: 'Esta página não existe',
      intro: 'O endereço pode ter mudado ou ter sido digitado com algum erro. Que tal começar por aqui?',
      corpo: `${cartoes(u)}`,
      migalhas: [],
    },
  ];
}
