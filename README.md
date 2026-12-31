# Imprime Aí

[![Publicar no GitHub Pages](https://github.com/rcjrpaulo/imprime-ai/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/rcjrpaulo/imprime-ai/actions/workflows/deploy.yml)

**Acesse o site: [rcjrpaulo.github.io/imprime-ai](https://rcjrpaulo.github.io/imprime-ai/)**

Site brasileiro que gera atividades escolares e passatempos para **imprimir em A4** ou **jogar online**: caça-palavras, cruzadinha, sudoku, labirinto, continhas, tabuada, caligrafia, bingo e alfabetização.

- A pessoa escolhe tema, nível e tamanho e recebe a folha pronta, com gabarito, sem cadastro.
- Cada folha tem um **código** (semente) no endereço: o mesmo link reabre exatamente a mesma atividade.
- Tudo é gerado no navegador. O site é 100% estático, sem servidor próprio, sem banco de dados e sem login.

## Destaques técnicos

- **O mesmo gerador no build e no navegador**: a folha já vem desenhada no HTML e pode ser refeita na página, com a mesma semente e o mesmo resultado.
- **Geradores testados por propriedade**: sudoku com solução única, palavra que aparece uma só vez no diagrama, nenhuma palavra imprópria formada por acaso, soma das continhas conferida.
- **Quase 600 páginas geradas** por script em Node, sem framework e sem empacotador: o navegador recebe módulos ES.
- **Impressão em A4** com CSS e desenhos em SVG, sem biblioteca de PDF.
- **Privacidade verificada por teste**: o que a pessoa digita fica depois do `#`, e o teste no Chrome falha se alguma requisição sair do site.
- **Segurança**: Content-Security-Policy sem script nem estilo embutido, validação de toda entrada, Actions presas ao commit.

**Stack:** JavaScript (módulos ES), Node 22, `node:test`, c8, jsdom, puppeteer-core, ESLint, Prettier, GitHub Actions e GitHub Pages.

## Exemplos

Toque em um print para abrir a página no site.

[![Página inicial](docs/prints/inicio.png)](https://rcjrpaulo.github.io/imprime-ai/)

| [Caça-palavras](https://rcjrpaulo.github.io/imprime-ai/caca-palavras/animais-do-brasil/) | [Labirinto com gabarito](https://rcjrpaulo.github.io/imprime-ai/labirinto/) | [Sudoku com gabarito](https://rcjrpaulo.github.io/imprime-ai/sudoku/) |
| :---: | :---: | :---: |
| <a href="https://rcjrpaulo.github.io/imprime-ai/caca-palavras/animais-do-brasil/"><img src="docs/prints/caca-palavras.png" alt="Caça-palavras" height="360"></a> | <a href="https://rcjrpaulo.github.io/imprime-ai/labirinto/"><img src="docs/prints/labirinto.png" alt="Labirinto com gabarito" height="360"></a> | <a href="https://rcjrpaulo.github.io/imprime-ai/sudoku/"><img src="docs/prints/sudoku.png" alt="Sudoku com gabarito" height="360"></a> |

## Rodar no computador

Precisa de Node 22 ou mais novo.

```bash
npm ci               # instala as dependências de desenvolvimento (testes, cobertura, lint e e2e)
npm run validar      # confere os arquivos de conteúdo
npm test             # testes unitários (geradores, telas, jogos, build, segurança)
npm run coverage     # os mesmos testes, com cobertura: falha abaixo de 99% (linhas, statements, funções e branches)
npm run build        # monta o site em dist/
npm run check        # confere links internos, títulos, descrições e sitemap do dist/
npm run serve        # serve dist/ em http://127.0.0.1:8104/imprime-ai/ (só nesta máquina)
npm run e2e          # testes no Chrome instalado: joga os jogos até o fim, gera PDF, prova que nada sai do site
npm run pins         # imagens 1000 × 1500 para o Pinterest em pins/ (fora do CI)
```

`npm run e2e` e `npm run pins` usam o Google Chrome já instalado (nenhum navegador é baixado). Se ele estiver em outro lugar, informe com `CHROME_PATH=/caminho/do/chrome`.

## Desenvolvimento

```bash
npm run lint          # ESLint (lint:fix corrige o que der)
npm run format        # Prettier (format:check só confere)
```

O `npm ci` liga os hooks do Husky: mensagem em Conventional Commits, lint dos arquivos alterados no commit e lint com cobertura no push. As regras do projeto, para pessoas e para agentes de IA, estão no [AGENTS.md](AGENTS.md); as camadas e as decisões, em [docs/agents/architecture.md](docs/agents/architecture.md).

## Como publicar (GitHub Pages)

1. Crie o repositório `imprime-ai` no GitHub e envie a branch `main`.
2. Em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**.
3. O fluxo `.github/workflows/deploy.yml` valida, testa, monta, confere os links e publica a cada envio para `main`, quando acionado à mão e uma vez por dia (as páginas de datas comemorativas mostram as próximas datas).
4. Depois de publicar, cadastre `https://rcjrpaulo.github.io/imprime-ai/sitemap.xml` no Google Search Console (veja NOTAS.md: em site de projeto o `robots.txt` não fica na raiz do domínio).

## Configuração: `site.config.json`

| Campo | Para que serve | Vazio (padrão) |
|---|---|---|
| `nome` | Nome do site | obrigatório |
| `baseUrl` | Endereço completo, com `https://` e sem barra no fim | obrigatório |
| `basePath` | Pasta do site no domínio (`/imprime-ai`), ou `""` em domínio próprio | obrigatório |
| `emailContato` | E-mail mostrado em Contato e na Política de Privacidade; também gera `/.well-known/security.txt` | o build avisa em destaque e as páginas dizem que o canal ainda não está disponível |
| `adsenseClient` | Identificador do AdSense (`ca-pub-…`) | nenhum anúncio, nenhum espaço reservado |
| `ga4Id` | Identificador do Google Analytics 4 (`G-…`) | nenhuma estatística |
| `afiliados` | Links de afiliado: `{ "id": { "rotulo": "Papel sulfite A4", "url": "https://…" } }` | bloco não aparece |
| `pixChave` | Chave Pix para o bloco "Apoie o projeto" | bloco não aparece |

### Ligando a monetização

- **AdSense / GA4**: preencha `adsenseClient` e/ou `ga4Id` **e** `emailContato` (o build recusa anúncios ou estatísticas sem um canal de contato, por causa da LGPD). Com isso o build: mostra o aviso de consentimento (opções separadas, nada pré-marcado, recusar tão fácil quanto aceitar), inclui os domínios do Google na CSP, cria os espaços `.ad-slot` com o rótulo "Publicidade" e completa a Política de Privacidade. Nada do Google é carregado antes do aceite. Os anúncios são sempre pedidos como **não personalizados**, porque o público inclui crianças.
- **Afiliados**: cada link sai com o aviso "link de afiliado" e `rel="sponsored noopener noreferrer"`.
- **Pix**: a chave aparece em um bloco discreto "Apoie o projeto", com botão de copiar.

Confira os identificadores com cuidado: o build valida o formato, mas não tem como saber se a conta é sua.

### Domínio próprio

1. Em `site.config.json`: `baseUrl` = `https://seudominio.com.br` e `basePath` = `""`.
2. No GitHub: **Settings → Pages → Custom domain** e marque **Enforce HTTPS**.
3. Aponte o DNS como o GitHub indicar e publique de novo. Em domínio próprio o `robots.txt` e o `security.txt` passam a ficar na raiz, como os buscadores esperam.

## Conteúdo: como ampliar

### Temas: `conteudo/temas/<slug>.json`

Cada arquivo vira páginas de caça-palavras (padrão, fácil, difícil, para idosos e letras grandes) e, se tiver `dicas`, também uma cruzadinha. O nome do arquivo é o endereço: minúsculo, sem acento, com hífens.

```json
{
  "titulo": "Animais",
  "grupo": "natureza",
  "data": "pascoa",
  "descricao": "Uma frase (40 a 220 caracteres) sobre o que a lista reúne.",
  "comoUsar": "Uma sugestão prática (mínimo 60 caracteres) de uso em sala ou em casa.",
  "palavras": ["CACHORRO", "GATO", "BEIJA-FLOR", "PÃO DE QUEIJO"],
  "dicas": { "CACHORRO": "Late, abana o rabo e é chamado de melhor amigo das pessoas" }
}
```

- `grupo`: `natureza`, `escola`, `cotidiano`, `brasil-e-mundo`, `datas`, `ingles` ou `cultura`.
- `data` (opcional): uma chave de `conteudo/datas.json`; liga o tema à página da data comemorativa.
- `palavras`: 16 a 40, em MAIÚSCULAS e com acento (o diagrama tira acento, espaço e hífen sozinho); só letras, espaço e hífen; 3 a 16 letras; pelo menos 10 palavras com até 10 letras.
- `dicas` (opcional): no mínimo 10, cada uma com 8 a 95 caracteres, sem ponto final e sem conter a resposta.

`npm run validar` acusa: palavra repetida (inclusive as que ficam iguais sem acento), caractere não permitido, minúsculas, acento fora do padrão, tamanho mínimo e máximo, quantidade de palavras, dica faltando, curta, longa, que entrega a resposta ou de palavra que não está na lista, grupo ou data desconhecidos. Avisos (não impedem o build): palavra contida em outra e palavras sem dica.

### Datas: `conteudo/datas.json`

`"chave": { "titulo", "regra", "quando", "texto" }`. A `regra` é `{ "tipo": "fixa", "dia", "mes" }`, `{ "tipo": "pascoa", "dias": <distância do domingo de Páscoa> }` ou `{ "tipo": "domingo", "n", "mes" }` (n-ésimo domingo do mês).

### Alfabetização: `conteudo/alfabetizacao.json`

`{ "palavra": "ESTRELA", "silabas": ["ES","TRE","LA"], "figura": "estrela" }`. `figura` é opcional e aponta para um desenho próprio em `src/lib/figuras.js` (SVG feito para o projeto; não use imagem de terceiros).

### Novas páginas

As páginas são descritas em `scripts/paginas/`, um arquivo por assunto (`tabuada.mjs`, `sudoku.mjs`, `institucionais.mjs`…). O build recusa endereço ou título repetido.

## Organização

```
conteudo/        temas, datas e banco de palavras (o que outro agente ou pessoa amplia)
src/lib/         geradores e desenho das folhas (rodam igual no build e no navegador)
src/lib/atividades/  opções e montagem de cada tipo de folha
src/cliente/     scripts das páginas (gerador, jogos, consentimento)
src/css/         folha de estilo única (tela, impressão A4, claro/escuro)
scripts/paginas/ textos e endereços de cada página
scripts/site/    transforma a descrição das páginas em HTML
scripts/         build, validador, check de links, servidor local, e2e, pins
test/            testes unitários (node --test)
vendor/fontes/   fontes com licença aberta (OFL) e os textos das licenças
```

## Pins para o Pinterest

```bash
npm run build
npm run pins -- --limite=30                 # as 30 primeiras páginas
npm run pins -- --filtro=/tabuada/          # só os endereços que contêm o trecho
npm run pins -- --pular=30 --limite=30      # o lote seguinte
npm run pins                                # todas (demora alguns minutos)
```

Gera `pins/<pagina>.png` (1000 × 1500) e `pins/pins.csv` (título, descrição, link, imagem e painel sugerido) com as páginas daquela execução. A pasta `pins/` não vai para o repositório.

## Segurança e privacidade

- Nenhuma requisição a terceiros na configuração padrão (o e2e intercepta a rede e falha se alguma sair da origem).
- CSP restritiva em todas as páginas, sem script nem estilo embutido; o build falha se alguma página tiver.
- Tudo o que vem do endereço (`#…`) ou do armazenamento do navegador é validado e limitado em `src/lib/seguro.js` e sempre escrito como texto.
- O que a pessoa digita (palavras, nome da criança na caligrafia) fica no navegador: vai só para o `#` do endereço, que não é enviado ao servidor.
- Detalhes e limites do GitHub Pages em `NOTAS.md`.

## Manutenção

- **Todo mês**: aceitar as atualizações do Dependabot depois de ver o CI verde; olhar o Search Console.
- **Antes das datas comemorativas**: conferir os temas da data e gerar os pins com 30 a 45 dias de antecedência.
- **Ao mexer em conteúdo**: `npm run validar && npm run coverage && npm run build && npm run check`.
- **Ao mexer em telas ou jogos**: `npm run e2e`.

## Licenças

Código e conteúdo do projeto: todos os direitos reservados ao dono do repositório, salvo indicação em contrário. Fontes em `vendor/fontes/` sob SIL Open Font License 1.1 (Playwrite BR, Raleway Dots e Fredoka), com os textos das licenças na mesma pasta e publicados em `/licencas/`.

Equipe Imprime Aí
