# Ativos e sincronização

Use **Funções → Ativos** para navegar, filtrar e organizar a superfície de ataque descoberta durante os engajamentos, e **Funções → Sincronização de ativos** para importar inventários externos como o ScopeSentry.

![Tabela de inventário de ativos com abas de empresas e tipos de ativo](/docs/images/{{locale}}/assets.webp)

## Navegue pelo inventário de ativos

Abra [Ativos](/function/assets "cta") e use o seletor de empresa na barra lateral para restringir todas as abas a um único projeto ou empresa.

A visualização é organizada em sete abas (rastreadas no parâmetro de URL `?tab=`):

| Aba | O que armazena |
| --- | --- |
| **Empresas** | Organizações de nível superior e suas definições reutilizáveis de escopo de ativos. |
| **Domínios raiz** | Domínios apex vinculados a uma empresa ou tarefa. |
| **IP** | Hosts individuais e faixas CIDR. |
| **Subdomínios** | FQDNs descobertos e registros DNS. |
| **Aplicativos** | Identificadores de aplicativos móveis ou web (Bundle IDs, categorias, registros). |
| **Serviços** | Combinações expostas de host/porta/protocolo e banners detectados. |
| **Endpoints** | Métodos HTTP, caminhos e códigos de status observados durante os testes. |

## Pesquise com a DSL de ativos

Use a barra de busca acima da tabela para filtrar ativos por campos estruturados em vez de percorrer páginas manualmente:

```text
host:api.example.com status:200
```

Combine filtros com os controles de paginação (`25`–`200` linhas por página) e clique em **Atualizar** para carregar novos ativos descobertos por workers em execução.

> [!TIP]
> Defina o **Escopo de ativos** de uma empresa uma única vez na aba **Empresas** para anexá-lo ao criar novos engajamentos em [Tarefas](/help?topic=tasks).

## Proteja hosts sensíveis

Entradas no inventário são informativas e não autorizam saída de rede (egress) automaticamente. Para garantir que hosts de produção ou faixas CIDR nunca sejam sondados mesmo se descobertos por um worker, adicione regras de bloqueio em [Interceptação de ativos](/help?topic=asset-interception).

## Sincronize inventários externos

Abra [Sincronização de ativos](/function/sync "cta") para trazer ativos de plataformas externas de reconhecimento para o ARTEX.

![Painel de Sincronização de ativos configurado para o ScopeSentry](/docs/images/{{locale}}/sync.webp)

### Configure o ScopeSentry

1. Na aba **ScopeSentry**, crie a fonte de dados caso ainda não exista.
2. Informe a **URL** base e a **API Key** (`X-API-Key`) do ScopeSentry, salve e ative a fonte.
3. Aguarde o cartão de status confirmar que a fonte está acessível.

### Execute uma sincronização seletiva

1. Escolha a dimensão de sincronização (**Por projeto** ou **Por tarefa**) e selecione os itens que deseja importar.
2. Selecione os tipos de ativo a sincronizar: **Subdomínio**, **Serviço** ou **Aplicativo**.
3. Dispare a sincronização; os registros importados aparecem imediatamente em **Funções → Ativos** e podem ser referenciados em novas tarefas.

> [!NOTE]
> Ativos importados entram no inventário sem liberar saída (egress) automaticamente para os workers. Você continua aprovando o escopo exato de alvos em cada tarefa em [Tarefas](/help?topic=tasks).

<!-- en-sha: a5f55490 -->
