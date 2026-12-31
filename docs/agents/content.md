# Conteúdo

O formato completo está no `README.md` ("Conteúdo: como ampliar"). `npm run validar` confere, e o build para se houver erro.

## Dados (`conteudo/`)

- `temas/<slug>.json`: o nome do arquivo vira URL. Não renomeie tema publicado.
- **Mudar, tirar ou reordenar palavras de um tema muda as folhas dele**, inclusive as de links já compartilhados. Prefira tema novo a
  mexer na lista de um antigo; corrija erro de português mesmo assim.
- Palavras em MAIÚSCULAS e com acento; o diagrama tira acento, espaço e hífen. O Ç fica.
- Dica não contém a resposta nem termina com ponto.
- `datas.json`: a regra (`fixa`, `pascoa`, `domingo`) calcula a próxima ocorrência no dia do build.
- `alfabetizacao.json`: as sílabas juntas formam a palavra; `figura` precisa existir em `src/lib/figuras.js`.

## Textos (`scripts/paginas/`)

- Título e endereço não se repetem (o build para); descrição é conferida pelo `npm run check`.
- Público amplo: frases curtas, sem prometer resultado pedagógico ou terapêutico. Ano escolar é sugestão, e a página diz isso.
- Só desenho feito para o projeto. Fonte nova exige licença aberta, com o texto em `vendor/fontes/`.

## Impressão

A folha é A4 em `src/css/site.css`. Mudou o tamanho de algo na folha: confira o PDF do e2e em `.tmp/e2e/`, com e sem gabarito.
