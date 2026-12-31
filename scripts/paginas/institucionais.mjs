// Sobre, contato, privacidade, termos e a página de erro.
import { esc } from '../util.mjs';
import { porExtenso } from '../../src/lib/datas.js';
import { cartoes } from './comum.mjs';

export function paginasInstitucionais({ config, u, identidade, hoje, temas }) {
  const nTemas = Object.keys(temas).length;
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
<p>O controlador dos dados, nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018, a LGPD), é a Equipe Imprime Aí, responsável pelo site publicado em ${esc(identidade.endereco)}. Para qualquer assunto de privacidade, fale conosco ${contato}.</p>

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
