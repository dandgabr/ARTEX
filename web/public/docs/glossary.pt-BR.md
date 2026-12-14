# Glossário

Terminologia canônica do ARTEX. Se rótulos de interface e documentações divergirem desta tabela, esta tabela prevalece; proponha uma correção em vez de divergir localmente.

Os termos técnicos em inglês (task, scope, worker, sandbox…) são mantidos em inglês — são nomes operacionais usados na interface e nos logs; a tradução aparece entre parênteses na primeira ocorrência nas documentações.

| Termo | Significado |
| --- | --- |
| Tarefa (task) | Um engajamento autorizado: escopo, metas e os agentes que o executam. |
| Escopo (scope) | O conjunto de domínios, hosts e redes que os agentes podem tocar, mais exclusões explícitas. |
| Intenção (intent) | Uma unidade de trabalho planejada, produzida pelo planner para os workers. |
| Planner | O agente que decide o que testar em seguida e ordena as intenções. |
| Worker | O agente/container isolado que executa uma intenção por vez. |
| Mainagent | O agente que coordena a execução dos workers dentro de uma tarefa. |
| Achado (finding) | Um resultado de segurança confirmado e com evidência. |
| Evidência (evidence) | Prova verbatim (saída de ferramenta ou troca HTTP) vinculada ao tráfego capturado. |
| Severidade | Crítica, Alta, Média, Baixa ou info — a prioridade de um achado para o operador. |
| Classe de vulnerabilidade | A categoria técnica de um achado (SQL Injection, Stored XSS, …). |
| Reteste | Re-executar a prova de um achado para coletar evidência nova. |
| Relatório (report) | A entrega em markdown gerada a partir dos achados confirmados. |
| Desatualizado (stale) | Estado de um relatório cuja evidência citada mudou após a geração. |
| Aprovação (approval) | Autorização do operador exigida antes que uma ação sinalizada execute. |
| Egress / egress guard | A saída de rede auditada dos workers; lista de permissões derivada do escopo. |
| Sandbox | O envelope de isolamento em que as tarefas rodam (`ARTEX_SANDBOX=required`). |
| Sessão (session) | Uma conversa de LLM registrada (planner/worker) dentro de uma tarefa. |
| Habilidade (skill) | Um documento de instrução que o agente lê (`skills/<nome>/SKILL.md`). |
| Ferramenta personalizada (custom tool) | Um comando que o sandbox pode executar, declarado aos workers. |
| MCP | Model Context Protocol; provedores de ferramentas externos conectados por ele. |
| Perfil (LLM) | Um endpoint de modelo configurado usado pelos agentes (provedor, chave, modelo). |
| Perfil de ruído (noise profile) | A configuração que limita quão agressivo um agente pode ser. |
| Grafo de cobertura | O grafo de exploração dos ativos descobertos numa tarefa. |
| Lacunas de cobertura | O que não foi testado durante uma tarefa, e por quê. |
| Tráfego (traffic) | A atividade HTTP capturada dos agentes, disponível na aba Tráfego. |
