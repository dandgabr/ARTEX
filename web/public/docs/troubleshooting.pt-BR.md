# Solução de problemas

Referência de sintoma para correção cobrindo perfis de LLM, tarefas travadas, modelos locais auto-hospedados, egresso/proxies, automação de browser e diagnóstico via logs.

[Abrir Logs](/system/logs "cta") [Abrir Configurações do sistema](/system/settings "cta") [Abrir LLM](/system/llm "cta")

## Erros de LLM e provedor

| Sintoma | Causa provável | Correção |
| --- | --- | --- |
| Tarefa presa em **Planejando** sem despachar workers | Nenhum perfil de LLM saudável, chave de API inválida ou circuit breaker aberto | Abra **Sistema → LLM**, teste o perfil ativo, verifique o estado do circuito, corrija as credenciais ou troque para um perfil de failover. |
| `401 Unauthorized` ou `403 Forbidden` nas chamadas de LLM | Chave expirada, revogada ou de outro provedor; protocolo incorreto (Anthropic vs compatível com OpenAI) | Reinsira a chave em **Sistema → LLM** e confirme que a URL base e o protocolo correspondem ao provedor. |
| Limites `429` frequentes ou turnos muito lentos | Muitos workers concorrentes disputando a mesma chave limitada | Reduza **Concorrência de trabalho · número de agentes worker** em **Administração → Configurações do sistema** ou adicione perfis secundários no pool de failover. |
| Nada acontece após criar a tarefa | Planner aguardando chamadas de LLM com erro ou timeout | Inspecione **Operações → Gravação de LLM** (`/function/llm-records`) para ver códigos HTTP e corpos de erro exatos. |

## Tarefas travadas ou que não iniciam

| Sintoma | Causa provável | Correção |
| --- | --- | --- |
| "Sem workers disponíveis" | Concorrência de workers está em `0` ou o contêiner `artex-runner` está parado | Defina a concorrência ≥ 1 em **Administração → Configurações do sistema** e confirme que `artex-runner` está ativo (`docker compose ps`). |
| Tarefa falha imediatamente ao iniciar com erro de isolamento | O contêiner worker falhou no autoteste de isolamento do sandbox (comum no Docker Desktop para macOS/Windows sem o overlay) | Inicie com o overlay de desktop (`docker-compose.desktop.yml`). Mantenha `ARTEX_SANDBOX=required` habilitado. |
| Workers pausam no meio da tarefa sem novos achados | Aprovações humanas pendentes bloqueando comandos ou alvos protegidos | Abra **Sistema → Registros de aprovação** (`/system/intercept/approvals`) ou os detalhes da tarefa e permita ou negue as solicitações pendentes. |
| Exploração encerra cedo com zero achados | Escopo da tarefa restrito demais, inacessível ou bloqueado por regra global de ativos | Revise o escopo em [Tarefas](/help?topic=tasks), verifique [Interceptação de ativos](/help?topic=asset-interception) e consulte o grafo de cobertura da tarefa. |
| Relatório marcado como **Desatualizado** | Evidências mudaram após a geração do relatório (reteste ou novo tráfego vinculado) | Regenere o relatório em [Espaço de trabalho e relatórios](/help?topic=workspace-reports) — relatórios nunca são sobrescritos silenciosamente. |

## Modelos locais e auto-hospedados (quatro bloqueios silenciosos)

Em modelos auto-hospedados (Ollama, vLLM, `llama-server`, LM Studio), quatro configurações incorretas falham **sem mensagem de erro**: os achados aparecem, as metas continuam abertas e a tarefa termina por tempo limite porque `prove_goal` exige evidência verificada.

