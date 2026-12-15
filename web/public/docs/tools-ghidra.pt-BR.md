# Ferramentas e Ghidra

Gerencie ferramentas embutidas e personalizadas em **Sistema → Ferramentas**, entenda como funciona a extração de alvos em scripts no sandbox Docker e ative o sidecar opcional do Ghidra para análise estática de binários.

![Gerenciamento de ferramentas](/docs/images/{{locale}}/tools.webp)

[Abrir Ferramentas](/system/tools "cta")

## Ferramentas do sistema e ferramentas personalizadas

**Sistema → Ferramentas** organiza o catálogo em dois grupos:

- **Ferramentas do sistema** — Ferramentas embutidas do ARTEX (Bash, manipulação de arquivos, HTTP, registro de achados, `ghidra_*`, etc.). Você pode ajustar descrições, valores padrão de parâmetros e vinculações por agente.
- **Ferramentas personalizadas** — Clique em **Criar ferramenta personalizada** para definir handlers reutilizáveis do tipo `command`, `script` ou `http` e vinculá-los a agentes específicos.

> [!NOTE]
> No modo `ARTEX_SANDBOX=required`, ferramentas Bash e personalizadas do tipo `command`/`script` rodam dentro do container worker da tarefa, que usa os pacotes instalados em `Dockerfile.worker` (Bash, curl, utilitários DNS, Git, jq, shim do Nmap e Python). Ferramentas personalizadas `http` rodam no painel com validação de escopo da tarefa.

## Extração de alvos em scripts no modo sandbox Docker

Com `ARTEX_SANDBOX=required`, comandos Bash e corpos renderizados de ferramentas personalizadas `command`/`script` executam atrás do proxy de saída obrigatório da tarefa:

- **Instalações padrão (regras globais de bloqueio ativas)** — O ARTEX mantém a varredura clássica de extração de alvos em Bash e scripts porque as quatro regras globais de bloqueio padrão estão habilitadas. Não é recomendado desabilitar regras de bloqueio globais apenas para pular a varredura.
- **Tarefas sem regras globais/de tarefa de bloqueio ou regras de permissão ativas** — Imprimir uma URL, heredoc ou IP dentro de um comando Bash ou script deixa de disparar pedidos de aprovação no portão de destino durante a varredura; conexões reais de rede continuam sendo aplicadas pelo proxy de saída contra o escopo aprovado.
- **Sempre no portão de destino** — Ferramentas HTTP nativas, handlers personalizados `http`, pré-validação de parâmetros, ferramentas remotas não gerenciadas, retestes de achados e o modo `ARTEX_SANDBOX=off` mantêm o portão de destino clássico.

## Análise estática de binários com Ghidra

O ARTEX analisa binários nativos (ELF, PE, Mach-O, `.so`/`.dll`) usando um sidecar opcional e auto-hospedado `ghidra-headless-rest`. A análise é puramente estática — o sidecar nunca executa o binário enviado. Sem ele, o ARTEX continua operando normalmente e as ferramentas `ghidra_*` respondem `"Ghidra is not configured"`.

### Ativando o sidecar do Ghidra

Suba o ARTEX com o overlay do Ghidra incluído no repositório:

```bash
docker compose -f docker-compose.yml -f docker-compose.ghidra.yml up -d
```

O sidecar escuta apenas na rede Docker interna `ghidra-internal` (`http://ghidra:9090`), **sem porta publicada no host** e **sem saída para a internet** (`internal: true`). Ele roda com sistema de arquivos somente leitura, `cap_drop: [ALL]`, `no-new-privileges:true`, `mem_limit: 4g`, `cpus: 2.0` e `MAX_CONCURRENT_ANALYSES: 1` (upload máximo de 512 MiB).

Para apontar o ARTEX para um sidecar externo atrás de um proxy reverso com autenticação, defina no `.env`:

```bash
ARTEX_GHIDRA_URL=http://ghidra.internal:9090
ARTEX_GHIDRA_API_KEY=seu-token-bearer
```

> [!WARNING]
> A imagem `biniamfd/ghidra-headless-rest` é publicada apenas para `linux/amd64` (em arm64 funciona sob emulação, porém bem mais devagar) e não possui autenticação nativa. Nunca publique a porta dela diretamente no host; use um proxy autenticador com `ARTEX_GHIDRA_API_KEY` em implantações remotas. Remova o volume `ghidra-data` ao encerrar um engajamento.

### Ferramentas embutidas do Ghidra

Todas as sete ferramentas são nativas do worker (sem necessidade de servidor MCP) e limitam saídas de leitura a 96 KB com aviso explícito de truncamento:

| Ferramenta | Finalidade |
| --- | --- |
| `ghidra_status` | Verifica saúde, versão e capacidades do sidecar antes do primeiro uso |
| `ghidra_analyze` | Envia um binário do diretório confinado de execução do worker e inicia `analyzeHeadless` |
| `ghidra_job` | Consulta o estado do job (`queued`, `running`, `done`, `failed`, `cancelled`, `interrupted`) |
| `ghidra_attack_surface` | Classifica funções por pontuação determinística de risco (`band`, `category`, `min_score`) |
| `ghidra_functions` | Lista e filtra funções por nome, nome de exibição ou endereço |
| `ghidra_decompile` | Retorna pseudocódigo estilo C para o endereço de entrada de uma função |
| `ghidra_strings` | Extrai strings imprimíveis acima de um tamanho mínimo |

A pontuação de superfície de ataque serve apenas para priorizar a leitura, não como prova — sempre confirme o achado com `ghidra_decompile` e cite o `job_id` e o endereço da função. Veja [Execução de ferramentas e registro de LLM](/help?topic=tool-execution-llm-records) para auditar execuções.

## Catálogo offline de assinaturas VEDAS (CLI)

Se você mantém um repositório local revisado de assinaturas VEDAS (templates Nuclei e regras Suricata), o ARTEX traz uma CLI avulsa para verificar manifestos SHA-256 e consultar metadados offline, sem subir o servidor nem montar o catálogo nos workers:

```bash
artex -vedas-catalog-root "$CATALOG_ROOT" -vedas-revision "$REVIEWED_SHA" \
  -vedas-query CVE-2026 -vedas-limit 20
```

Como os workers recebem apenas o workspace da tarefa e não possuem registro de aprovação por template, o catálogo é somente leitura e não oferece importação ou ativação automática. Consulte `docs/vedas-catalog.md` no repositório para preparar snapshots e validar manifestos.

<!-- en-sha: f45ebbb2 -->
