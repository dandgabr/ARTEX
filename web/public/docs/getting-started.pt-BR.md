# Primeiros passos

Bem-vindo ao ARTEX — um console de testes de penetração autônomo orientado a LLM. Esta página leva você do primeiro acesso à sua primeira tarefa concluída.

## Primeiro acesso

1. Abra a URL do ARTEX no navegador (ou `http://localhost:8787` numa instalação local).
2. A primeira visita pede um **nome de usuário** e mostra o **token de configuração** de uso único. Pegue-o no servidor:

```bash
docker compose logs artex | grep "Setup token"
```

3. Complete o formulário de configuração e entre. Depois da configuração, outros usuários entram com as credenciais criadas nela.

## As cinco áreas da interface

A barra lateral agrupa o console em cinco áreas:

- **Visão geral** — o Painel (status geral do sistema em tempo real) e o Chat.
- **Engajamentos** — Tarefas, Achados, Ativos, Sincronização de ativos e o Espaço de trabalho.
- **Operações** — Tráfego, Browser, Execução da ferramenta e Gravação de LLM.
- **Sistema** — LLM, Agente, Habilidade, Ferramentas, MCP, além de Regras de interceptação, Interceptação de ativos e Registros de aprovação.
- **Administração** — Notificações, Chat bot, Logs e Configurações do sistema.

## Antes da primeira tarefa

1. **Configure um perfil de LLM** em *Sistema → LLM*. O ARTEX é independente de modelo: aponte para Anthropic, um endpoint compatível com OpenAI ou um Ollama local. Teste o perfil; um perfil insalubre é a causa mais comum de tarefas que nunca começam.
2. **Verifique a concorrência de workers** em *Sistema → Configurações do sistema*. Use pelo menos **2** se quiser que os agentes trabalhem em paralelo.
3. **Entenda o sandbox.** As tarefas rodam em workers isolados, sem acesso livre à rede; a saída (egress) é auditada e aprovada por escopo. Isso é proposital — veja [Tarefas](/help?topic=tasks).

## Sua primeira tarefa

1. Vá em **Engajamentos → Tarefas** e crie uma tarefa com um **escopo** (os domínios, hosts e redes que você está autorizado a testar) e, opcionalmente, metas finais verificáveis.
2. O planejador (planner) quebra a meta em intenções e despacha workers. Dependendo da configuração, algumas ações pedem sua **aprovação** antes de executar — aprove ou rejeite na página de detalhes da tarefa ou em *Sistema → Registros de aprovação*.
3. Acompanhe o progresso ao vivo na página da tarefa: sessões do planner/workers, o grafo de exploração e o tráfego gerado pelos agentes.
4. Quando a tarefa termina, o **relatório** é gerado a partir dos achados confirmados — veja [Relatórios](/help?topic=reports).

## Próximos passos

- [Tarefas](/help?topic=tasks) — ciclo de vida, escopo e aprovações em detalhe.
- [Achados](/help?topic=findings) — o que é um achado e como funciona a evidência.
- [Relatórios](/help?topic=reports) — geração, qualidade e exportação.
- [Configuração do sistema](/help?topic=system-configuration) — perfis de LLM, agentes, habilidades e ferramentas.
- [Solução de problemas](/help?topic=troubleshooting) — erros comuns e diagnóstico.

> **Use com responsabilidade.** Execute tarefas apenas contra sistemas que você está explicitamente autorizado a testar. O escopo que você define é o que mantém os agentes dentro do mandato.
