# Espaço de trabalho e relatórios

Use **Funções → Espaço de trabalho** para inspecionar, enviar, editar e baixar arquivos produzidos pelos agentes, e use a aba **Relatório** de cada tarefa para revisar e copiar os entregáveis do teste de penetração.

![Navegador de diretórios do Espaço de trabalho e painel lateral de pré-visualização](/docs/images/{{locale}}/workspace.webp)

## Explore artefatos no Espaço de trabalho

Abra [Espaço de trabalho](/function/workspace "cta") para navegar pelo diretório de trabalho compartilhado (`?path=` rastreia a pasta atual no histórico do navegador).

| Ação | Comportamento |
| --- | --- |
| **Abrir pasta** | Clique em um diretório ou use a trilha de navegação para subir na árvore. |
| **Pré-visualizar / Editar** | Arquivos de texto abrem no painel lateral com pré-visualização e editor inline; imagens são renderizadas diretamente; arquivos de texto muito grandes exibem a parte final; binários oferecem download. |
| **Enviar** | Faça upload de wordlists personalizadas, scripts de PoC ou documentação do alvo no diretório atual. |
| **Nova pasta** | Crie subdiretórios para organizar os artefatos do engajamento. |
| **Baixar / Excluir** | Exporte arquivos individuais localmente ou remova artefatos temporários. |

> [!WARNING]
> Edições não salvas no editor inline do Espaço de trabalho disparam um aviso ao sair da página. Clique em **Salvar** antes de navegar ou fechar o painel lateral.

## Revise e copie relatórios de tarefas

Quando um engajamento termina (ou após a confirmação dos achados), abra a tarefa em [Tarefas](/function/tasks "cta") e acesse a aba **Relatório**:

1. Revise o **Relatório de teste de penetração (Markdown)** gerado a partir dos achados verificados, do escopo e das evidências da tarefa.
2. Clique em **Copiar** no cabeçalho do cartão para copiar o código-fonte completo em Markdown para a área de transferência e colá-lo no seu modelo de entrega ou rastreador de chamados.

> [!NOTE]
> Se a aba **Relatório** exibir *Ainda não há relatório*, o engajamento ainda não gerou o relatório final ou não possui achados confirmados. Verifique o status da tarefa e os [Achados](/help?topic=findings) primeiro.

## Exporte achados em lote

Quando precisar de um entregável avulso consolidando uma ou mais tarefas:

1. Abra [Achados](/function/findings "cta") e filtre por tarefa, severidade ou estado de verificação.
2. Clique em **Exportar achados**, selecione o escopo (itens selecionados, filtro atual ou todos os achados) e o formato (por exemplo, **Relatório resumo em Markdown (um único arquivo .md)**).
3. O navegador baixa o arquivo gerado automaticamente.

## Arquive espaços de trabalho concluídos

Para liberar espaço em disco local sem perder relatórios, tráfego ou arquivos do espaço de trabalho, arquive tarefas concluídas em [Tarefas](/function/tasks) para o armazenamento configurado em [Logs, telemetria e configurações do sistema](/help?topic=logs-settings).

```bash
# Exemplo: conferir localmente o Markdown do relatório baixado
head -n 40 ./artex-report.md
```

<!-- en-sha: 4fe9a883 -->
