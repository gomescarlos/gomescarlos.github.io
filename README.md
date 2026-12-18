# Portfólio — Carlos Henrique Gomes (homepage)

Site estático, sem build e sem dependências externas (fontes self-hosted).
Basta subir a pasta inteira em qualquer hospedagem.

## Estrutura
```
index.html                             homepage
case-agente-ia-no-chatbot.html         case: Agente de IA no Chatbot
case-seguro-prestamista.html           case: Seguro Prestamista
case-cartao-sofisa.html                case: Cartão Sofisa Direto
assets/site.css                        estilos compartilhados (tokens, header, cards)
assets/case.css                        estilos específicos das páginas de case
assets/site.js                         scroll reveal, carrossel, copiar contato, menu
curriculo-carlos-henrique-gomes.pdf    currículo baixado pelos botões "Currículo"
img/                                   fotos, thumbnails dos projetos e logos
font/                                  Roboto e Roboto Condensed (.woff2)
```

## Criar uma nova página de case
Duplique `case-agente-ia-no-chatbot.html`, troque o conteúdo e o `<title>`/metas,
e ligue o card correspondente na home (troque `href="#"` pelo nome do arquivo e
remova `data-soon`). Os blocos reutilizáveis estão em `assets/case.css`:
`.cards`, `.ticks`, `.quotes`, `.cause`, `.path`, `.horizons`, `.outcomes`,
`.pillars`, `.panel-dark`, `.pullquote`, `.stats`, `.numsteps`, `.shot`,
`.bench` (tabela comparativa) e `.task` (resultados de teste).

## O que já está configurado
- LinkedIn: linkedin.com/in/gomescarlosdesigner
- Instagram: instagram.com/gomescarlos
- Botões de email e telefone copiam o contato para a área de transferência,
  com feedback visual no próprio botão
- Botões "Currículo" baixam o PDF da raiz
- Carrossel com 5 fotos, troca automática a cada 3s (pausa no hover)
- Transições de entrada ao rolar a página

## Como publicar
**Netlify Drop** (mais rápido): acesse app.netlify.com/drop e arraste a pasta.
**Vercel**: `npx vercel --prod` dentro da pasta.
**GitHub Pages**: suba a pasta num repositório e ative Pages em Settings > Pages.
**Hospedagem própria**: envie a pasta por FTP para a raiz do domínio.

Para domínio próprio, aponte o DNS conforme a documentação do serviço escolhido.

## Manutenção

**Trocar o currículo:** substitua o arquivo `curriculo-carlos-henrique-gomes.pdf`
mantendo o mesmo nome.

**Trocar as fotos do carrossel:** substitua `img/foto-1.jpg` a `img/foto-5.jpg`.
Para mudar a quantidade, adicione/remova a tag `<img>` dentro de `.contact-photo`
e o `<button>` correspondente dentro de `.dots` — o JS se adapta sozinho.
Para mudar o intervalo, procure por `3000` no script (valor em milissegundos).

**Ligar os cards de projeto:** troque `href="#"` pela URL do case e remova o
atributo `data-soon`.

**Data de atualização:** o texto "Última atualização em 00/00/00" está literal,
como no Figma. Edite direto no HTML.

> Observação: dentro do preview do Claude o download do PDF é bloqueado pelo
> sandbox. Em qualquer hospedagem real o botão baixa o arquivo normalmente.
