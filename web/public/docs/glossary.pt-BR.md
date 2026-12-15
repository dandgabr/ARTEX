# Glossário

Terminologia canônica do ARTEX. Quando rótulos de interface ou outros documentos divergirem, esta referência prevalece.

## Arquitetura central e agentes

| Termo | Definição |
| --- | --- |
| **Tarefa (Task)** | Um engajamento autorizado de teste de penetração que reúne escopo, metas verificáveis opcionais, restrições e os agentes que o executam. |
| **Planner** | O agente que analisa a superfície de ataque descoberta, decide o que testar em seguida e sequencia **intenções** para os workers. |
| **Worker** | Agente de execução isolado em um contêiner sandbox que realiza uma intenção planejada por vez. |
| **Mainagent** | O agente coordenador dentro de uma tarefa que media mensagens de chat do operador e supervisiona a execução. |
| **Intenção (Intent)** | Unidade discreta de trabalho planejado produzida pelo Planner e atribuída a um Worker. |
| **Dreamer** | Agente de reflexão em segundo plano que revisa trajetórias concluídas e extrai lições reutilizáveis e melhorias metodológicas entre execuções. |
| **Habilidade (Skill)** | Playbook reutilizável de instruções (`skills/<name>/SKILL.md`) carregado pelos agentes para padronizar a metodologia de teste para tecnologias ou classes de vulnerabilidade específicas. |
| **MCP** | Model Context Protocol — protocolo aberto usado pelo ARTEX tanto para conectar servidores externos de ferramentas aos agentes quanto para expor recursos do ARTEX a IDEs externos via `artex-mcp-server`. |

## Guardrails, escopo e governança

| Termo | Definição |
| --- | --- |
| **Escopo (Scope)** | Conjunto autorizado de domínios, hosts, URLs e redes CIDR que os agentes podem testar em uma tarefa, junto com exclusões explícitas. |
| **Target Gate** | Ponto de controle de autorização aplicado antes que workers contatem um alvo ou expandam além das fronteiras pré-aprovadas, podendo exigir confirmação do operador. |
| **Regra de interceptação (Interception Rule)** | Regra de política priorizada (**Permitir**, **Bloquear** ou **Perguntar**) que avalia nome da ferramenta, `tool_input` JSON, expressão regular Go RE2 ou prefixo `argv` do Bash antes da execução. |
| **Registro de aprovação (Approval Record)** | Item auditável de fila e log de decisão criado sempre que uma Regra de interceptação, o modelo avaliador de fallback ou o Target Gate analisa ou pausa uma ação. |
| **Proxy de egresso (Egress Proxy)** | Mediador auditado de rede de saída que aplica listas de permissão derivadas do escopo para workers em sandbox e, opcionalmente, encadeia para um proxy global upstream. |
| **Sandbox** | Envelope de isolamento em contêiner (`ARTEX_SANDBOX=required`) que confina a execução dos workers e impede acesso direto não mediado à rede. |
| **Perfil de ruído (Noise profile)** | Configuração que controla quão agressiva ou discreta pode ser a varredura automatizada. |

## Evidências, tráfego e relatórios

| Termo | Definição |
| --- | --- |
| **Achado (Finding)** | Vulnerabilidade ou fraqueza de segurança confirmada e respaldada por evidências durante uma tarefa, classificada por severidade e classe de vulnerabilidade. |
| **Evidência (Evidence)** | Prova literal e verificável — como uma troca HTTP de requisição/resposta capturada ou saída gravada de ferramenta — vinculada a um Achado ou fato. |
| **Proveniência (Provenance)** | Cadeia verificável que liga um Achado, fato ou prova de meta diretamente à execução exata da ferramenta, ao registro de tráfego capturado e ao turno do agente que o originou. |
| **Reteste (Retest)** | Reexecução da prova de um Achado contra o alvo para coletar evidência atualizada e verificar se a correção foi eficaz. |
| **HAR** | HTTP Archive (HAR 1.2) — formato JSON padrão exportado em **Operações → Tráfego** contendo requisições, respostas, cabeçalhos e tempos HTTP capturados. |
| **Tamper Hook** | Gancho exclusivo de operador para mutação HTTP em tempo real (`ARTEX_TAMPER_HOOKS_ENABLED`) que modifica programaticamente requisições ou respostas ao atravessarem o proxy de gravação. |
| **Relatório (Report)** | Entregável gerado a partir dos achados confirmados e suas evidências vinculadas; marcado como **Desatualizado** sempre que as evidências subjacentes mudarem após a geração. |

## Tópicos relacionados

- Comece seu primeiro engajamento em [Boas-vindas e primeiro acesso](/help?topic=getting-started).
- Entenda tarefas, escopo e ciclo de vida em [Tarefas](/help?topic=tasks).
- Veja como funcionam vinculação de evidências e retestes em [Achados](/help?topic=findings).

<!-- en-sha: 33ca22bb -->
