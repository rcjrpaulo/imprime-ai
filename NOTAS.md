# Notas do projeto

Atualizado em 30/12/2026.

## Decisões

- **Sem backend, sem banco de dados e sem login** (decisão de segurança): o site é só arquivos estáticos. Não há servidor nosso para invadir nem dado de usuário guardado por nós. Nenhuma porta ou serviço foi aberto em servidor algum.
- **Estado no `#` do endereço**: código da folha, opções, lista de palavras e nome para a caligrafia ficam depois do `#`, que o navegador não envia ao servidor. É isso que permite compartilhar a mesma folha sem que o texto digitado passe por nós. Quem compartilha o link compartilha o texto: a página avisa.
- **Mesma lógica no build e no navegador**: os geradores (`src/lib`) rodam no Node para escrever a folha no HTML (aparece sem JavaScript) e no navegador para refazer com outras opções.
- **HTML montado por texto com um único escapador testado** (`escapar`, em `src/lib/texto.js`), mais validação de toda entrada em `src/lib/seguro.js`, mais CSP como segunda barreira. Não há `style=""` nem script embutido em nenhuma página: o build falha se aparecer.
- **Origem compartilhada**: em `rcjrpaulo.github.io` todos os sites de projeto do mesmo dono dividem o `localStorage`. Por isso todas as chaves começam com `imprimeai:` e o botão "Apagar meus dados deste aparelho" remove só elas. Em domínio próprio esse compartilhamento deixa de existir.
- **Anúncios sempre não personalizados**: como o público inclui crianças, mesmo com o aceite o site pede anúncios não personalizados e marca tratamento para público infantil; `ad_personalization` e `ad_user_data` ficam sempre negados no Consent Mode.
- **BNCC**: o site não afirma alinhamento e não cita códigos de habilidade, porque nenhum foi conferido na fonte oficial. As indicações "para o 1º ano" etc. são sugestões nossas e a página diz isso.
- **Caligrafia**: a fonte cursiva é a Playwrite BR normal, com o pontilhado feito por padrão em SVG; a letra bastão pontilhada é a Raleway Dots. A variante Playwrite BR Guides foi avaliada e descartada (traz as linhas-guia dentro da própria fonte, o que não combina com a pauta desenhada pela folha).
- **Ligue palavra e figura** só usa palavras com desenho próprio em `src/lib/figuras.js` (46 desenhos em SVG feitos para o projeto). Nenhuma imagem de terceiros.
- **Dependências**: só de desenvolvimento e com versão exata: `puppeteer-core` 26.3.0 (e2e e pins), `c8` 9.1.0 (cobertura; a linha 10+ traz avisos no `npm audit`) e `jsdom` 31.3.0 (testes de tela). A linha 24.x foi trocada porque o `npm audit` acusava 5 falhas altas em dependências dela. Nada de terceiros roda no navegador do visitante.
- **Afiliados**: formato `{ "id": { "rotulo", "url" } }`, só `https://`.

## O que o GitHub Pages não permite

- **Cabeçalhos HTTP próprios**: o Pages ignora `dist/_headers`. O arquivo é gerado mesmo assim para quando o site for para uma hospedagem que o leia (Cloudflare Pages, Netlify). No Pages valem só a CSP e a política de referrer por `<meta>`.
- Por `<meta>` **não dá** para definir `frame-ancestors`, `X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy` nem HSTS. Consequência: o site pode ser exibido dentro de um quadro em outra página. O risco é baixo (não há login nem ação sensível), mas existe. O Pages já serve tudo em HTTPS.
- **`robots.txt` e `security.txt`** só são lidos na raiz do domínio. Em site de projeto eles ficam em `/imprime-ai/…` e os robôs não os encontram: cadastre o sitemap direto no Search Console. Em domínio próprio o problema some.
- O `security.txt` só é publicado porque o fluxo usa `include-hidden-files: true` (conferido no `action.yml` da `upload-pages-artifact` v5.0.1 em 30/12/2026).

## Fontes consultadas

- Fontes tipográficas (OFL 1.1): repositório oficial do Google Fonts, https://github.com/google/fonts, pastas `ofl/playwritebr`, `ofl/ralewaydots` e `ofl/fredoka`, baixadas em dezembro de 2026. Licenças em `vendor/fontes/`.
- Versões das actions (commit fixo): `git ls-remote` nos repositórios oficiais `actions/*` em 30/12/2026: checkout v7.0.1, setup-node v7.2.0, upload-pages-artifact v5.0.1, deploy-pages v5.0.1.
- Links externos da Política de Privacidade, respondendo 200 em 30/12/2026: https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement e https://www.gov.br/anpd/pt-br.

## Incerto ou não conferido em fonte oficial (revisar antes de divulgar)

- **LGPD**: os artigos citados na política (7º I e IX, 14, 18 e §1º, 33) foram escritos de memória, sem abrir o texto da Lei 13.709/2018. A política não foi revisada por advogado.
- **AdSense**: o atributo `data-tag-for-child-directed-treatment`, o `requestNonPersonalizedAds` e a lista de domínios liberados na CSP vieram de memória e só foram testados com conta fictícia (o e2e confere que os pedidos saem só depois do aceite, não que o anúncio aparece). Com uma conta real talvez seja preciso liberar mais domínios na CSP (`scripts/seguranca.mjs`).
- **GA4**: a retenção "até 14 meses" citada na política é o máximo que eu conheço da ferramenta; confira na conta.
- **GitHub Pages registra o IP dos visitantes**: afirmado na política com base na declaração de privacidade do GitHub, não relida nesta sessão.
- **Datas comemorativas** escritas de memória: Semana Nacional de Trânsito (18 a 25/09), Dia dos Povos Indígenas (19/04, Lei 14.402/2022), Dia da Consciência Negra (20/11) e as demais de `conteudo/datas.json`.
- **Listas de palavras, dicas e separação silábica**: escritas e conferidas pela equipe e pelo validador automático, mas sem revisão de uma professora. Vale uma leitura humana, sobretudo nos temas bíblico, folclore, estados e capitais e inglês.

## Pendências

- Preencher `emailContato` (o build avisa enquanto estiver vazio; sem ele a política fica sem canal de contato e não há `security.txt`).
- O fluxo de publicação nunca rodou no GitHub (nada foi enviado). Na primeira vez, conferir o job e ligar o Pages em "GitHub Actions".
- Pins: só uma amostra foi gerada e olhada; rodar `npm run pins` completo antes de subir no Pinterest.
- Aparência: nas folhas de caça-palavras e cruzadinha sobra espaço em branco embaixo; na versão de letras grandes, palavras compostas longas (como AMOR-PERFEITO) quebram em duas linhas na lista.
- O e2e cobre Chrome. Safari e Firefox não foram testados, nem impressão em impressora de verdade.
