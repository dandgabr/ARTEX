# Tours e ajuda de campo

Três camadas de ajuda dentro do app, todas no idioma da interface:

- **Tours guiados por página** — o `?` discreto no cabeçalho de uma página roda um passo a passo curto (driver.js) das áreas principais daquela tela (criação de tarefa, perfis de LLM, concorrência de workers, achados, ativos e mais). Oferecido uma vez no primeiro login; reexecutável a qualquer momento pela Central de Ajuda ou pelo cabeçalho da página.
- **Ajuda de campo (`?` ao lado do rótulo)** — um popover explicando o que o campo faz, o que se espera e o que acontece depois. Campos sem entrada não renderizam nada (fail-open).
- **Documentação** — esta Central de Ajuda, um tópico por família de tela, com capturas de tela.

## Atalhos de teclado no editor de Markdown

`Ctrl+B` negrito, `Ctrl+I` itálico, `Ctrl+K` link; `Ctrl+Shift+P` alterna Edição / Dividido / Visualizar.

## Por que as traduções podem ficar atrás

A fonte em inglês é a verdade; as traduções carregam um marker `en-sha` oculto que sinaliza drift quando o inglês muda. Traduções auxiliadas por máquina são marcadas como pendentes de revisão nativa no repositório.

<!-- en-sha: b24de40e -->
