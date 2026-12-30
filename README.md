# Mireva Design & Sistemas

[Site da Mireva](https://mirevadesign.com.br/), empresa que desenvolve sites, sistemas e automações para negócios.

A página inicial parte de duas situações comuns. Quem precisa ser encontrado no Google pode comparar sites e ver exemplos de trabalhos. Quem já atende clientes, mas controla tudo em planilhas e mensagens, encontra exemplos de processos que podem virar um sistema.

![Apresentação da Mireva](img/mireva-social.png)

## O que já funciona

- **[Sites](sites.html)** apresenta formatos de página e ajuda a escolher o que faz sentido para cada empresa.
- **[Sistemas](sistemas.html)** mostra como organizar processos internos e automatizar tarefas.
- **[Mireva Ativa](projeto-20/index.html)** permite comparar as opções Essential e Essential Pro e conhecer as etapas de entrega.
- **Contato pelo WhatsApp** abre uma conversa com uma mensagem ligada ao serviço escolhido. Ao clicar em “Quero minha landing page”, por exemplo, o visitante já leva esse pedido para a conversa.

## Como é feito

| Parte | Onde fica |
|---|---|
| Conteúdo e navegação | [index.html](index.html) e páginas de cada serviço |
| Estilos da página inicial | [novo.css](novo.css) e [novo-fx.css](novo-fx.css) |
| Interações | [script.js](script.js) e [novo.js](novo.js) |
| Efeito em WebGL da Mireva Ativa | [hero-webgl.js](projeto-20/hero-webgl.js) |
| Descoberta das páginas | [sitemap.xml](sitemap.xml) e [robots.txt](robots.txt) |

O navegador recebe HTML, CSS e JavaScript diretamente. A Mireva Ativa tem folhas de estilo e scripts próprios em [projeto-20](projeto-20), o que permite alterar a campanha separadamente das páginas de serviços.

## Rodar

Com Python 3, execute na raiz do repositório.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Abra <http://127.0.0.1:8000>. Não há dependências para instalar nem etapa de compilação.

## Conferir

1. Em uma janela estreita, abra o menu e navegue entre Sites, Sistemas e Mireva Ativa.
2. Na Mireva Ativa, abra as duas opções e confira se cada uma leva à página correspondente.
3. Abra o contato de uma landing page e confira a mensagem sugerida no WhatsApp. Pode fechar sem enviar.

## Minha participação

Sou [Renato José](https://github.com/RenatoJose7), cofundador da Mireva. Trabalho na implementação e na evolução técnica das soluções digitais da empresa.
