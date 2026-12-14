# Achados

Um achado (finding) é o resultado confirmado e com evidência de uma tarefa: uma vulnerabilidade, configuração incorreta ou observação relevante de segurança.

## Anatomia de um achado

| Campo | Significado |
| --- | --- |
| Severidade | Crítica, Alta, Média, Baixa ou info — a prioridade para o operador. |
| Classe de vulnerabilidade | A categoria técnica (por exemplo, SQL Injection, Stored XSS). |
| Nome | Um identificador curto e único do problema. |
| Resumo / narrativa | O que é o problema, onde foi encontrado e por que importa. |
| Evidência | A prova verbatim, vinculada ao tráfego capturado. |

## Disciplina de evidência

A evidência é o núcleo do modelo de confiança do ARTEX:

- Citações de evidência são **verbatim** — copiadas exatamente da saída da ferramenta ou das respostas HTTP, nunca parafraseadas ou editadas pelo agente.
- Cada item de evidência é **vinculado ao tráfego capturado**: você pode abrir a requisição/resposta exata que prova a alegação, na aba Tráfego ou no visualizador de evidência de tráfego.
- Evidência nunca é reescrita depois. Se a evidência subjacente muda, o relatório que a cita é marcado como **desatualizado**, em vez de ser atualizado silenciosamente.

## Revendo achados

Em **Engajamentos → Achados** você pode:

- Filtrar por tarefa, severidade e classe de vulnerabilidade.
- Abrir um achado para ler a narrativa, a cadeia de evidência e as requisições exatas por trás dele.
- Marcar achados como confirmados ou rejeitados; achados rejeitados saem do relatório.
- Disparar um **reteste** — o agente re-executa a prova e anexa evidência nova (o achado mantém o histórico).

## Modelo de severidade

| Severidade | Significado típico |
| --- | --- |
| Crítica | Comprometimento imediato: exposição total de dados, RCE, bypass de autenticação. |
| Alta | Impacto significativo com exploração confiável. |
| Média | Impacto relevante, porém restrito, ou que exige condições específicas. |
| Baixa | Impacto limitado; oportunidade de hardening. |
| info | Observação sem impacto direto de segurança. |

A severidade é atribuída pelo agente e **editável por você** — o relatório reflete a sua classificação confirmada.

## Achados e o relatório

Somente os achados que você mantém alimentam o relatório. O relatório os agrupa por severidade e inclui a evidência de cada um — veja [Relatórios](/help?topic=reports).
