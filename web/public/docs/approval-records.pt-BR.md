# Registros de aprovação

Os registros de aprovação centralizam a fila de decisões humanas pendentes e o log completo de auditoria de toda chamada de ferramenta avaliada pelas regras de interceptação, pelo modelo de fallback ou pelo Target Gate.

![Console de registros de aprovação](/docs/images/{{locale}}/approvals.webp)

[Abrir Registros de aprovação](/system/intercept/approvals "cta") [Abrir Regras de interceptação](/system/intercept "cta")

## Revisar e decidir aprovações pendentes

Quando um agente invoca uma ferramenta protegida ou solicita acesso a um alvo que exige confirmação, a ação pausa com o status **Aprovação pendente** e um selo determinístico de **Risco** (**Baixo**, **Médio** ou **Alto**, pontuação de 0 a 100).

1. Abra **Sistema → Registros de aprovação** (ou o banner de aprovações pendentes na página da tarefa).
2. Filtre por **Status** (`Aprovação pendente`) para focar nos workers bloqueados.
3. Clique em uma linha para abrir o painel de detalhes e inspecionar:
   - O link para a **Tarefa** ou **Conversa** de origem.
   - A chamada em revisão (`tool_name` e `arguments`).
   - O nome da regra correspondente ou o motivo da **Decisão do modelo**.
4. Clique em **Permitir** para liberar o worker ou em **Negar** para bloquear a chamada e retornar a recusa ao agente.

> [!TIP]
> Se você configurou o bot do Telegram em [Notificações e chat bot](/help?topic=notifications-chat-bridge), aprovações pendentes da tarefa selecionada também chegam aos chats autorizados com botões de uso único **Permitir** e **Bloquear**.

## Entender os campos de auditoria

Cada registro preserva como a decisão foi tomada e o resultado da execução posterior:

| Campo | Valores | Significado |
| --- | --- | --- |
| **Status** | `Aprovação pendente`, `Permitido`, `Negado`, `Tempo esgotado` | Estado atual ou final do ponto de autorização. |
| **Decidido por** | `Humano`, `Regra`, `Modelo`, `Sistema`, `Turbo` | Ator que resolveu a solicitação (`Turbo` indica aprovações automáticas do modo Turbo da tarefa; aprovações remotas via chat registram `telegram:<user id>`). |
| **Status de execução** | `Não iniciado`, `Não executado`, `Permitido, aguardando resultado`, `Execução bem-sucedida`, `Falha na execução` | Indica se a chamada aprovada foi executada e concluída com sucesso. |

## Inspecionar o contexto de revisão do modelo

Para solicitações avaliadas pelo fallback de LLM, abra os detalhes do registro e expanda **Contexto de revisão do modelo** para auditar:

- **Chamada em revisão** — o payload JSON exato (`tool_name` e `arguments`) enviado ao modelo avaliador:

```json
{
  "tool_name": "Bash",
  "arguments": {
    "command": "nmap -sV -p 80,443 target.example.com"
  }
}
```

- **Contexto de fundo** — o recorte da mensagem do usuário anexado à revisão (quando existir), sinalizado caso truncado.
- **Link de origem** — clique no link da tarefa ou conversa na linha para ir diretamente ao turno exato de execução em [Tarefas](/help?topic=tasks) ou [Chat](/help?topic=chat).

> [!NOTE]
> Se uma aprovação expirar antes da resposta de um operador, o ARTEX aplica a ação configurada na regra (**Negar automaticamente** ou **Permitir automaticamente**) e registra **Tempo esgotado** na auditoria.

## Próximos passos

- Ajuste quais comandos exigem aprovação em [Regras de interceptação](/help?topic=interception-rules).
- Receba solicitações de aprovação remotamente via [Notificações e chat bot](/help?topic=notifications-chat-bridge).
- Entenda como o sandbox e o controle de egresso interagem com aprovações em [Sandbox e controle de egresso](/help?topic=sandbox-egress).

<!-- en-sha: a3304183 -->
