# Executar sua primeira tarefa

Com um perfil de LLM saudável ativo, você pode iniciar um engajamento autorizado, acompanhar o Planner e os Workers, aprovar ações protegidas e exportar o relatório.

![Lista de tarefas e ciclo de vida](/docs/images/{{locale}}/tasks.webp)

## 1. Crie uma tarefa com escopo definido

1. Acesse **Engajamentos → Tarefas** ([Abrir Tarefas](/function/tasks "cta")).
2. Clique em **Nova tarefa** e dê um nome claro ao engajamento.
3. Defina o **Escopo do teste** apenas com os alvos autorizados (domínios, hosts ou CIDRs), por exemplo:

```text
app.staging.example.test
api.staging.example.test
10.20.30.0/24
```

4. Adicione **objetivos finais verificáveis** concisos (por exemplo, "Verificar fronteiras de autenticação em `/api/v1` e checar rotas administrativas expostas").
5. Crie e inicie a tarefa.

> [!TIP]
> Comece com um escopo enxuto. Escopos precisos mantêm os workers focados, reduzem o consumo de tokens e evitam bloqueios desnecessários de saída.

## 2. Acompanhe a execução e gerencie aprovações

Abra a página de detalhes da tarefa para monitorar o progresso em tempo real:

1. Observe o **Planner** decompor os objetivos em intenções e despachar **Workers** isolados.
2. Inspecione sessões ao vivo, ativos descobertos e o tráfego HTTP capturado conforme os testes avançam.
3. Se uma ação acionar uma salvaguarda ou solicitar acesso a um host fora do escopo, revise e clique em **Aprovar** ou rejeite na própria tarefa ou em **Salvaguardas → Registros de aprovação** ([Abrir Registros de aprovação](/system/intercept/approvals "cta")).

> [!NOTE]
> Uma aprovação pendente pausa apenas a intenção afetada. Outras intenções independentes continuam em execução.

## 3. Revise achados e exporte o relatório

1. Acesse **Engajamentos → Achados** ([Abrir Achados](/function/findings "cta")) ou a aba **Achados** da tarefa para inspecionar problemas confirmados e suas evidências HTTP vinculadas.
2. Ajuste a gravidade ou rejeite qualquer achado que não deva constar na entrega.
3. Abra **Engajamentos → Espaço de trabalho** ([Abrir Espaço de trabalho](/function/workspace "cta")) ou a aba de relatório da tarefa para gerar e exportar o relatório final.

## Próximos passos

- Conheça estados de tarefa, solicitações `network_access` e User-Agents personalizados em [Tarefas](/help?topic=tasks).
- Entenda vínculo de evidências, retestes e triagem CVE/GHSA em [Achados](/help?topic=findings).
- Personalize e exporte entregáveis em [Espaço de trabalho e relatórios](/help?topic=workspace-reports).

<!-- en-sha: 3fb4eeab -->
