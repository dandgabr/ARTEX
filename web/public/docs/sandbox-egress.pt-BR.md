# Sandbox e controle de saída

O ARTEX isola a execução das tarefas do plano de controle privilegiado usando workers Docker por tarefa, um proxy de saída com escopo e fixação de DNS (DNS pinning), e separação estrita entre escopo aprovado pelo operador e cobertura descoberta por agentes.

[Abrir Regras de interceptação](/system/intercept "cta")

## Arquitetura e fronteiras de confiança

Com `ARTEX_SANDBOX=required` (padrão), o ARTEX divide as responsabilidades em quatro componentes:

```text
artex (painel: API, UI, BD, chaves LLM, sem docker.sock)
   │  Bearer ARTEX_RUNNER_TOKEN (rede interna runner-net)
   ▼
artex-runner (:8789, único serviço com /var/run/docker.sock)
   ├── artex-worker-<id>   (uid 10001, rootfs somente leitura, apenas /workspace:rw)
   │      │  rede internal:true por tarefa (artex-task-<id>)
   │      ▼
   └── artex-egress-<id>   (HTTP CONNECT :3128, SOCKS5 :1080, DNS pinning)
          │  egress-net (e capture-net quando captura de tráfego está ativa)
          ▼
       alvo aprovado  +  /app/data/egress-audit/<id>/egress.jsonl
```

1. **Painel (`artex`)** — Executa a API, a UI, o agendador, o loop de LLM e ferramentas puramente de banco de dados. Nunca monta `/var/run/docker.sock` e se recusa a fazer fallback para execução local se o `artex-runner` estiver indisponível.
2. **Runner (`artex-runner`)** — Único serviço com acesso ao socket Docker/Podman, autenticado em todos os endpoints com `ARTEX_RUNNER_TOKEN`. Cria e remove um worker e um proxy de saída por tarefa.
3. **Worker (`artex-worker-<id>`)** — Executa como `10001:10001` com `--read-only`, `--cap-drop ALL`, `--security-opt no-new-privileges:true`, `--pids-limit 512`, `--cpus 2`, `--memory 2g` padrão (ajustável via `ARTEX_WORKER_MEMORY_MIB` entre `512` e `32768`), `tmpfs` limitado em `/tmp` e `/home/exec`, montando apenas `/app/data/tasks/<id>:/workspace:rw`. Fica conectado **somente** à rede interna `artex-task-<id>` (sem rota padrão).
4. **Proxy de saída (`artex-egress-<id>`)** — Media todas as conexões HTTP/HTTPS CONNECT (`:3128`) e SOCKS5 (`:1080`) do worker, resolve DNS diretamente com pinning (eliminando janelas de DNS rebinding) e grava logs JSONL à prova de adulteração em `/app/data/egress-audit/<id>/egress.jsonl`, inacessíveis ao worker.

> [!IMPORTANT]
> O isolamento é **por tarefa**, não por worker lógico ou comando. Chamadas Bash concorrentes da mesma tarefa compartilham o mesmo container e `/workspace`. Um timeout ou queda de stream remove o container do worker (encerrando comandos simultâneos e processos filhos da tarefa), mantendo `/workspace` intacto para o worker recriado.

## Negação por padrão e listas de bloqueio absoluto

Uma tarefa sem escopo aprovado pelo operador tem **zero** acesso externo. O proxy de saída avalia as regras nesta ordem:

1. **Lista de bloqueio absoluto (`ARTEX_NEVER_CIDRS`)** — Nenhum escopo libera loopback, endereços não especificados, link-local (`169.254.0.0/16`, `fe80::/10`), endpoints de metadados em nuvem (`169.254.169.254`, `168.63.129.16`, `100.100.100.200`, `fd00:ec2::254`, `fd20:ce::254`), faixas de overlay de gerenciamento (`100.64.0.0/10`, `fd7a:115c:a1e0::/48`), gateways de bridge Docker nem as sub-redes `egress-net`, `capture-net` e da tarefa (incluindo formas mapeadas/NAT64).
2. **Regras explícitas de negação** — Bloqueios globais de ativos e regras de tarefa `action=block` (`exact_domain`, `domain_suffix`, `fuzzy_domain`, `exact_ip`, `cidr`) são avaliadas **antes** das listas de permissão e também contra os IPs resolvidos. Regras malformadas falham fechadas (fail-closed).
3. **Lista de permissão (allowlist)** — Sufixos de domínio e CIDRs explícitos aprovados pelo operador. Faixas privadas RFC1918 e IPv6 não públicas seguem negadas, salvo autorização explícita via CIDR do operador.

