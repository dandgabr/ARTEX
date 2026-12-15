# Perfis de LLM e modelos locais

Configure provedores de modelo, pools de failover e limites por perfil em **Sistema → LLM**, e valide os quatro ajustes obrigatórios para que modelos locais concluam tarefas por prova.

![Configuração de perfis de LLM](/docs/images/{{locale}}/llm.webp)

[Abrir LLM](/system/llm "cta")

## Criando e alternando perfis

1. Abra **Sistema → LLM** e adicione um perfil para Anthropic, um endpoint compatível com OpenAI ou um servidor local (`llama-server`, vLLM, Ollama, LM Studio).
2. Informe **Base URL**, **API key** (se exigida pelo endpoint) e o identificador do **Modelo**.
3. Defina **Janela de contexto (K)** com a capacidade útil do modelo em milhares de tokens (um pouco abaixo da janela servida pelo servidor). Deixe o limite máximo de saída em `0` para usar o padrão do servidor, ou aumente-o se um modelo de raciocínio estiver sendo truncado no meio do pensamento.
4. Clique em **Testar conexão** para confirmar que o endpoint responde antes de ativar o perfil.
5. Ative o perfil globalmente ou vincule-o a um agente específico em [Agentes e Dreamer](/help?topic=agents-dreamer).

> [!TIP]
> Reserve perfis de fronteira mais caros para um único agente (como o planner) marcando o perfil para nunca ser usado como destino de failover. Assim, outros agentes não consomem a cota dele quando seus provedores falham.

## Pools de failover e rotação de workers

Em **Pool de LLM · Failover**, o ARTEX oferece duas estratégias multi-perfil:

- **Failover ordenado** — Os workers compartilham o perfil atual e trocam para o próximo perfil saudável após esgotamento de cota ou falhas repetidas do provedor.
- **Rotação de trabalhadores multi-LLM** — Distribui workers simultâneos entre os perfis saudáveis para diluir limites de taxa (rate limits).

Execute **Testar conexão** em todos os perfis do pool para que o failover nunca caia em um endpoint sem validação.

## Checklist: 4 bloqueios silenciosos em modelos locais

O ARTEX fecha metas de tarefa por prova: `prove_goal` só aceita um achado ou fato respaldado por evidência verificada. Em modelos hospedados de fronteira, os padrões costumam funcionar, mas em modelos auto-hospedados quatro ajustes falham **sem mensagem de erro** — os achados aparecem, as metas continuam abertas e a tarefa termina por timeout.

Verifique os quatro itens antes de iniciar seu primeiro engajamento com modelo local:

- [ ] **1. Captura de tráfego (`traffic_capture`) ativada** — `prove_goal` só fecha uma meta com um achado HTTP quando existe tráfego capturado verificado vinculado a ele. A captura vem desativada por padrão; ative-a em [Configurações do sistema](/system/settings "cta") (`traffic_capture`).
- [ ] **2. Vinculação automática de tráfego do agente (`agent_traffic_binding`) ativada** — Quando desativada (padrão), o agente nem enxerga a ferramenta de vinculação nem os campos de tráfego em `report_finding`, impedindo que achados web anexem a troca `proof`. Ative **Vinculação automática de tráfego do agente** em **Sistema → Configurações do sistema** (consome tokens adicionais).
- [ ] **3. Janela de contexto (`context_window_k`) configurada explicitamente** — Deixar `context_window_k = 0` faz o ARTEX assumir uma janela de **200K** para compactação. Um modelo local servido com 128K ou menos estoura o contexto antes de a compactação disparar. Defina **Janela de contexto (K)** um pouco abaixo da janela servida (por exemplo, `120` para um contexto de 128K).
- [ ] **4. Slots paralelos suficientes no servidor do modelo** — O ARTEX faz cerca de `workers + 3` chamadas concorrentes ao modelo (workers mais planner e agente principal). Com poucos slots, as requisições enfileiram até que as intenções estourem o tempo limite. Para 2 workers, configure pelo menos **5 slots paralelos**.

```bash
# Exemplo: llama-server com 5 slots paralelos e contexto de 128K por slot
llama-server \
  --model /models/seu-modelo.gguf \
  --host 0.0.0.0 --port 8080 \
  --parallel 5 \
  --ctx-size 655360
```

> [!WARNING]
> Instruções apenas no prompt (pedindo a um modelo local menor para vincular tráfego ou preencher confiança) não são confiáveis. Aplique os quatro ajustes acima na plataforma e no servidor do modelo.

## Verificando uma execução com modelo local

Não confie apenas no status final da tarefa:

| Sintoma | Causa provável |
| --- | --- |
| Achados registrados, `prove_goal` segue recusando e metas ficam abertas até o timeout | `traffic_capture` ou `agent_traffic_binding` desativados |
| Erros de estouro de contexto ou travamentos longos após muitos turnos | `context_window_k` deixado em `0` em um modelo com janela menor |
| Intenções estouram o tempo limite enquanto o servidor mostra requisições em fila | Poucos slots paralelos para `workers + 3` chamadas concorrentes |

Confira as metas e o histórico de atividades da tarefa: cada meta cumprida deve citar o achado ou fato que a comprovou, e achados web devem ter tráfego vinculado com o papel `proof`. Consulte [Solução de problemas](/help?topic=troubleshooting) se as chamadas ao provedor continuarem falhando.

<!-- en-sha: d6641065 -->
