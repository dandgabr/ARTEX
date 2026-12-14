# Solução de problemas

Problemas comuns, suas causas e o que fazer a respeito.

## A tarefa não começa

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| Tarefa presa em Planejando | Nenhum perfil de LLM saudável | Verifique **Sistema → LLM**: teste o perfil ativo, olhe o estado de saúde/circuito, corrija a chave ou troque de perfil. |
| "No workers available" | Concorrência de workers em 0 ou runner fora do ar | Defina concorrência ≥ 1 em **Sistema → Configurações do sistema**; confira se o container `artex-runner` está rodando. |
| Tarefa falha imediatamente ao iniciar | Autoteste de isolamento do sandbox falhou | Veja a seção seguinte. |
| Nada acontece após a criação | Planner esperando respostas do LLM | Verifique **Operações → Gravação de LLM** por chamadas falhas e erros. |

## Erros de sandbox e isolamento

- O worker se recusa a iniciar com erro de isolamento: o container não consegue provar que está isolado. Causa comum no Docker Desktop (Windows/macOS): overlay ausente. Use o overlay desktop do compose (`docker-compose.desktop.yml`) para que o autoteste de isolamento passe.
- `ARTEX_SANDBOX=required` é o padrão seguro — não o desative para "fazer funcionar"; investigue o runtime.

## Egress bloqueado

- Workers não têm acesso livre à internet por design. Se um agente diz que não consegue alcançar um alvo: confirme que o alvo está **no escopo**; somente entradas de escopo aprovadas concedem egress.
- Consulte a auditoria de egress no diretório de dados da tarefa (`data/egress-audit`) para ver o que foi bloqueado e por quê.
- Aprove as entradas de escopo (ou regras de interceptação) necessárias e retome a tarefa.

## Nenhum achado ainda

- Escopo muito estreito: os agentes podem não ter nada alcançável para testar. Reveja as entradas de escopo.
- Aprovações pendentes: confira a página da tarefa e **Sistema → Registros de aprovação** por intenções pausadas.
- Verifique a aba **Grafo de cobertura** — se a exploração parou cedo, procure o motivo nas sessões do planner.

## O relatório está desatualizado

- A evidência mudou depois que o relatório foi gerado (um reteste, uma captura nova). Regenere o relatório para trazer a evidência atual — ele nunca é atualizado silenciosamente.

## Coletando diagnóstico para um bug report

Antes de abrir uma issue, reúna:

1. **Versão do ARTEX** — aparece no log do servidor na inicialização (`version x.y.z · linux/arm64 · go1.x · listening on :8787`).
2. **Como foi instalado** — Docker Compose, systemd ou binário de release.
3. **Logs** — da página **Sistema → Logs**, ou `docker compose logs artex artex-runner` no período da falha. Inclua a janela completa, não só a última linha.
4. **O que você esperava vs. o que aconteceu**, e a tarefa/configuração envolvida (escopo, concorrência de workers, perfil de LLM).
5. **Não cole segredos nem tráfego sem redação** em issues públicas — revise os logs antes; eles podem conter credenciais capturadas dos alvos testados.

## Onde obter ajuda

- Bugs e pedidos de funcionalidade: o issue tracker do projeto no GitHub.
- Dúvidas de configuração: confira antes os outros tópicos — [Tarefas](/help?topic=tasks), [Achados](/help?topic=findings), [Relatórios](/help?topic=reports), [Configuração do sistema](/help?topic=system-configuration).
