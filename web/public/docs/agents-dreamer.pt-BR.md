# Agentes e Dreamer

Personalize personas de planner e worker, vincule modelos, ferramentas, habilidades e servidores MCP em **Sistema → Agente**, e habilite opcionalmente a consolidação em segundo plano do **Dreamer** por tarefa.

![Configuração de agentes](/docs/images/{{locale}}/agents.webp)

[Abrir Agente](/system/agents "cta")

## Configurando agentes

Cada entrada em **Sistema → Agente** controla um papel específico no engajamento (como planner, worker ou agentes especializados):

1. Selecione um agente na **Lista de agentes** ou crie um novo.
2. **Vínculo de modelo** — Deixe em **Seguir perfil ativo** para herdar o perfil LLM da tarefa ou global, ou fixe um perfil dedicado de [Perfis de LLM e modelos locais](/help?topic=llm-profiles).
3. **Visibilidade de ferramentas embutidas, Skills e MCP** — Marque as ferramentas embutidas, [Habilidades](/help?topic=skills) e [servidores MCP](/help?topic=mcp) que este agente pode enxergar. Ferramentas vinculadas a uma skill permanecem ocultas até que essa skill seja carregada.
4. **Prompt de sistema e política de aprovação** — Ajuste as instruções da persona e defina como as chamadas de ferramenta interagem com [Regras de interceptação](/help?topic=interception-rules) e aprovação humana.

> [!NOTE]
> Alterações de modelo e visibilidade passam a valer em novas execuções e sessões. Workers já em execução mantêm o snapshot de configuração com o qual foram iniciados.

## Consolidação em segundo plano com Dreamer

O **Dreamer** é uma passagem opcional em segundo plano, configurada por tarefa, que revisa a atividade recente e promove observações perdidas ou próximas pistas para o grafo de exploração da tarefa. Ele vem **desligado por padrão**.

### Como o Dreamer funciona

- **Cadência e limites** — Um worker sequencial por servidor verifica uma vez por minuto quais tarefas estão iniciadas, em execução, não pausadas e fora de fila. Um lease no PostgreSQL impede processamento duplicado entre servidores. Cada tarefa aguarda no mínimo **5 minutos** entre passagens, com teto de **48 tentativas por dia de banco** (reiniciar ou alternar a chave não zera o orçamento diário).
- **Entrada limitada e higienizada** — Cada passagem lê até **20** registros de atividade ainda não processados e até **4** fatos recentes, removendo credenciais armazenadas da tarefa e padrões comuns de segredos antes de chamar o modelo. Falha na leitura de credenciais interrompe a passagem em modo fail-closed.
- **Sem ferramentas e contabilização isolada** — O Dreamer envia uma única conclusão sem ferramentas (prazo de 2 minutos, limite de 4096 tokens de saída) usando o perfil LLM salvo na tarefa (ou o perfil global quando a tarefa não tem um), sem failover automático. O consumo de tokens é registrado em um ledger separado do Dreamer.
- **Escrita de candidatos (write-back)** — Ao publicar um lote, cada candidato é promovido atomicamente para o grafo de exploração com `origin: dreamer` e prioridade `5`:

| Tipo de candidato | Escrita no grafo de exploração |
| --- | --- |
| `candidate_fact` | Nó de fato (`inferred` / `unverified`) com citações de evidência |
| `relation` | Nó de fato ligando `from_fact_id` e `to_fact_id` |
| `advice` | Nó de intenção em aberto ligado ao fato de origem da tarefa |

> [!WARNING]
> Ao ativar o Dreamer, ele adiciona fatos não verificados e intenções em aberto na tarefa **sem pedir aprovação por candidato**. Esses nós aparecem em `graph_overview` e `list_facts` e podem influenciar os próximos passos do planner e dos workers.

### Ativando ou desativando o Dreamer em uma tarefa

Abra uma tarefa em [Tarefas](/function/tasks "cta") e acesse a aba do Dreamer:

1. Ative **Ativar Dreamer para esta tarefa** e salve. Apenas abrir a aba lê o estado atual sem alterar nada.
2. Clique em **Recarregar** a qualquer momento para atualizar tentativas diárias, totais de tokens (`entrada` / `saída`), última conclusão e lotes de **Candidatos do Dreamer**.
3. Desative a chave e salve para interromper novas inclusões. Desligar o Dreamer invalida o lease ativo e mantém os candidatos, fatos e intenções já existentes.

As configurações do Dreamer também expõem um endpoint REST autenticado com controle de concorrência otimista (`revision`):

```bash
# Ler configuração atual e revision
curl -sS -H "Authorization: Bearer $ARTEX_TOKEN" \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"

# Ativar o Dreamer usando a revision retornada acima
curl -sS -X PUT -H "Authorization: Bearer $ARTEX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true,"revision":"0"}' \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"
```

Uma `revision` desatualizada retorna HTTP `409` para que edições simultâneas não se sobrescrevam silenciosamente. Pausar ou parar a tarefa cancela qualquer passagem do Dreamer em andamento.

<!-- en-sha: 3aa003ba -->