| Sintoma | Causa provável | Correção |
| --- | --- | --- |
| Achados reportados, `prove_goal` recusa repetidamente e metas ficam abertas até o timeout | **1. Captura de tráfego desligada** (`traffic_capture` vem desligada por padrão; achados HTTP precisam de tráfego capturado verificado para provar uma meta) | Ative **Captura de tráfego** em **Administração → Configurações do sistema**. |
| Tráfego está sendo capturado, mas achados web seguem sem tráfego vinculado para `prove_goal` | **2. Vinculação automática de tráfego do agente desligada** (`agent_traffic_binding` vem desligada por padrão, ocultando a ferramenta de vinculação e os campos de tráfego de `report_finding`) | Ative **Vinculação automática de tráfego do agente** em **Administração → Configurações do sistema**. |
| Erros de estouro de contexto no servidor do modelo ou travamentos longos após vários turnos | **3. `context_window_k` deixado em `0`** (o ARTEX trata `0` como janela de `200K`, então modelos servidos em `128K` ou menos estouram antes de a compactação iniciar) | Defina a janela de contexto no perfil em **Sistema → LLM** um pouco abaixo da janela servida (por exemplo, `120` para um servidor de `128K`). |
| Muitas intenções atingem o limite de tempo enquanto o servidor do modelo enfileira requisições | **4. Poucos slots paralelos no servidor do modelo** (o ARTEX dispara cerca de `workers + 3` chamadas concorrentes ao modelo) | Aumente os slots paralelos do servidor (por exemplo, `llama-server --parallel 5` para 2 workers) ou reduza a concorrência de workers. |
| Fatos citam saída de ferramenta, mas nunca contam como prova | Build anterior ao `#1098`, no qual modelos menores omitem `confidence` em `record_fact` | Atualize o ARTEX para que fatos apoiados em saída de ferramenta recebam `observed` automaticamente. |

> [!TIP]
> Para confirmar que uma execução terminou **por prova**, verifique se cada meta concluída aponta para um achado ou fato comprovante, se achados web possuem tráfego vinculado com papel `proof` e se a maioria das chamadas `prove_goal` na atividade foi aceita em vez de recusada.

## Proxy, egresso e sandbox

| Sintoma | Causa provável | Correção |
| --- | --- | --- |
| Agente relata que não consegue alcançar o alvo | Alvo está fora do escopo autorizado da tarefa ou bloqueado em [Interceptação de ativos](/help?topic=asset-interception) | Confirme que o host/CIDR está no escopo, verifique `data/egress-audit` no diretório de dados da tarefa, aprove a entrada se autorizada e retome. |
| Ferramentas CLI ignoram o **Proxy global** SOCKS5 | **Captura de tráfego** está desligada, dependendo de cada ferramenta respeitar `ALL_PROXY` | Ative **Captura de tráfego** em **Administração → Configurações do sistema** para que o proxy MITM encaminhe o tráfego ao SOCKS5 de forma transparente. |
| Upload de arquivo de tarefa para S3 rejeitado | Modo SSE ou ARN KMS do bucket não corresponde a `ARTEX_ARCHIVE_S3_SSE` / `ARTEX_ARCHIVE_S3_KMS_KEY_ID`, ou o endpoint retorna redirecionamentos HTTP | Alinhe a criptografia padrão do bucket, configure o endpoint HTTPS final sem redirecionamentos e valide com `go run ./cmd/artex-archive-check`. |

> [!WARNING]
> Nunca desative `ARTEX_SANDBOX=required` para contornar um erro de isolamento — corrija o runtime de contêineres ou o overlay do Compose.

## Automação de browser

| Sintoma | Causa provável | Correção |
| --- | --- | --- |
| Browser headless falha ao iniciar ou encerra imediatamente | Memória compartilhada (`/dev/shm`) insuficiente ou capacidades do Chromium ausentes no contêiner runner | Garanta memória/shm adequados para `artex-runner` e inspecione os logs do runner para o stderr do Chromium. |
| Erros de certificado TLS nas sessões do browser | Certificado CA do proxy MITM de captura não confiável no contexto do browser | Reinicie a tarefa após alternar **Captura de tráfego** para que o ambiente do worker e o contexto do browser carreguem a CA atual. |
| Navegação em SPA volta em loop para a tela de login | Cookies de sessão expiraram ou token CSRF/anti-bot rotacionou durante a execução | Abra **Operações → Browser** (`/function/browser`), inspecione a captura da sessão/DOM e renove as credenciais ou oriente o agente pelo [Chat](/help?topic=chat). |

## Diagnóstico via logs

Reúna os dados abaixo antes de escalar um incidente ou abrir uma issue:

1. **Versão do ARTEX** — registrada na inicialização (`version x.y.z · linux/arm64 · go1.x · listening on :8787`).
2. **Logs ao vivo e históricos** — filtre por `error` ou `warn` em **Administração → Logs**, ou execute:

```bash
docker compose logs --since 30m artex artex-runner
```

3. **Telemetria de tamanho de contexto** — verifique o crescimento de tokens e a taxa de acerto de cache por worker/modelo:

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=7&top=10"
```

> [!WARNING]
> Revise os logs antes de compartilhá-los publicamente. Logs do backend e capturas de tráfego podem conter credenciais, cookies de sessão ou dados sensíveis dos alvos.

<!-- en-sha: cc03969f -->
