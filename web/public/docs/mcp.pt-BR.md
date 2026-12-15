# Servidores MCP e integrações

O ARTEX participa do Model Context Protocol (MCP) em duas direções: **consumindo servidores MCP externos** nos agentes via **Sistema → MCP**, e **expondo o próprio ARTEX** para IDEs e clientes MCP via `artex-mcp-server`.

![Configuração de servidores MCP](/docs/images/{{locale}}/mcp.webp)

[Abrir MCP](/system/mcp "cta")

## 1. Consumindo servidores MCP nos agentes (`/system/mcp`)

Use **Sistema → MCP** para cadastrar servidores externos de ferramentas e conceder visibilidade por agente.

### Servidores remotos HTTP / SSE

1. Abra **Sistema → MCP** e clique em **Adicionar servidor MCP**.
2. Selecione o transporte HTTP/SSE, informe o endpoint privado Streamable HTTP do servidor e configure eventual token Bearer pelos campos de segredo do ARTEX.
3. Clique em **Atualizar** para descobrir as ferramentas e vincule o servidor aos agentes desejados (ou associe-o a uma [Habilidade](/help?topic=skills) para que as ferramentas só sejam desbloqueadas quando ela for carregada).

> [!WARNING]
> Destinos MCP em loopback são bloqueados por padrão. Definir `ARTEX_MCP_ALLOW_LOCAL=1` libera loopback para **todas** as conexões MCP do painel — ative somente de forma deliberada.

### Containers MCP stdio por tarefa (`ARTEX_SANDBOX=required`)

Com `ARTEX_SANDBOX=required`, o ARTEX não executa servidores MCP stdio localmente no painel. Cada servidor MCP stdio roda em um **container Docker dedicado por tarefa e nome de MCP**, controlado por um arquivo `mcp-profiles.json` gerenciado pelo administrador e montado somente leitura no `artex-runner`.

1. Construa ou baixe a imagem MCP no engine Docker do runner (o runner nunca faz pull sob demanda de imagens arbitrárias).
2. Crie um arquivo de perfis sob controle do administrador fora de qualquer workspace de tarefa, por exemplo `/srv/artex/mcp-profiles.json`:

```json
{
  "rea": {
    "image": "artex-mcp-rea:local",
    "command": "/usr/local/bin/rea-task",
    "args": ["mcp"],
    "env": {
      "REA_JADX_HEAP_MIB": "2048"
    },
    "memory_mib": 4096
  }
}
```

3. Monte o arquivo somente leitura no `artex-runner`, defina `ARTEX_MCP_PROFILES_FILE=/etc/artex/mcp-profiles.json` e recrie o runner.
4. Em **Sistema → MCP**, cadastre um servidor stdio com o **mesmo nome** (`rea`) e vincule-o aos agentes desejados.

Regras principais dos containers MCP stdio:

- **Perfil do runner tem precedência** — No modo sandbox, `image`, `command`, `args`, `env` e `memory_mib` do perfil no runner sobrescrevem os valores do formulário da UI; tarefas e LLMs não podem injetar opções Docker ou imagens.
- **Workspace compartilhado, rede isolada** — Tanto Bash quanto o container MCP enxergam o diretório da tarefa em `/workspace` (rootfs somente leitura, uid/gid `10001`, limite de 2 CPUs e 256 PIDs) e participam apenas da rede interna da tarefa atrás do proxy de saída com escopo.
- **Sem variáveis de segredo** — O campo `env` do perfil rejeita nomes de credenciais (`*_KEY`, `*_TOKEN`, `*_PASSWORD`, `*_SECRET`).
- **Descoberta vinculada à tarefa** — O botão global **Atualizar** não descobre ferramentas sem contexto de tarefa; a descoberta ocorre na primeira execução da tarefa. Pausar ou excluir a tarefa remove todos os containers MCP dela.

## 2. Expondo o ARTEX para IDEs (`artex-mcp-server`)

O binário `artex-mcp-server` expõe uma instância em execução do ARTEX via transporte MCP JSON-RPC 2.0 `stdio`, permitindo que IDEs e clientes MCP inspecionem tarefas, cobertura, achados, postura de saída (egress) e relatórios, ou iniciem tarefas e retestes pela API HTTP autenticada.

### Compilação e configuração

```bash
go build -trimpath -o artex-mcp-server ./cmd/artex-mcp-server
```

Configure duas variáveis de ambiente no seu cliente MCP:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `ARTEX_URL` | Sim | URL base `http://` ou `https://` do ARTEX (ex.: `http://127.0.0.1:8787`). Credenciais embutidas na URL são rejeitadas. |
| `ARTEX_TOKEN` | Recomendada | JWT Bearer do operador enviado em `Authorization: Bearer <token>`. Nunca é logado nem ecoado em erros. |

Exemplo de configuração de cliente MCP:

```json
{
  "mcpServers": {
    "artex": {
      "command": "/usr/local/bin/artex-mcp-server",
      "env": {
        "ARTEX_URL": "http://127.0.0.1:8787",
        "ARTEX_TOKEN": "<jwt-do-operador>"
      }
    }
  }
}
```

### Ferramentas expostas e fronteiras de segurança

- **Somente leitura** — `artex_health`, `artex_list_tasks`, `artex_get_task`, `artex_list_findings`, `artex_get_task_coverage`, `artex_get_task_frontier`, `artex_get_task_egress`, `artex_get_task_report`.
- **Ações do operador** — `artex_create_task`, `artex_start_finding_retest`.
- **Guardrails rígidos** — Aprovações do portão de destino e de interceptação de comandos **nunca** são expostas via MCP (permanecem exclusivas para humanos na Web UI). Redirecionamentos HTTP são recusados para evitar vazamento do token Bearer, `task_id`/`finding_id` exigem inteiros positivos e os payloads têm teto fixo (1 MiB na entrada JSON-RPC, 512 KiB na resposta HTTP).

Consulte [Sandbox e controle de saída](/help?topic=sandbox-egress) para ver como containers MCP herdam a política de saída da tarefa.

<!-- en-sha: e48cef8f -->
