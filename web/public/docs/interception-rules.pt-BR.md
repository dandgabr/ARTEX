# Regras de interceptação

As regras de interceptação avaliam chamadas de ferramentas antes da execução para **permitir**, **bloquear** ou **perguntar** (exigir aprovação humana) em comandos de alto impacto. Chamadas dentro do escopo de interceptação que não corresponderem a nenhuma regra podem, opcionalmente, ser avaliadas por um modelo de fallback.

![Console de regras de interceptação](/docs/images/{{locale}}/intercept.webp)

[Abrir Regras de interceptação](/system/intercept "cta") [Abrir Registros de aprovação](/system/intercept/approvals "cta")

## Configurar o escopo de interceptação

As regras e o fallback de modelo aplicam-se **apenas** às ferramentas habilitadas na barra **Escopo de interceptação** no topo de **Sistema → Regras de interceptação**. Qualquer ferramenta fora dessa lista executa sem interceptação.

1. Clique em **Ajustar escopo** no banner superior.
2. Selecione as ferramentas a inspecionar nos quatro grupos:
   - **Execução**: `Bash`, `WebFetch`, `web_search`, `shell_open`, `shell_send`, `shell_read`, `shell_close`, `shell_list`
   - **Escrita/Edição**: `Write`, `Edit`, `MultiEdit`
   - **Ferramentas do sistema** e **Ferramentas personalizadas** registradas no ARTEX
3. Salve o escopo. As alterações entram em vigor imediatamente.

> [!WARNING]
> Quando o **Escopo de interceptação** não possui ferramentas habilitadas, nem as regras de interceptação nem a aprovação de fallback do modelo entram em efeito. Habilite ao menos `Bash` para governança de comandos shell.

## Criar uma regra de interceptação

As regras são avaliadas da **maior prioridade numérica para a menor**; a primeira regra correspondente vence e as demais são ignoradas.

1. Abra a aba **Regras de interceptação** e clique em **Criar regra**.
2. Informe um **Nome** descritivo e uma **Prioridade** numérica (por exemplo, `100` para bloqueios rígidos, `50` para aprovações e `10` para permissões explícitas).
3. Escolha o **Alvo da correspondência**:
   - **Nome da ferramenta (`tool_name`)** — corresponde ao identificador da ferramenta (como `Bash` ou `Write`).
   - **Conteúdo de entrada (`tool_input` JSON)** — corresponde aos argumentos serializados da chamada.
4. Escolha o **Tipo de correspondência** e informe o **Padrão**:
   - **String contém** — correspondência de substring diferenciando maiúsculas e minúsculas (por exemplo, `rm -rf`).
   - **Expressão regular** — sintaxe Go RE2 (flags inline como `(?i)` são validadas pelo servidor).
   - **Prefixo argv (somente Bash)** — array JSON de 1 a 8 tokens que corresponde ao programa e subcomandos sem restringir flags.
5. Defina a **Política de interceptação**:
   - **Permitir** — executa imediatamente e ignora regras de menor prioridade.
   - **Bloquear** — interrompe a execução e devolve a mensagem de negação ao agente.
   - **Perguntar** — pausa a execução e cria um item pendente em [Registros de aprovação](/help?topic=approval-records).
6. Para regras do tipo **Perguntar**, habilite opcionalmente **Habilitar tempo limite de aprovação**, informe o **Tempo limite (segundos)** e escolha **Negar automaticamente** (recomendado) ou **Permitir automaticamente**.
7. Mantenha a regra habilitada e salve.

### Exemplos de padrões

Bloquear comandos destrutivos de banco de dados com expressão regular Go RE2 (**Alvo da correspondência**: conteúdo de entrada, **Tipo de correspondência**: **Expressão regular**, **Política**: **Bloquear**):

```regex
(?i)\b(drop\s+table|truncate\s+table|mysqldump)\b
```

Exigir aprovação humana antes de enviar alterações ao Git (**Tipo de correspondência**: **Prefixo argv (somente Bash)**, **Política**: **Perguntar**):

```json
["git", "push"]
```

> [!TIP]
> Uma regra de prefixo argv como `["git", "push"]` corresponde a `git push`, `git push --force` e `git push origin main`, pois flags e argumentos adicionais não são restringidos.

## Configurar a aprovação de fallback do modelo

Quando uma chamada está no escopo de interceptação e não corresponde a nenhuma regra estática, a aba **Configuração do modelo** permite que um modelo avaliador decida entre permitir, encaminhar para aprovação humana ou bloquear.

1. Acesse a aba **Configuração do modelo** e ative **Aprovação de fallback do modelo**.
2. Selecione um perfil de LLM dedicado (ou siga o perfil padrão ativo) e escolha o **Modo de avaliação**:
   - **Perguntas fechadas** — avaliação estruturada em que o código do servidor toma a decisão final e falhas são encaminhadas para aprovação humana.
   - **Prompt livre** — o modelo avaliador decide diretamente com base no seu prompt de política.
3. Defina o tempo limite do avaliador e a ação em caso de falha do modelo (recomendado: **Encaminhar para aprovação humana** ou **Bloquear**).
4. Configure o tempo limite de espera humana e a ação padrão após o tempo limite, depois salve a configuração.

## Próximos passos

- Proteja domínios e redes sensíveis globalmente com [Interceptação de ativos](/help?topic=asset-interception).
- Revise chamadas escalonadas e vereditos do modelo em [Registros de aprovação](/help?topic=approval-records).
- Entenda como a interceptação se combina ao isolamento de contêineres em [Sandbox e controle de egresso](/help?topic=sandbox-egress).

<!-- en-sha: 497f5434 -->
