# Tarefas

Uma tarefa representa um engajamento autorizado: um escopo restrito, objetivos verificáveis opcionais e os agentes Planner e Worker que executam o teste dentro de sandboxes isolados.

![Tela de gerenciamento de Tarefas](/docs/images/{{locale}}/tasks.webp)

[Abrir Tarefas](/function/tasks "cta")

## Gerencie o ciclo de vida da tarefa

| Estado | Significado |
| --- | --- |
| Criada | A tarefa existe; o Planner ainda não iniciou. |
| Planejando | O Planner decompõe objetivos em intenções e monta o plano de execução. |
| Em execução | Workers executam intenções em sandboxes isolados. |
| Pausada / Bloqueada | Aguardando aprovação do operador, dependência com falha ou decisão do Planner. |
| Concluída | Estado terminal; pronta para geração de relatório. |

Use **Pausar** e **Retomar** na página de detalhes da tarefa a qualquer momento. Pausar interrompe novas execuções mantendo sessões, tráfego capturado e achados intactos. Adicionar ou editar um objetivo final verificável notifica o Planner e pode reativar uma tarefa concluída.

## Gerencie solicitações explícitas de `network_access`

Workers não alcançam hosts fora do **Escopo do teste** aprovado. Quando um agente descobre um host relacionado que precisa consultar, ele chama `network_access` para registrar a intenção sem resolver DNS nem abrir conexão:

```json
{
  "host": "api.example.com",
  "reason": "Inspect OAuth token endpoint referenced by login page"
}
```

A plataforma retorna um de três resultados:

- `in_scope` — já coberto pelo escopo aprovado da tarefa (verificações de runtime e regras do runner ainda se aplicam na conexão real).
- `approval_pending` — cria uma entrada pendente em **Escopo do teste**; o agente aguarda ou segue em trabalho independente em vez de ficar consultando em loop.
- `denied` — bloqueado por regra de bloqueio de ativo ou negação rígida do runner, mesmo com o target gate da tarefa desabilitado.

Para aprovar um host pendente:

1. Abra a tarefa e acesse **Visão geral → Escopo do teste**.
2. Adicione o domínio ou IP exato para promover a linha pendente a aprovada. A concessão vale para toda a tarefa, cobre todas as portas e inclui subdomínios.
3. O ARTEX atualiza o escopo aprovado antes dos próximos comandos de sandbox e conexões.

> [!WARNING]
> Revogar uma entrada de escopo vale para operações seguintes, não para conexões já abertas. Clique em **Pausar** na tarefa se precisar de interrupção imediata.

## Configure User-Agents personalizados de scanner (`task_user_agents`)

Em engajamentos nos quais SOC, equipe de IR ou operadores de WAF precisam correlacionar o tráfego autorizado nos logs, habilite um User-Agent estável do ARTEX por tarefa no `config.json`:

```json
{
  "task_user_agents": {
    "123": {
      "origins": ["https://shop.example.test"],
      "reference": "FS-17"
    },
    "456": {
      "origins": ["http://status.example.test:8080"]
    }
  }
}
```

- As chaves são IDs inteiros positivos de tarefas já existentes (sem zeros à esquerda). Reinicie o ARTEX após editar o `config.json`; entradas cujo ID de tarefa não exista na inicialização são ignoradas naquele processo.
- `origins` deve listar entradas exatas no formato `scheme://host[:port]` (sem curingas, caminhos, queries, fragmentos ou credenciais).
- `reference` é opcional (1–64 caracteres ASCII: letras, dígitos, `.`, `_` ou `-`). A tarefa `123` envia `ARTEX-Assessment/1.0 (engagement=FS-17)`; a tarefa `456` envia `ARTEX-Assessment/1.0`.
- A Fase 1 cobre requisições da ferramenta HTTP customizada do ARTEX (e mantém o rótulo apenas enquanto redirecionamentos permanecerem na origem inicial). Um cabeçalho `User-Agent` explícito na requisição tem precedência.

> [!IMPORTANT]
> Trate o User-Agent apenas como metadado de correlação — nunca o use sozinho como lista de permissão de WAF ou prova de autorização. Mantenha números confidenciais de chamados, credenciais e dados pessoais fora de `reference`.

## Correlacione tráfego do engajamento com logs de WAF

Compare offline o registro de execução exportado com os logs do receptor usando Python 3.9+:

```bash
python3 scripts/assessment_waf_check.py docs/examples/assessment-run.json docs/examples/assessment-waf-events.json
```

Passe `--check-required-ua` quando um programa exigir um User-Agent exato, ou `--task-manifest /caminho/para/manifest.json` (arquivo formato v3) para vincular eventos públicos `X-Request-ID` corroborados de volta a uma tarefa.

## Ajuste a concorrência de workers

Configure o número de workers simultâneos em **Administração → Configurações do sistema** ([Abrir Configurações do sistema](/system/settings "cta")). A configuração vale para tarefas iniciadas após a mudança: `1` serializa a execução; `2+` executa intenções em paralelo conforme os limites de taxa do seu provedor de LLM.

## Guias relacionados

- [Executar sua primeira tarefa](/help?topic=first-engagement) — passo a passo mínimo do escopo ao relatório.
- [Registros de aprovação](/help?topic=approval-records) — revise e audite decisões do operador.
- [Sandbox e controle de saída](/help?topic=sandbox-egress) — como funcionam o isolamento de contêineres e a mediação de proxy.

<!-- en-sha: e8f0f55b -->
