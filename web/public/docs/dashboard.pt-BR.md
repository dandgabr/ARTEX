# Painel

Use o **Painel** (**Visão geral → Painel**) para acompanhar engajamentos ativos, consumo de tokens, ativos descobertos, saúde do tráfego HTTP e status operacional em uma única tela.

![Métricas e telemetria do Painel do ARTEX](/docs/images/{{locale}}/dashboard.webp)

[Abrir Painel](/dashboard "cta")

## Acompanhe a postura em tempo real

A faixa superior de resumo mostra o estado imediato do console:

- **Tarefas ativas** — quantos engajamentos estão em planejamento ou execução, com acesso direto a cada tarefa.
- **Nós de ativos** — total de domínios raiz, subdomínios, IPs, aplicações, serviços e endpoints descobertos.
- **Trocas de tráfego** — quantidade de requisições e respostas HTTP gravadas pelo proxy.
- **Uso de tokens** — volume de tokens de entrada, saída e leitura de cache entre tarefas, além da tendência diária.

> [!TIP]
> Se **Uso de tokens** subir rápido enquanto **Tarefas ativas** não avança, abra as sessões da tarefa em execução e verifique falhas repetidas de ferramentas ou uma janela de contexto local pequena demais.

## Inspecione achados e atividade de tarefas

Use os painéis intermediários para priorizar sua atenção:

1. Verifique a distribuição de **Achados** por gravidade (**Crítico**, **Alto**, **Médio**, **Baixo** e informativo) e vá direto aos itens críticos em [Achados](/function/findings).
2. Revise a lista de **Tarefas** para identificar execuções aguardando aprovação, tarefas pausadas ou engajamentos concluídos prontos para relatório.
3. Confira a **Distribuição de ativos** para validar se a descoberta corresponde à superfície de ataque esperada no escopo.

## Monitore tráfego e status do sistema

Os painéis inferiores expõem a saúde operacional sem sair da visão geral:

- **Códigos de status do tráfego** e **Requisições recentes** — detecte picos de `403`/`429` (bloqueio de WAF ou rate limiting) ou respostas `5xx` nos alvos.
- **Status do sistema** — confirme o estado da **Captura de tráfego** e qual **Modelo ativo** está atendendo aos agentes.

> [!NOTE]
> As métricas do Painel são atualizadas automaticamente enquanto a aba do navegador está visível. Acesse **Administração → Logs** ([Abrir Logs](/system/logs "cta")) quando precisar de rastros de erro em nível de contêiner.

## Guias relacionados

- [Tarefas](/help?topic=tasks) — controle ciclo de vida, concorrência e escopo.
- [Achados](/help?topic=findings) — faça triagem e validação das vulnerabilidades exibidas no resumo.
- [Logs, telemetria e configurações do sistema](/help?topic=logs-settings) — ajuste a concorrência de workers e inspecione logs.

<!-- en-sha: ac16d05d -->
