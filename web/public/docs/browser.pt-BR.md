# Browser

Use **Funções → Browser** para acompanhar ao vivo a instância compartilhada do Chromium controlada pelos agentes via MCP, assumir o controle manual quando um fluxo exigir interação humana (CAPTCHA, SSO, OTP) e devolver o controle sem perder cookies ou estado da sessão.

![Visualização ao vivo do Shared Browser com seletor de abas, barra de endereço e botão Take over](/docs/images/{{locale}}/browser.webp)

## Acompanhe o navegador compartilhado ao vivo

Abra [Browser](/function/browser "cta") para conectar ao stream de screencast CDP ao vivo (`/api/browser/stream` via SSE).

- A barra de ferramentas exibe as abas abertas, controles de navegação (**Voltar**, **Forward**, **Reload**, **New tab**), a barra de endereço e indica se o controle atual está com um agente ou com o operador.
- Todo o tráfego HTTP/HTTPS do navegador compartilhado passa pelo proxy de captura do ARTEX quando a gravação de tráfego está ativa, fazendo as páginas visitadas aparecerem automaticamente em [Tráfego](/help?topic=traffic-proxy).

## Assuma e devolva o controle

Quando um agente encontrar um formulário de login, desafio MFA ou verificação anti-bot:

1. Clique em **Take over** na barra superior. As chamadas de ferramentas de navegador do agente pausam de forma limpa enquanto você mantém o controle.
2. Clique, digite, role a página ou navegue diretamente na visualização ao vivo para concluir o login, inserir um OTP ou resolver o desafio.
3. Clique em **Hand back** quando a sessão autenticada estiver pronta. O agente retoma na **mesma aba**, preservando os **mesmos cookies e estado do DOM**.

> [!TIP]
> Você também pode iniciar o navegador compartilhado manualmente com **Start browser** antes de lançar uma tarefa caso queira pré-autenticar uma sessão SSO complexa com antecedência.

## Navegação por URL no console e links diretos

O ARTEX mantém o estado de visualização nos parâmetros de consulta da URL para que os botões **Voltar** / **Avançar** do navegador funcionem com precisão entre abas e inspetores, sem gravar segredos ou payloads de formulários na URL:

| Tela do console | Parâmetro de URL |
| --- | --- |
| Detalhes da tarefa, detalhes do achado, arquivamento, ativos, modelos, regras, ferramentas, notificações | `tab` |
| Agrupamento de achados | `view` |
| Conversa do chat (incluindo rascunho vazio) | `c` |
| Diretório do Espaço de trabalho | `path` |
| Inspetor de tráfego / execução de ferramenta / registro de LLM | `exchange` / `command` / `record` |
| Retorno contextual de um achado aberto a partir de uma tarefa | `from_task` |

> [!NOTE]
> Seleções de inspetor (`exchange`, `command`, `record`) mantêm até 100 linhas visitadas em memória para navegação Voltar/Avançar no cliente. Após um recarregamento completo da página, o registro selecionado precisa estar na lista carregada.

## Execute verificações de regressão de navegação (desenvolvimento)

Se você alterar rotas ou hooks de navegação do console, execute a suíte unitária e o script de regressão com Playwright contra o frontend em modo mock (nunca contra dados de produção):

```bash
# Terminal 1: iniciar o frontend em modo mock
cd web
NEXT_PUBLIC_MOCK=1 npm run dev -- --hostname 127.0.0.1 --port 18791

# Terminal 2: executar a suíte de navegação com Playwright
ARTEX_TEST_URL=http://127.0.0.1:18791 python3 web/scripts/navigation-browser.py
```

<!-- en-sha: d5f12f74 -->
