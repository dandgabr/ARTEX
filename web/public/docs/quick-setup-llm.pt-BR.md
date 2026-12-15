# Configurar seu primeiro LLM

O ARTEX precisa de pelo menos um perfil de LLM saudável antes que um Planner ou Worker possa iniciar. Este tutorial conecta um provedor e valida a conexão com um teste ao vivo.

![Tela de perfis de LLM](/docs/images/{{locale}}/llm.webp)

## 1. Abra a tela de configuração de LLM

Acesse **IA e ferramentas → LLM** ([Abrir LLM](/system/llm "cta")) e crie um novo perfil.

## 2. Preencha os campos do provedor

Selecione o **Formato** compatível com o seu provedor e informe a URL base, o modelo e as credenciais:

| Provedor | Formato | Exemplo de URL base | Exemplo de Modelo |
| --- | --- | --- | --- |
| Anthropic | `anthropic` | `https://api.anthropic.com` | `claude-sonnet-4-20250514` |
| OpenAI / compatível | `openai` | `https://api.openai.com/v1` | `gpt-4.1` |
| Ollama local | `ollama` | `http://host.docker.internal:11434` | `qwen2.5:32b` |

Para uma instância local do Ollama acessível a partir do Docker, valide o endpoint no host antes de salvar:

```bash
curl -s http://localhost:11434/api/tags | head -c 300
```

> [!TIP]
> Executar modelos locais (Ollama, vLLM ou `llama-server`) exige janela de contexto suficiente e conectividade limpa a partir do contêiner do ARTEX. Se o perfil local conectar mas travar durante tarefas, consulte [Perfis de LLM e modelos locais](/help?topic=llm-profiles).

## 3. Salve, teste e defina como ativo

1. Clique em **Salvar** para gravar o perfil.
2. Execute o teste de conexão no perfil e confirme que o selo de status mudou para **Saudável**.
3. Clique em **Definir como ativo** para que novas tarefas e conversas usem esse perfil por padrão.

> [!IMPORTANT]
> Um perfil com erro ou sem chave de API é a causa mais comum de tarefas que ficam ociosas após a criação. Confirme o status **Saudável** antes de iniciar um engajamento.

## Próximos passos

- Tudo pronto para testar um alvo? Siga para [Executar sua primeira tarefa](/help?topic=first-engagement).
- Precisa de pool de failover, vínculo de modelo por agente ou ajuste de modelos locais? Leia [Perfis de LLM e modelos locais](/help?topic=llm-profiles).
- O teste de conexão falhou? Consulte [Solução de problemas](/help?topic=troubleshooting).

<!-- en-sha: 3d2196d4 -->
