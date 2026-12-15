# Chat

Use o **Chat** (**Visão geral → Chat**) para conversar diretamente com os agentes do ARTEX, conduzir investigações de forma interativa, anexar arquivos e fazer perguntas paralelas sem interromper uma resposta em andamento.

![Interface de Chat do ARTEX](/docs/images/{{locale}}/chat.webp)

[Abrir Chat](/chat "cta")

## Inicie e organize conversas

1. Abra **Visão geral → Chat** e escolha um agente (ou selecione uma conversa agrupada por agente na coluna esquerda).
2. Digite sua instrução e envie para iniciar um turno em streaming; o indicador ao vivo mostra quando o agente está em execução.
3. Clique em **Fixar** nas conversas importantes para mantê-las no topo da lista, ou recolha grupos de agentes que não estiver usando.
4. Anexe arquivos de referência (como especificações OpenAPI, notas de escopo ou logs sanitizados) pelo ícone de clipe antes de enviar.

> [!NOTE]
> O Chat lembra a última conversa aberta quando você navega para outra tela e retorna a `/chat`.

## Direcione agentes com menções e aprovações

- Digite `@` no campo de mensagem para referenciar entidades ou itens de contexto disponíveis no menu de menções.
- Quando uma chamada de ferramenta aciona uma regra de interceptação, um pedido de aprovação aparece na própria conversa para você **Aprovar** ou rejeitar sem sair do tópico.
- Use o botão de parar para interromper um turno em streaming caso o agente siga pelo caminho errado e envie uma instrução corretiva.

## Faça uma pergunta paralela com `/btw`

Quando o agente estiver no meio de um turno e você quiser tirar uma dúvida sem desviar nem cancelar a execução principal, use uma **Pergunta paralela**:

```text
/btw Quais endpoints você já testou até agora e algum retornou 403?
```

1. Comece a mensagem com `/btw ` (ou clique no botão **Pergunta paralela**).
2. Leia a resposta no painel de **Pergunta paralela** enquanto o agente principal conclui o turno sem interrupção.

> [!TIP]
> Use `/btw` para checar progresso, validar hipóteses ou preparar a próxima instrução enquanto uma varredura longa ou sequência de ferramentas está rodando.

## Quando usar Chat ou Tarefas

- Use **Chat** para análises pontuais, verificações rápidas, iteração de prompts ou condução interativa de um agente especialista.
- Use **Engajamentos → Tarefas** ([Abrir Tarefas](/function/tasks "cta")) para engajamentos completos com escopo formal, decomposição pelo Planner, workers paralelos, grafo de cobertura persistente e geração de relatórios.

## Guias relacionados

- [Agentes e Dreamer](/help?topic=agents-dreamer) — personalize personas de agentes e vínculos de modelos.
- [Tarefas](/help?topic=tasks) — execute engajamentos estruturados com escopo.
- [Notificações e chat bot](/help?topic=notifications-chat-bridge) — integre aprovações e atualizações com Slack, Telegram ou Discord.

<!-- en-sha: e10bc1d9 -->
