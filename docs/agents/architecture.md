# Arquitetura

O build escreve a folha pronta no HTML; o navegador refaz a folha com outras opções. Os dois usam o mesmo código de
`src/lib/`, então o que o buscador lê, o que se imprime e o que se joga saem do mesmo gerador e da mesma semente.

## Camadas e sentido das dependências

```
src/lib  ◄── src/cliente                      (navegador)
   ▲
   ├──── scripts/paginas ◄── scripts/site ◄── scripts/build.mjs
   │     (o que dizer)       (HTML)           (disco)
conteudo/ ── scripts/validar.mjs ─────────────────┘
```

A seta aponta para quem é importado. O ESLint barra `src/` importando `scripts/` e `src/lib` importando `src/cliente`.

- **`src/lib/<atividade>.js`**: só o sorteio. Recebe opções e semente, devolve dados (`gerarSudoku` → enunciado e solução).
- **`src/lib/desenho.js`**: dados → HTML e SVG da folha.
- **`src/lib/atividades/<atividade>.js`**: junta os dois. Todo tipo tem `padrao`, `controles`, `montar` e, se houver jogo,
  `gerar`. `atividades.js` é o registro e cuida dos parâmetros vindos do endereço.
- **`src/cliente/`**: `oficina.js` é a página do gerador; `jogo-comum.js` tem relógio, sequência de dias e compartilhamento;
  cada `jogo-*.js` chama `iniciar({ jogo, padrao, doDia, montar })`.
- **`scripts/paginas/`**: cada função devolve uma lista de páginas (`caminho`, `titulo`, `descricao`, `atividade`, `secoes`…).
  Não conhece a moldura. `index.mjs` define a ordem do sitemap.
- **`scripts/site/pagina.mjs`**: transforma essa descrição em HTML, em quatro tipos: capa, atividade, jogo e texto.

## Semente

`criarRng(texto)` é determinístico. Cada gerador inclui na semente tudo o que muda o resultado
(`caca:<semente>:13x13:medio:12`). Refatorar um gerador pede comparar a saída antiga e a nova com muitas sementes:
trocar a ordem de duas chamadas ao sorteio não quebra nenhuma regra do jogo, mas muda todas as folhas já impressas.

## Onde colocar código novo

| Mudança | Lugar |
| --- | --- |
| Tema de palavras | `conteudo/temas/<slug>.json` |
| Tipo de atividade | gerador e desenho em `src/lib/`, montagem em `src/lib/atividades/`, registro em `atividades.js`, páginas em `scripts/paginas/` |
| Página de texto | `scripts/paginas/institucionais.mjs` |
| Jogo online | `src/cliente/jogo-<nome>.js`, `JOGOS` em `scripts/paginas/comum.mjs`, textos em `scripts/paginas/jogar.mjs` |
| Regra sobre entrada externa | `src/lib/seguro.js` |

## Decisões

- **Sem empacotador**: os módulos vão para `dist/assets/<resumo>/` como estão. O resumo é do conteúdo dos arquivos, e o
  `_headers` permite cache longo onde a hospedagem o respeitar. O custo é mais requisições na primeira visita.
- **Folha no HTML**: aparece, imprime e é indexada sem JavaScript.
- **Cobertura com c8**: a cobertura nativa do `node:test` ainda é marcada como experimental no Node 22.
- **CSP por `<meta>`**: é menos do que um cabeçalho HTTP, mas é o que o GitHub Pages permite.

## Referências

- [Node.js 22: test runner](https://nodejs.org/docs/latest-v22.x/api/test.html)
- [ESLint: arquivos de configuração](https://eslint.org/docs/latest/use/configure/configuration-files)
- [MDN: módulos JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [web.dev: Core Web Vitals](https://web.dev/articles/vitals)
- [web.dev: CSP restrita](https://web.dev/articles/strict-csp)
- [web.dev: teste automático de acessibilidade](https://web.dev/learn/accessibility/test-automated)
- [GitHub: uso seguro do Actions](https://docs.github.com/en/actions/reference/security/secure-use)
- [Husky: como usar](https://typicode.github.io/husky/how-to.html)
