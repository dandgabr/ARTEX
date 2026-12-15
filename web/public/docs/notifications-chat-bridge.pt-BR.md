# Notificações e chat bot

O ARTEX separa **notificações de saída** (envio de alertas de achados para chat, e-mail ou webhooks) do **chat bot de entrada** (conversar com o ARTEX e aprovar ações pelo Telegram). Você pode usar cada recurso de forma independente ou habilitar ambos em conjunto.

[Abrir Notificações](/system/notify "cta") [Abrir Chat bot](/system/chat-bridge "cta")

## Notificações de saída

![Console de notificações](/docs/images/{{locale}}/notify.webp)

### Configurar definições globais

Abra **Administração → Notificações** e revise **Configurações globais**:

- **URL de retorno** — endereço público base do seu console ARTEX (por exemplo, `https://artex.example.com`). Usado nos botões de detalhes das notificações e nos links das respostas do chat bot.
- **Intervalo do resumo (minutos)** — janela de agrupamento (1–1440) para canais no modo **Resumo**.
- **Comprimento do resumo (caracteres)** — tamanho máximo do resumo do achado (`0` desativa o truncamento, máximo `4000`).
- **Ativos listados por achado** — quantidade máxima de ativos exibidos por alerta (`0` lista todos, máximo `50`).

### Adicionar um canal de notificação

1. Na aba **Canais**, clique em **Adicionar canal**.
2. Informe o nome do canal e selecione o tipo:
   - **Slack** (URL de Incoming Webhook)
   - **Microsoft Teams** (URL de webhook de fluxo do Power Automate; conectores legados do Office 365 não são aceitos)
   - **Telegram** (`Bot Token`, `Chat ID`, `API URL` opcional para servidor próprio)
   - **E-mail** (servidor SMTP, porta `587` com STARTTLS ou `465` com TLS implícito, credenciais, remetente e destinatários separados por vírgula)
   - **Webhook genérico** (URL de destino, método HTTP, cabeçalhos personalizados `CHAVE=VALOR`, template de corpo Go opcional)
   - **DingTalk**, **Feishu** ou **WeCom** (URL do webhook e segredo de assinatura opcional)
3. Escolha o modo **Tempo real** ou **Resumo** e configure filtros: severidade mínima (`Baixo`, `Médio`, `Alto`, `Crítico`), palavras-chave de inclusão/exclusão de classe de vulnerabilidade, IDs de tarefas, IDs de ativos e mudanças de status.
4. Salve e teste o envio para confirmar a entrega. Acompanhe retentativas e falhas na aba **Registro de entrega**.

Exemplo de template de corpo para **Webhook genérico** (use sempre `{{json ...}}` em campos de texto para que aspas nos títulos nunca quebrem o JSON):

```json
{
  "title": {{json .Title}},
  "count": {{.Count}},
  "url": {{json .HomeURL}},
  "items": [
    {{- range $i, $it := .Items -}}
    {{- if $i }},{{ end -}}
    {"name": {{json $it.Name}}, "severity": {{json $it.Severity}}, "detail": {{json $it.DetailURL}}}
    {{- end -}}
  ]
}
```

## Chat bot de entrada (Telegram)

![Console do chat bot](/docs/images/{{locale}}/chat-bridge.webp)

O chat bot opera via long polling HTTPS de saída (`getUpdates`), portanto o ARTEX **não exige nenhuma porta de entrada exposta**.

### Conectar e liberar chats autorizados

1. Crie um bot dedicado no `@BotFather` e copie o token. Não compartilhe um token já usado por outro poller ou webhook.
2. Abra **Administração → Chat bot**, cole o **Bot token**, ative o bot e salve.
3. Clique em **Testar conexão** para validar a identidade do bot. O cartão **Status** muda para **Online** assim que o polling inicia.
4. Com **Allowed chat IDs** vazio, o bot não atende nenhum chat. Envie qualquer mensagem ao bot no chat privado ou grupo — ele responderá uma única vez com uma recusa informando o chat ID.
5. Cole os chat IDs (um por linha; IDs de grupos são negativos, como `-1001234567890`) em **Allowed chat IDs**.
6. Para grupos, adicione também os user IDs numéricos dos operadores autorizados em **Allowed user IDs (groups)**. Membros fora da lista recebem uma recusa com o próprio user ID.
7. Salve. As alterações entram em vigor imediatamente sem reiniciar o ARTEX.

> [!WARNING]
> Todos os membros de um grupo autorizado conseguem ler as mensagens enviadas pelo bot (listas de tarefas, achados e pedidos de aprovação). Autorize apenas grupos em que todos os integrantes possam ver metadados do engajamento.

### Comandos do bot e aprovações remotas

| Comando | Ação |
| --- | --- |
| `/tasks` | Lista as 10 tarefas mais recentes (fixadas primeiro) com status e contagem de achados. |
| `/task <id>` | Seleciona a tarefa ativa deste chat (sem `<id>`, mostra a tarefa selecionada). |
| `/pause [id]` | Pausa a tarefa selecionada ou informada. |
| `/resume [id]` | Retoma a tarefa selecionada ou informada. |
| `/findings [id]` | Exibe totais de achados e os 10 mais severos. |
| `/whoami` | Mostra o chat ID atual e o seu user ID. |
| `/help` | Exibe a lista de comandos. |

Qualquer mensagem que não seja um comando é encaminhada ao **agente principal** da tarefa selecionada (a mesma conversa exibida em [Chat](/help?topic=chat)).

Quando uma regra de interceptação ou o Target Gate exige aprovação na tarefa selecionada, o bot envia botões de uso único **Permitir** e **Bloquear** (válidos por 30 minutos, protegidos por nonce SHA-256) e registra o aprovador como `telegram:<user id>` em [Registros de aprovação](/help?topic=approval-records).

> [!NOTE]
> **Send text excerpts** vem desativado por padrão: as respostas incluem apenas textos fixos, títulos, status, contagens e links. Ative apenas se o chat puder receber respostas filtradas do agente (blocos de código removidos, credenciais comuns mascaradas e limite de 1.500 caracteres).

### API da ponte de chat

Administradores também podem gerenciar o chat bot pela API HTTP autenticada:

```bash
# Inspecionar status e configuração mascarada
curl -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges

# Testar o token do Telegram armazenado
curl -X POST -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges/telegram/test
```

## Próximos passos

- Audite aprovações remotas e pela web em [Registros de aprovação](/help?topic=approval-records).
- Interaja diretamente com os agentes no console web em [Chat](/help?topic=chat).
- Inspecione entradas `[tgbot]` em [Logs, telemetria e configurações do sistema](/help?topic=logs-settings).

<!-- en-sha: 0d49f1f0 -->
