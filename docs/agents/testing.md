# Testes

| Nível | Onde | O que prova |
| --- | --- | --- |
| Gerador | `caca-palavras`, `cruzadinha`, `sudoku`, `labirinto`, `continhas`, `bingo-alfa`, `rng`, `datas` | propriedades: solução única, palavra aparece uma vez, conta certa, mesma semente = mesma folha |
| Folha | `atividades.test.js` | opções, títulos, gabarito e parâmetros vindos do endereço |
| Página | `oficina.test.js`, `jogos.test.js`, `privacidade.test.js` | páginas do build abertas no jsdom, jogadas até o fim |
| Site gerado | `site.test.js` | build, validador e check pela linha de comando, inclusive com conteúdo errado de propósito |
| Segurança | `seguranca.test.js` | entradas maliciosas, CSP, configuração, HTML proibido |
| Ponta a ponta | `npm run e2e` | Chrome real: nada sai da origem, jogos, PDF em A4, consentimento |

```bash
npm test                             # tudo
node --test test/sudoku.test.js      # um arquivo
npm run coverage                     # relatório no terminal
```

## Convenções

- `test()` direto, sem `describe`. O nome diz a regra e o caso.
- Gerador é testado por **propriedade em várias sementes**, e não comparando com uma saída copiada.
- `construir(nome, { config, conteudo })`, de `test/apoio/site.mjs`, monta o site numa pasta própria em `test/.tmp/`.
  `conteudo` troca arquivos para provar que o erro é recusado.
- `abrir(site, caminho, opções)`, de `test/apoio/navegador.mjs`, abre a página no jsdom com relógio de mentira: o tempo só
  anda com `pg.passar(ms)`. A rede só conhece os arquivos do site montado.
- Cada página aberta importa cópias novas dos módulos de `src/cliente` (o gancho acrescenta `?aba=N`).

## Cobertura

Mínimo de 99% em linhas, funções, comandos e ramos (`.c8rc.json`), contando arquivo que nenhum teste carrega. Ficam de
fora o e2e, o servidor local e as capturas de imagem, que dependem do Chrome.

Cobertura mostra o que rodou, não o que foi conferido. Ao mudar uma regra, estrague-a de propósito e veja um teste cair.
