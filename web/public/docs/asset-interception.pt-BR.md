# Interceptação de ativos

A interceptação de ativos mantém uma **lista global de bloqueio** de domínios, endereços IP, URLs e redes CIDR que o ARTEX nunca deve tocar, independentemente da configuração de escopo de cada tarefa.

![Console de interceptação de ativos](/docs/images/{{locale}}/intercept-assets.webp)

[Abrir Interceptação de ativos](/system/intercept/assets "cta") [Abrir Regras de interceptação](/system/intercept "cta")

## Diferença entre interceptação de ativos e escopo da tarefa

- **Escopo da tarefa** define o que um engajamento está autorizado a testar em uma tarefa específica.
- **Interceptação de ativos** é uma camada global de negação aplicada a **todas as tarefas** e não pode ser contornada por um agente nem por um escopo permissivo.
- **Regras de interceptação** governam *como* ferramentas e comandos executam (permitir, bloquear ou perguntar), enquanto a interceptação de ativos governa *onde* operações são proibidas.

> [!IMPORTANT]
> O ARTEX inclui regras **Embutido** de correspondência aproximada que bloqueiam domínios governamentais (`.gov`, `.gov.cn`) e educacionais (`.edu`, `.edu.cn`). Mantenha-as habilitadas, salvo se possuir autorização formal por escrito para testar esses ambientes.

## Tipos de correspondência suportados

| Grupo | Tipo de correspondência | Exemplo de padrão | Comportamento |
| --- | --- | --- | --- |
| Correspondência exata | **Domínio (exato)** | `prod.example.com` | Bloqueia apenas o hostname exato. |
| Correspondência exata | **IP (exato)** | `203.0.113.10` | Bloqueia um único endereço IPv4 ou IPv6. |
| Correspondência exata | **URL (exata)** | `https://example.com/billing` | Bloqueia exatamente essa URL. |
| Correspondência exata | **Domínio (sufixo)** | `payments.example.com` | Bloqueia o domínio e todos os seus subdomínios. |
| Correspondência aproximada | **Domínio (aproximado)** | `.gov.cn` | Bloqueia qualquer domínio que contenha a substring. |
| Correspondência aproximada | **IP (aproximado)** | `203.0.113.` | Bloqueia qualquer IP que contenha a substring. |
| Correspondência aproximada | **URL (aproximada)** | `/admin` | Bloqueia qualquer URL que contenha o caminho ou substring. |
| CIDR | **Rede CIDR** | `10.0.0.0/8` | Bloqueia todos os IPs dentro da faixa CIDR. |

## Criar uma regra de interceptação de ativos

1. Abra **Sistema → Interceptação de ativos** e clique em **Criar regra**.
2. Selecione o **Tipo de correspondência** (exato, sufixo, aproximado ou CIDR).
3. Informe o **Conteúdo da correspondência** (para regras CIDR, use notação padrão de prefixo como `192.168.0.0/16`).
4. Adicione uma observação explicando por que o ativo está protegido (por exemplo, `Gateway de pagamentos em produção — fora de escopo`).
5. Certifique-se de que a regra esteja habilitada e salve.

Exemplos de entradas para proteger faixas internas de gerenciamento e endpoints de produção:

```text
Rede CIDR:        10.20.0.0/16
Domínio (sufixo): prod.corp.example
URL (aproximada): /internal/billing
```

## Gerenciar regras existentes

- **Alternar**: use o interruptor da linha para desabilitar ou reabilitar temporariamente uma regra sem excluí-la.
- **Editar**: clique no ícone de lápis para ajustar o padrão, o tipo de correspondência ou a observação.
- **Excluir**: clique no ícone de lixeira para remover a regra permanentemente.

> [!TIP]
> Prefira **Domínio (sufixo)** e **Rede CIDR** em vez de regras aproximadas amplas ao proteger ambientes de produção, evitando bloquear alvos de homologação não relacionados.

## Próximos passos

- Combine bloqueios de ativos com políticas de comando em [Regras de interceptação](/help?topic=interception-rules).
- Revise hosts descobertos e inventário em [Ativos e sincronização](/help?topic=assets).
- Configure fronteiras por engajamento em [Tarefas](/help?topic=tasks).

<!-- en-sha: d649739a -->
