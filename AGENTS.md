# Imprime Aí: guia para agentes

Site estático que gera atividades escolares e passatempos para imprimir em A4 ou jogar online: caça-palavras,
cruzadinha, sudoku, labirinto, continhas, tabuada, caligrafia, bingo e alfabetização. O mesmo gerador roda no build
(a folha já vem no HTML) e no navegador (gerar outra, jogar). Não há servidor, banco nem login. Está no ar em
https://rcjrpaulo.github.io/imprime-ai/.

Quem usa é professora, família e criança. Os piores defeitos são uma folha sem solução ou com gabarito errado, uma
palavra inadequada no diagrama, um link antigo que abre outra folha e um dado que sai do aparelho.

## O que ler

| Arquivo | Quando ler |
| --- | --- |
| `docs/agents/architecture.md` | Antes de criar ou mover código |
| `docs/agents/testing.md` | Antes de escrever ou mudar teste |
| `docs/agents/content.md` | Antes de mexer em `conteudo/` ou nos textos de `scripts/paginas/` |
| `docs/agents/skills/*.md` | Procedimentos de planejar, implementar, revisar, testar e simplificar (`/plan`, `/implement`…) |
| `README.md` | Configuração do site, publicação, formato completo do conteúdo e pins |
| `NOTAS.md` | Decisões, limites do GitHub Pages e o que ainda não foi conferido |

## Restrições absolutas

1. **A mesma semente gera sempre a mesma folha.** O código vai impresso no rodapé e no link que as pessoas guardam.
   Mudar a ordem ou a quantidade de sorteios de `criarRng()` quebra todos os links antigos.
2. **`src/lib/` é puro**: sem `node:`, sem `document`, sem `Math.random` fora de `novaSemente()`. O ESLint barra os dois primeiros.
3. **Nada do que a pessoa digita sai do aparelho.** Fica depois do `#` do endereço, que o navegador não envia. Os jogos
   só buscam `/dados/*.json` do próprio site, por `buscarJson()`.
4. **Entrada externa passa por `src/lib/seguro.js`** (endereço, localStorage, dados) e texto vira HTML só com `escapar()`.
5. **Sem script, estilo ou `on…=` embutido no HTML.** A CSP bloqueia e o build para (`problemasDeHtml`).
6. **Anúncios e estatísticas só com ID configurado e depois do aceite**, sempre não personalizados: o público inclui crianças.
7. **Chave de localStorage começa com `imprimeai:`** (a origem `github.io` é dividida com outros projetos).
8. **URL publicada não muda**, e o site não afirma alinhamento com a BNCC (nenhum código foi conferido).
9. **Nenhuma dependência de produção.** Ferramenta nova entra em `devDependencies`, com versão exata.

## Stack

Node 22, módulos ES, JavaScript sem framework e sem empacotador: o navegador recebe os arquivos de `src/` como estão.
Testes com `node:test`, cobertura com c8, telas com jsdom, ponta a ponta com puppeteer-core e o Chrome instalado.
ESLint (flat config), Prettier, Husky e lint-staged.

## Estrutura

```
conteudo/             temas, datas e banco de palavras (JSON validado)
src/lib/              geradores, desenho das folhas, validação de entradas
src/lib/atividades/   opções e montagem de cada tipo de folha
src/cliente/          scripts das páginas: gerador, jogos, privacidade
src/css/              folha única: tela, impressão A4, claro/escuro
scripts/paginas/      descrição das páginas: textos, endereços, parâmetros
scripts/site/         descrição -> HTML: moldura, blocos, dados estruturados, arquivos de apoio
scripts/              build, validar, check, servidor, e2e, pins
test/                 testes e apoio/ (site montado e navegador de mentira)
```

## Comandos

```bash
npm run lint          # ESLint
npm run format:check  # Prettier
npm run validar       # confere conteudo/
npm test              # todos os testes
npm run coverage      # testes com cobertura mínima de 99%
npm run build         # gera dist/ (DATA_BUILD=AAAA-MM-DD fixa a data)
npm run check         # links, títulos, descrições e sitemap do dist/
npm run e2e           # Chrome de verdade, depois do build; não roda no CI
```

## Lint, formatação e hooks

- Limites: 400 linhas por arquivo, 80 por função, complexidade 15. A única folga é o tamanho de função em
  `scripts/paginas/`, onde cada função é uma lista de páginas com seus textos.
- O Prettier não toca em `conteudo/`, `vendor/`, Markdown nem HTML (`.prettierignore`).
- `commit-msg` exige Conventional Commits; `pre-commit` arruma só os arquivos alterados; `pre-push` roda lint e cobertura.

## Git e publicação

- Branch a partir da `main` e PR; o `ci.yml` confere. Push na `main` publica no GitHub Pages (`deploy.yml`).
- O deploy também roda todo dia: as páginas de datas mostram a próxima ocorrência.
- Mensagens em português, explicando o porquê. `git config blame.ignoreRevsFile .git-blame-ignore-revs` tira do blame o
  commit de formatação.

## Segurança

- A CSP sai de `scripts/seguranca.mjs`, por `<meta>`, porque o GitHub Pages não aceita cabeçalhos próprios.
- `site.config.json` é validado no build. Ele é público: não guarde segredo nele.
- O deploy para se o `npm audit` achar falha alta, menos na publicação agendada, onde é só aviso. Actions ficam presas ao SHA do commit.

## Definition of Done

- [ ] `npm run lint`, `format:check`, `validar`, `coverage`, `build` e `check` passam
- [ ] Mexeu em gerador: a mesma semente continua dando a mesma folha, e há teste da propriedade (solução única, palavra cabe…)
- [ ] Mexeu em `src/cliente/`, no CSS ou na CSP: `npm run e2e` passa
- [ ] Refatoração: HTML do `dist/` igual ao de antes com o mesmo `DATA_BUILD`, menos o resumo em `/assets/<resumo>/`
- [ ] `README.md`, `NOTAS.md` e `docs/agents/` continuam verdadeiros
