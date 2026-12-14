# Relatórios

O relatório é a entrega de uma tarefa: um documento markdown gerado a partir dos achados confirmados.

## Geração

- O relatório é gerado quando a tarefa chega ao estado final (e pode ser regenerado depois).
- Ele é construído a partir dos **achados confirmados** da tarefa, agrupados por severidade, mais um resumo e as lacunas de cobertura observadas durante a execução.
- Seções fixas: título, Resumo, Achados (numerados, cada um com severidade, classe, nome, narrativa e evidência) e Lacunas de cobertura.

## Qualidade e desatualização

Os relatórios são vinculados à evidência que citam:

- Cada relatório registra a **versão da evidência** de que foi construído.
- Se a evidência mudar depois (por exemplo, um reteste produziu evidência nova), o relatório fica marcado como **desatualizado** na interface até ser regenerado.
- Um relatório desatualizado nunca é atualizado silenciosamente — regenere-o para trazer a evidência nova.

## Idioma

O relatório é escrito no idioma configurado para a plataforma: com a interface em português, o relatório exportado é escrito em português (títulos e narrativas). Tokens técnicos — comandos, payloads, trocas HTTP, identificadores de CVE — permanecem na forma original dentro dos blocos de evidência.

## Exportação

- A aba Relatório renderiza o markdown; o botão de copiar copia o documento como está.
- Relatórios exportados são markdown puro: encaixe-os no seu pipeline de relatórios (conversores DOCX/PDF, issues do GitLab, geradores de site estático) sem adaptação.
- Tudo classificado no relatório já está confirmado na aba de achados — o relatório não acrescenta achados por conta própria.

## Dicas de leitura

1. Comece pelo **Resumo** para ter a visão geral do engajamento e a distribuição de severidade.
2. Para cada achado, abra a evidência vinculada no visualizador de tráfego antes de aceitar a alegação — a narrativa é a interpretação do agente; a evidência é a prova.
3. Confira as **Lacunas de cobertura** para entender o que não foi testado, e por quê (intenções bloqueadas, aprovações não concedidas, restrições de escopo).
