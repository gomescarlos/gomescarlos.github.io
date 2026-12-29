# Portfólio de Carlos Henrique Gomes

Site estático publicado em https://gomescarlos.github.io pelo GitHub Pages,
a partir do branch `master`. Este repositório é a fonte da verdade.

## Regras de linguagem (valem para todo texto do site)

- Nunca usar travessão (—). Reescrever a frase com pontuação comum.
- Evitar modismos de linguagem de IA: "O objetivo era claro: …",
  "Não se trata de X, mas sim de Y", tricolons do tipo "É fácil. É eficiente. É outro adjetivo."
- Ser claro e objetivo. Não encher linguiça.
- Quando houver documento de origem, usar os textos dele literalmente,
  corrigindo apenas gramática. Complementar com parcimônia, emulando a voz do autor.
- O site é em português do Brasil.

Antes de publicar, conferir: `grep -c "—" *.html` deve dar 0 em toda página,
com uma exceção conhecida em `case-acr-fleet.html`, onde "SCCJ — Curitiba"
faz parte do desenho original dos Checklists e é intencional.

## Estrutura

```
index.html                       home
case-agente-ia-no-chatbot.html   pesquisa de produto
case-seguro-prestamista.html     seguro de crédito
case-cartao-sofisa.html          redesenho do app do cartão
case-hepta-design-system.html    design system do Sofisa
case-acr-fleet.html              dashboard da ACR Fleet
case-design-system-pb.html       estudo do design system com Shadcn
case-pb-venda-mais.html          PB Venda +, case principal
assets/site.css  assets/case.css  assets/site.js     compartilhados
assets/acr.css   assets/acr.js                       animação da ACR
assets/pbv.css   assets/pbv.js                       case do PB Venda +
assets/pbvlogin.css  assets/pbvlogin.js              animação do login
img/  font/  curriculo-carlos-henrique-gomes.pdf
.nojekyll                        desliga o Jekyll no Pages
```

Sem build, sem dependências externas em tempo de execução. HTML, CSS e JS puros.
As fontes Roboto, Roboto Condensed e Inter são servidas de `font/` em woff2.

## Tokens (assets/site.css)

```
--bg:#101114  --card:#1d2026  --inset:#16181d  --row:#262931
--pill:#444951  --pill-hover:#565c66
--txt:#f1f3f6  --muted:#bec4cf  --title:#dbdfe7
--container:960px  --header-h:64px  --header-top:16px
```

Destaque dos cases, em `assets/case.css`: `--accent:#fdc500`.
Verde de sucesso usado no gráfico de evolução dos testes: `#86e3ac`.

## Convenções

- Raio dos botões: 12px nos grandes de fundo amarelo (`.lock-form button`) e 8px nos
  menores (`.pill`, `.nav-toggle`, `.skip`). Text buttons, como os links do menu e o
  `.backlink`, não têm fundo nem raio. Os botões dentro das animações reproduzem a
  interface dos produtos e não seguem essa regra.
- Reveal no scroll: classe `.reveal`, observada em `site.js`. Há uma rede de
  segurança (`atEnd`) que revela o que sobra no fim da página, porque o
  `rootMargin` negativo deixava o rodapé sem disparar.
- Imagens dentro de `figure.shot` recebem `width:100%` por `case.css`. Qualquer
  imagem que precise de tamanho próprio ali exige seletor `img.classe`, que tem
  especificidade maior.
- Figuras devem ser geradas em 2x do tamanho de exibição. O container tem 960px,
  então renderizar a 1920px e deixar o CSS reduzir.
- A data de "Última atualização" na home é automática: `site.js` consulta o
  cabeçalho `Last-Modified` de cada página e mostra a mais recente.
- Animações: a da ACR e a do login são reconstruções em HTML e CSS, com timeline
  em JS e cursor visível. Rodam em loop quando entram na viewport e param quando saem.

## Responsividade

Regras que já foram corrigidas e não devem regredir:

- Os cards de "Outros projetos" nunca podem ficar maiores que os de
  "Projetos selecionados". As duas grades caem para 2 colunas na mesma quebra (900px).
- Os painéis de Experiência e Educação formal ficam sempre um acima do outro.
- No celular, o painel de senha do PB Venda + precisa caber inteiro, do cadeado ao link
  do LinkedIn. Abaixo de 700px o `.lock` fechado cresce com o conteúdo e só volta a 16:9
  quando abre.
- O botão do menu usa `flex-direction:column`, senão as três barras ficam lado a lado.

Validar em 1440, 834 e 390 pixels. Conferir altura, overflow horizontal,
erros de JS e elementos com `.reveal` que não dispararam.

## Cuidado com colisão de classes

`site.css` já define `.dots` para os bullets do carrossel da home, com
`position:absolute`. Classes novas em animações e componentes de case devem usar
prefixo próprio: `lg-` para o login, `acr-` para a ACR, `ev-`, `ia-` e `lock-`
para o PB Venda +.

## Animação protegida do PB Venda +

O produto não está em produção, então a animação do protótipo fica atrás de senha.
O vídeo é criptografado em AES-256-GCM, com chave derivada por PBKDF2-SHA256 e
250 mil iterações. O arquivo `img/pbv-fluxo.txt` é o conteúdo cifrado em base64,
no formato `PBV1 + iterações(4) + salt(16) + iv(12) + cifra`. `assets/pbv.js`
decifra no navegador e só então monta o vídeo.

A senha não fica neste repositório, que é público. Ela é combinada fora daqui.
Quem quiser acesso é direcionado ao LinkedIn do autor.

## Publicação

```
git add -A
git commit -m "mensagem"
git push origin master
```

O Pages republica sozinho em um ou dois minutos.
