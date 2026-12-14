# Configuração do sistema

Tudo o que faz o ARTEX funcionar fica em **Sistema**: perfis de LLM, agentes, habilidades, ferramentas, servidores MCP, regras de interceptação, notificações e configurações.

## Perfis de LLM (Sistema → LLM)

- Um **perfil** é um endpoint de modelo configurado: provedor, URL base, chave de API e nome do modelo. O ARTEX é independente de modelo — Anthropic, endpoints compatíveis com OpenAI e servidores Ollama locais funcionam.
- O **perfil ativo** atende o planner e os workers; perfis de fallback assumem automaticamente quando o principal está insalubre (circuit breaker e health check por perfil).
- Uso e latência de cada chamada ficam registrados em **Operações → Gravação de LLM** — use isso para ajustar qual perfil atende qual agente.

## Agentes (Sistema → Agente)

- Os agentes vinculam papéis a perfis: o **planner** decide o que testar em seguida, os **workers** executam as intenções, e agentes utilitários cuidam de resumos e perguntas laterais.
- Cada agente tem configuração editável de prompt/política, regras de aprovação, orçamentos de tokens e turnos, e um perfil de ruído que limita o comportamento agressivo.
- Mudanças de agente valem para as tarefas iniciadas depois.

## Habilidades (Sistema → Habilidade)

- Habilidades (skills) são **documentos de instrução que o agente lê** (`skills/<nome>/SKILL.md`) — ensinam ao agente como abordar uma classe de alvo ou técnica. São carregadas do disco no início da tarefa.
- A página de habilidades mostra estatísticas de uso (chamadas, último uso) e o conteúdo da habilidade. Habilidades são escritas em inglês: são instruções para o agente, e traduzi-las no disco mudaria o comportamento do agente.
- Use habilidades para codificar a sua metodologia — ferramentas internas, regras da casa, playbooks por tipo de alvo.

## Ferramentas e MCP (Sistema → Ferramentas, Sistema → MCP)

- **Ferramentas personalizadas** estendem o que os workers podem chamar: uma ferramenta é um comando que o sandbox pode executar, com uma interface declarada.
- **Servidores MCP** conectam provedores de ferramentas externos via Model Context Protocol; configure transporte e autenticação por servidor.
- Ambos aparecem em *Operações → Execução da ferramenta* com logs de execução ao vivo.

## Interceptação (Sistema → Regras de interceptação)

- Regras de interceptação moldam o tráfego que passa pelo proxy: regras de reescrita de requisição/resposta, tamper hooks e políticas de interceptação de ativos.
- A Interceptação de ativos controla com quais ativos descobertos os agentes podem interagir; entradas aprovadas ampliam o egress do worker.

## Notificações (Sistema → Notificações)

- Configure canais (webhooks, chat bridges) e regras para eventos de tarefa: tarefa concluída, aprovação solicitada, achado confirmado a partir de uma severidade mínima.

## Configurações do sistema (Sistema → Configurações do sistema)

- **Concorrência de workers** — quantos agentes rodam em paralelo (veja [Tarefas](/help?topic=tasks)).
- Chaves de API externas e opções de armazenamento (armazenamento local ou de objetos para os arquivos de tarefa).
- Opções de retenção e limpeza de dados de tarefa e gravações.
