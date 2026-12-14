# Tarefas

Uma tarefa (task) é um engajamento autorizado: um escopo, metas opcionais e os agentes que planejam e executam o teste.

## Ciclo de vida

Uma tarefa passa por estes estados:

| Estado | Significado |
| --- | --- |
| Criada | A tarefa existe; o planejador ainda não começou. |
| Planejando | O planner quebra as metas em intenções e monta o primeiro plano de execução. |
| Executando | Workers executam intenções em sandboxes isolados. |
| Pausada / Bloqueada | Aguardando sua aprovação, uma dependência que falhou ou uma decisão do planner. |
| Concluída | Estado final; o relatório pode ser gerado. |

Você pode pausar e retomar uma tarefa na página de detalhes a qualquer momento. Pausar interrompe a execução nova, mas preserva sessões, tráfego e achados intactos.

## Escopo e metas

- **Escopo** define o que os agentes podem tocar: domínios, hosts, redes e exclusões explícitas. Somente entradas de escopo aprovadas concedem saída (egress) ao worker — qualquer coisa fora é bloqueada pelo egress guard.
- **Metas finais verificáveis** são os resultados que você quer ver provados. Adicionar ou editar uma meta notifica o planner e pode reativar uma tarefa concluída.
- Mantenha o escopo enxuto: um escopo estreito e bem definido produz testes mais bem direcionados e menos intenções bloqueadas.

## Aprovações (humano no circuito)

Ações destrutivas ou de alto impacto podem exigir sua aprovação antes da execução:

- Pedidos aparecem na página de detalhes da tarefa e em **Sistema → Registros de aprovação**.
- Você pode pré-aprovar classes de ação (por exemplo, liberar todos os scans `nuclei`) para reduzir interrupções — configure em *Sistema → Regras de interceptação* / políticas de aprovação por agente.
- Uma aprovação pendente pausa a intenção afetada, não necessariamente a tarefa inteira.

## Sandbox e isolamento de rede

As tarefas rodam em containers worker por tarefa:

- `ARTEX_SANDBOX=required` exige o autoteste de isolamento; um worker que não conseguir provar o isolamento se recusa a rodar.
- Workers não têm acesso direto à internet. A saída passa por um proxy auditado cuja lista de permissões deriva do escopo da tarefa; toda requisição fica registrada na auditoria de egress.
- O tráfego das tarefas é capturado para que os achados vinculem evidência a requisições HTTP concretas.

## Acompanhando uma tarefa

A página de detalhes da tarefa tem abas para:

- **Sessões** — sessões de LLM do planner/workers ao vivo.
- **Grafo de cobertura** — o grafo de exploração dos ativos descobertos.
- **Achados** — achados confirmados conforme aparecem.
- **Tráfego** — tudo o que os agentes enviaram.
- **Relatório** — o relatório gerado (quando disponível).

## Concorrência de workers

A contagem de workers simultâneos fica em **Sistema → Configurações do sistema** e vale para as tarefas iniciadas depois da mudança. Com **1**, o trabalho dos agentes é serializado; com **2 ou mais**, o planner explora em paralelo. Workers consomem tokens de LLM — dimensione conforme os limites de rate do seu provedor.
