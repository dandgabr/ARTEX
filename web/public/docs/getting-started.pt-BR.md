# Boas-vindas e primeiro acesso

O ARTEX é um console autônomo de testes de intrusão orientado por LLM que executa workers isolados sob controles rígidos de escopo e saída de rede. Este tutorial guia você no primeiro login e mostra como a interface está organizada.

![Visão geral do Painel do ARTEX](/docs/images/{{locale}}/dashboard.webp)

## 1. Obtenha o token de configuração único

Em uma instalação nova, o ARTEX gera um **Token de configuração** de uso único na inicialização.

1. Abra a URL do ARTEX no navegador (em instalações locais, `http://localhost:8787`).
2. Leia o token nos logs do servidor:

```bash
docker compose logs artex | grep "Setup token"
```

3. Informe **usuário**, **senha** e o **Token de configuração** na tela inicial e faça login.

> [!NOTE]
> O token de configuração é exigido apenas uma vez para criar a conta inicial de operador. Os acessos seguintes usam seu usuário e senha.

## 2. Conheça as seis áreas do console

A barra lateral organiza o ARTEX em seis áreas operacionais:

- **Visão geral** — [Painel](/dashboard) para acompanhar a postura do sistema ao vivo e [Chat](/chat) para conduzir agentes de forma interativa.
- **Engajamentos** — [Tarefas](/function/tasks), [Achados](/function/findings), [Ativos](/function/assets), [Sincronização de ativos](/function/sync) e [Espaço de trabalho](/function/workspace).
- **Evidência** — [Tráfego](/function/traffic), [Browser](/function/browser), [Execução da ferramenta](/function/commands) e [Gravação de LLM](/function/llm-records).
- **IA e ferramentas** — [LLM](/system/llm), [Agente](/system/agents), [Habilidade](/system/skills), [Ferramentas](/system/tools) e [MCP](/system/mcp).
- **Salvaguardas** — [Regras de interceptação](/system/intercept), [Interceptação de ativos](/system/intercept/assets) e [Registros de aprovação](/system/intercept/approvals).
- **Administração** — [Notificações](/system/notify), [Chat bot](/system/chat-bridge), [Logs](/system/logs) e [Configurações do sistema](/system/settings).

## 3. Entenda a fronteira de segurança

Cada tarefa executa dentro de um contêiner worker isolado sem acesso irrestrito à internet. As requisições de saída passam por um proxy auditado que só permite hosts presentes no escopo aprovado da tarefa. Veja [Sandbox e controle de saída](/help?topic=sandbox-egress) para entender o isolamento e os bloqueios de escopo.

> [!WARNING]
> Execute tarefas apenas contra sistemas que você tem autorização explícita para testar. Mantenha o escopo de cada tarefa restrito a domínios, hosts e redes aprovados.

## Próximos passos

1. Conecte um provedor de modelo em [Configurar seu primeiro LLM](/help?topic=quick-setup-llm).
2. Inicie e conclua um engajamento em [Executar sua primeira tarefa](/help?topic=first-engagement).

[Abrir Painel](/dashboard "cta")

<!-- en-sha: cff0b0f4 -->