### Prevenção de desvio de escopo (`approved_by_operator`)

Somente ações controladas pelo operador gravam `approved_by_operator = true` e liberam saída do worker:

| Origem | Libera saída (egress) do worker? |
| --- | --- |
| Empresas selecionadas pelo operador na criação, UI/API de escopo da tarefa (`POST /api/tasks/{id}/scope`), retarget do operador ou regras de permissão da tarefa | **Sim** |
| Escopo adicionado por agente (`add_task_scope`) ou ativos descobertos automaticamente (`insert_assets`) | **Não** (apenas cobertura) |
| Aprovar um pedido do portão de destino (manualmente ou no modo Turbo) | **Não** (libera apenas a chamada da ferramenta) |

> [!WARNING]
> Aprovar uma solicitação pendente do portão de destino em [Registros de aprovação](/help?topic=approval-records) libera apenas a chamada da ferramenta. Para o worker alcançar um novo host, adicione e aprove o destino no **escopo da tarefa**. Toda recusa `HTTP 403` do proxy informa isso explicitamente.

## Ferramentas do painel, captura de tráfego e Nmap

- **`WebFetch`, HTTP nativo e navegador compartilhado no painel** — Executam fora do container worker e aplicam a mesma `EgressPolicy` da tarefa em cada URL, redirecionamento e discagem com pinning. Com a captura ativa, chamadas via proxy de gravação fixam o upstream de volta pela política da tarefa para bloquear DNS rebinding.
- **Captura de tráfego dos workers** — Com `traffic_capture` ativo, `artex-egress-<id>` encadeia requisições HTTP(S) permitidas pelo proxy de gravação do painel (`artex:8788` em `capture-net`) usando um token gerado na inicialização; o proxy de gravação devolve a discagem upstream para a perna direta do proxy de saída (`:3129`). Se o proxy de gravação ficar indisponível, as requisições falham com `502` em vez de sair sem gravação. Tráfego SOCKS5 é aplicado pelo proxy, mas não gravado.
- **Shim do Nmap** — Como workers não têm rota padrão, `/usr/local/bin/nmap` é um shim TCP connect sobre SOCKS5 via `artex-egress-<id>`. Modos SYN raw, UDP, ICMP, `-sV`, `-sC` e `-O` são recusados; portas não abertas aparecem como `inconclusive`, pois recusas do proxy e portas fechadas não são distinguíveis.
- **Retestes de achados** — Cada reteste recebe worker, proxy e workspace temporários (`tasks/retest-<conversation-id>`) herdando o escopo atual aprovado pelo operador na tarefa de origem, com limpeza automática ao término.

## Inspecionando a saída aplicada e limites conhecidos

Abra a aba de visão geral da tarefa e consulte o cartão **Saída da tarefa** (alimentado por `GET /api/tasks/{id}/egress`) para ver o modo de sandbox ativo, os `domains` e `cidrs` exatos entregues ao `artex-egress-<id>` e as entradas recentes de `egress.jsonl`.

Considere estas fronteiras arquiteturais ao auditar um engajamento:

- **Túneis opacos vs. indexação de URLs** — `egress.jsonl` registra metadados de conexão (`task`, `time`, `host`, `port`, IP resolvido, protocolo, decisão, bytes). Entradas CONNECT e SOCKS5 não indexam URLs completas; ative a [Captura de tráfego](/help?topic=traffic-proxy) quando precisar de evidência HTTP completa.
- **Saltos remotos secundários** — Nem o Docker nem o proxy de saída controlam o tráfego de saída de um alvo remoto (por exemplo, se o alvo autorizado A fizer uma requisição SSRF para B).
- **Modo degradado (`ARTEX_SANDBOX=off`)** — Apenas para desenvolvimento local. Exibe banner de alerta na inicialização e grava `sandbox=off` nos logs de eventos da tarefa. Nunca use em ambientes compartilhados ou não confiáveis.

Consulte [Tarefas](/help?topic=tasks) e [Interceptação de ativos](/help?topic=asset-interception) para configurar escopos e listas de bloqueio.

<!-- en-sha: 45b1d677 -->
