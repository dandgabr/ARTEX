# Execução de ferramentas e gravação de LLM

Use **Funções → Execução da ferramenta** para auditar cada ferramenta e comando shell executado pelos agentes, e **Funções → Gravação de LLM** para capturar e inspecionar transcrições brutas de prompts e respostas do modelo ao depurar o comportamento dos agentes.

## Audite execuções de ferramentas

Abra [Execução da ferramenta](/function/commands "cta") para revisar o histórico cronológico de todas as chamadas de ferramentas executadas nas tarefas.

![Tabela de Execução da ferramenta com filtro de tarefa, barra de busca e estatísticas de chamadas](/docs/images/{{locale}}/commands.webp)

### Filtre e inspecione execuções

- Filtre por **Tarefa** ou digite uma palavra-chave na busca para localizar nomes de ferramentas, comandos shell ou argumentos JSON.
- Para chamadas Bash, o ARTEX desempacota `{"command":"..."}` e exibe o comando diretamente na tabela; outras ferramentas mostram os argumentos em JSON formatado.
- Clique em qualquer linha (`?command=` rastreia o painel aberto no histórico do navegador) para inspecionar a entrada completa, saída stdout/stderr, código de saída, duração e carimbos de data/hora.

### Analise estatísticas de chamadas

Clique em **Estatísticas de chamadas** para abrir o diálogo **Ranking de chamadas** referente ao conjunto filtrado atual. Use-o para identificar ferramentas ruidosas, falhas repetidas ou picos de erro antes de ajustar vinculações em [Ferramentas e Ghidra](/help?topic=tools-ghidra) ou [Regras de interceptação](/help?topic=interception-rules).

## Grave e inspecione trocas de LLM

Abra [Gravação de LLM](/function/llm-records "cta") para inspecionar payloads completos de requisição e resposta do modelo, contagem de tokens e latência por turno.

![Interruptor de Gravação de LLM, barra de filtros e inspetor de prompt e resposta](/docs/images/{{locale}}/llm-records.webp)

> [!IMPORTANT]
> **A Gravação de LLM vem desativada por padrão** (`settings.llm_record`). Enquanto estiver desligada, o backend não registra nenhum payload de prompt/resposta. Ative o interruptor na página antes de iniciar a execução que deseja rastrear.

### Filtre, inspecione e limpe transcrições

1. Ative a **Gravação de LLM** para começar a capturar turnos dos agentes planejador, worker e chat.
2. Restrinja os registros por **Tarefa**, **Sessão** ou **Modelo** para isolar um ciclo de raciocínio específico.
3. Clique em um registro (`?record=` rastreia a seleção) para inspecionar a requisição JSON formatada, a resposta do modelo, chamadas de ferramentas, latência e consumo de tokens; use os botões de cópia em cada painel para exportar trechos.
4. Ao concluir a depuração, desative a gravação e use a ação de exclusão por tarefa para remover as transcrições armazenadas de uma tarefa específica.

> [!WARNING]
> Trocas de LLM gravadas podem conter dados sensíveis do alvo, tokens de sessão e saídas de ferramentas. Desative a gravação quando não precisar de análise forense de prompts e limpe as transcrições das tarefas antes de compartilhar backups.

## Correlacione evidências entre telas

Para uma trilha de auditoria completa de um engajamento, combine estas duas visualizações com:

- [Tráfego, HAR, diff de identidade e proxies](/help?topic=traffic-proxy) para os pacotes HTTP brutos gerados por um comando.
- [Logs, telemetria e configurações do sistema](/help?topic=logs-settings) para logs de runtime em nível de processo e telemetria de compactação de contexto (`ARTEX_CONTEXT_TELEMETRY`).

```text
# Fluxo típico de triagem
Execução da ferramenta (comando falhou) -> Tráfego (HTTP 403/500) -> Gravação de LLM (prompt e args da ferramenta)
```

<!-- en-sha: 6385e39a -->
