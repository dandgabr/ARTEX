# Logs, telemetria e configurações do sistema

Use **Administração → Logs** para inspecionar a atividade do backend em tempo real, **Administração → Configurações do sistema** para ajustar o comportamento global e variáveis de ambiente para configurar telemetria de contexto de LLM e arquivamento de tarefas em S3.

[Abrir Logs](/system/logs "cta") [Abrir Configurações do sistema](/system/settings "cta")

## Logs do sistema

![Console de logs do sistema](/docs/images/{{locale}}/logs.webp)

**Administração → Logs** transmite logs do backend via Server-Sent Events (`/api/logs/stream`) e permite paginar o histórico persistido (`/api/logs/history`).

- **Filtrar (texto / etiqueta)…** — filtra por substring na mensagem ou na etiqueta do subsistema (por exemplo, `engine`, `planner`, `work#1`, `guard`, `tgbot`).
- **Botões de nível** — alterna entre **Todos**, `info`, `warn` e `error`.
- **Pausar / Limpar** — congela a rolagem automática durante uma investigação ou limpa a visualização local.
- **Carregar logs mais antigos** — busca lotes anteriores gravados antes do buffer circular em memória.

> [!TIP]
> Ao diagnosticar um comando bloqueado ou recusa de egresso, filtre por `guard` ou pela etiqueta do worker (como `work#1`) para isolar a regra ou divergência de escopo exata.

## Configurações do sistema

![Console de configurações do sistema](/docs/images/{{locale}}/settings.webp)

Abra **Administração → Configurações do sistema** para ajustar os interruptores globais:

| Configuração | Finalidade |
| --- | --- |
| **Captura de tráfego** | Direciona todo o tráfego HTTP dos agentes pelo proxy MITM de gravação e injeta as ferramentas `traffic_search` / `traffic_get`. Desativada por padrão; obrigatória para achados HTTP comprováveis. |
| **Vinculação automática de tráfego do agente** | Permite que o agente de relatório pesquise e vincule trocas HTTP capturadas automaticamente ao criar achados (desativada por padrão; aumenta o consumo de tokens). |
| **Retenção de tráfego** | Remove tráfego HTTP gravado com mais de `N` dias (`0` mantém indefinidamente). Cópias de evidências vinculadas a achados são preservadas; clique em **Limpar agora** para executar imediatamente. |
| **Concorrência de trabalho · número de agentes worker** | Quantidade de workers simultâneos por tarefa (padrão `3`). Aplica-se às novas tarefas iniciadas após a alteração. |
| **Proxy global** | Encaminha o tráfego aos alvos por um proxy `http`, `https` ou `socks5`. Com a captura ativa, atua como upstream do MITM para que até ferramentas que ignoram `ALL_PROXY` utilizem SOCKS5. |
| **Injeção de restrição de operação** | Controla a injeção de restrições de permissão/negação da tarefa nos prompts do **planner** e do **worker** (ambos ligados por padrão). |
| **Busca na web** | Interruptor mestre e provedor (`DuckDuckGo`, `Brave`, `Tavily`, `Keenable` ou `DeepSeek`), com proxy de saída dedicado opcional e botão de teste. |
| **Perfil de ruído / DNSLog / Verificação SSRF** | Controla a agressividade de varredura, callbacks OOB via Interactsh e sondas de verificação SSRF. |
| **Scripts personalizados · interpretador Python** | Caminho explícito de um binário Python ou venv para ferramentas de script personalizadas (detectado automaticamente se vazio). |
| **Recursos experimentais** | Ativa `noa context compaction` (substitui a compactação nativa nas novas execuções). |
| **Atalho de envio da entrada do chat** | Preferência local do navegador (salva em `localStorage`, não sincronizada entre navegadores). |

## Telemetria de contexto de LLM

A telemetria de tamanho por chamada (`ARTEX_CONTEXT_TELEMETRY`) vem **ativada por padrão**. Ela registra apenas tamanhos em bytes, contagens de mensagens/ferramentas e uso de tokens na tabela `llm_context` do PostgreSQL, sem armazenar corpos de prompts ou ferramentas.

Consulte o resumo agregado (exige JWT de administrador):

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=30&top=20"
```

- **Desativar telemetria**: defina `ARTEX_CONTEXT_TELEMETRY=0` (ou `false`, `off`, `no`) e reinicie o ARTEX.
- **Limpar linhas antigas**:

```sql
DELETE FROM llm_context WHERE ts < now() - interval '30 days';
```

- **Divisão de prefixo de cache dos workers**: `ARTEX_CACHE_PREFIX` vem **ativada por padrão** para que workers irmãos da mesma tarefa compartilhem o prefixo estático cacheável do prompt de sistema (`System[0]` antes de `DynamicBoundary = 1`). Defina `ARTEX_CACHE_PREFIX=0` para voltar ao formato legado sem divisão.

## Armazenamento de arquivos de tarefas (S3)

Os arquivos de tarefas usam disco local por padrão. Para mover pacotes frios `.tar.zst` para um bucket compatível com S3 mantendo **Arquivar**, **Restaurar** e **Excluir** na interface, configure estas variáveis de ambiente no servidor e reinicie o ARTEX:

```dotenv
ARTEX_ARCHIVE_STORAGE=s3
ARTEX_ARCHIVE_S3_ENDPOINT=https://s3.us-east-1.amazonaws.com
ARTEX_ARCHIVE_S3_REGION=us-east-1
ARTEX_ARCHIVE_S3_BUCKET=your-artex-archives
ARTEX_ARCHIVE_S3_PREFIX=artex/tasks
ARTEX_ARCHIVE_S3_SSE=AES256
```

- **Criptografia**: `ARTEX_ARCHIVE_S3_SSE` suporta `AES256` (SSE-S3, padrão) ou `aws:kms` (SSE-KMS, com ARN completo opcional em `ARTEX_ARCHIVE_S3_KMS_KEY_ID`). O ARTEX valida os metadados de criptografia via `HEAD` e faz leitura completa com verificação SHA-256 antes de remover arquivos locais.
- **Credenciais**: usa a cadeia padrão do AWS SDK (roles EC2/ECS, perfis compartilhados) ou chaves dedicadas em `ARTEX_ARCHIVE_S3_ACCESS_KEY_ID` / `ARTEX_ARCHIVE_S3_SECRET_ACCESS_KEY`. O ARTEX remove variáveis de credenciais do ambiente do processo na inicialização para que shells de agentes e servidores MCP não as herdem.
- **Endpoints path-style**: defina `ARTEX_ARCHIVE_S3_PATH_STYLE=true` para MinIO ou servidores S3 em modo path-style.

Valide permissões reais no bucket (upload, verificação, download e exclusão) antes de arquivar tarefas de produção:

```bash
go run ./cmd/artex-archive-check
```

> [!IMPORTANT]
> O arquivamento em S3 é armazenamento frio de tarefas, não um backup completo da instalação. Faça backup do PostgreSQL, do diretório local `data/` (incluindo os diários de limpeza em `data/archives/tasks/.remote`) e das chaves ou roles de criptografia.

## Próximos passos

- Acompanhe métricas ao vivo no [Painel](/help?topic=dashboard).
- Diagnostique falhas de execução em [Solução de problemas](/help?topic=troubleshooting).
- Gerencie artefatos e entregas em [Espaço de trabalho e relatórios](/help?topic=workspace-reports).

<!-- en-sha: 6efa5ef8 -->
