# Habilidades (Skills)

Explore, instale, escreva e vincule playbooks reutilizáveis `SKILL.md` em **Sistema → Habilidade** para padronizar a metodologia dos agentes entre engajamentos.

![Biblioteca de habilidades](/docs/images/{{locale}}/skills.webp)

[Abrir Habilidade](/system/skills "cta")

## Como as habilidades funcionam

O ARTEX segue a especificação `agentskills.io`: cada habilidade é um diretório contendo um arquivo `SKILL.md` (frontmatter YAML + instruções em Markdown) e arquivos ou scripts de apoio opcionais.

- **Visibilidade por agente** — Uma habilidade só fica disponível para os agentes que receberem visibilidade explícita (em **Sistema → Habilidade** ou em [Agentes e Dreamer](/help?topic=agents-dreamer)).
- **Carregamento sob demanda** — Os agentes enxergam primeiro o nome e a descrição da habilidade e só carregam o corpo completo do `SKILL.md` quando a tarefa corresponde ao gatilho.
- **Desbloqueio adiado de ferramentas MCP** — Quando uma habilidade está associada a um servidor MCP, as ferramentas desse servidor só são exibidas e desbloqueadas quando a habilidade é carregada, mantendo o catálogo base enxuto.

> [!TIP]
> Mantenha cada habilidade focada em uma única metodologia (como `ghidra`, `api-recon` ou `finding-evidence`). Playbooks curtos e objetivos reduzem o consumo de contexto e aumentam a aderência em modelos menores.

## Criando ou enviando uma habilidade

1. Abra **Sistema → Habilidade**.
2. Escolha um dos dois caminhos:
   - **Criar habilidade** — Escreva o nome, a descrição e o Markdown do `SKILL.md` diretamente no editor.
   - **Enviar arquivo** — Envie um arquivo `.zip` contendo `SKILL.md` (e eventuais arquivos auxiliares na mesma pasta). Se já existir uma habilidade com o mesmo nome, confirme se deseja substituí-la.
3. Selecione os agentes que verão a habilidade assim que ela for criada.

### Estrutura mínima de `SKILL.md`

```markdown
---
name: api-auth-check
description: "Verify broken object-level and function-level authorization on REST APIs. Invoke when an engagement includes authenticated JSON endpoints."
---

# Verificação de autorização em APIs

1. Capture uma requisição base de um usuário de baixo privilégio e registre o ID do recurso.
2. Reenvie a requisição com uma segunda identidade e compare códigos de status e corpos de resposta.
3. Confirme o achado com tráfego HTTP vinculado antes de chamar `report_finding`.
```

> [!IMPORTANT]
> Escreva o campo `description` como uma condição de disparo clara ("o que esta habilidade faz e quando usá-la"). Os agentes dependem desse texto para decidir se carregam a habilidade.

## Gerenciando visibilidade e auditando o uso

- **Conceder ou revogar visibilidade** — Selecione qualquer habilidade na biblioteca para alternar quais agentes podem carregá-la.
- **Visão geral da biblioteca de habilidades** — Acompanhe **Total de habilidades** e **Habilidades não usadas** para revisar playbooks que nunca são chamados ou cujas descrições estão vagas demais para disparar.
- **Exclusão** — Excluir uma habilidade remove-a imediatamente da biblioteca; sessões já em andamento mantêm o conteúdo que já tiver sido carregado no contexto.
- **Guardrails de aprovação** — Mesmo no modo Turbo, alterações persistentes em habilidades iniciadas por agentes continuam exigindo aprovação explícita do operador. Veja detalhes em [Regras de interceptação](/help?topic=interception-rules).

## Corrigindo lacunas de invocação

Quando um agente invoca uma habilidade que não consegue resolver, a página Habilidade mostra a lacuna com a classificação feita no momento da invocação:

- **Existem na biblioteca, não vinculadas ao agente** — o botão *Vincular ao agente* abre a aba Skill do agente com a habilidade destacada; vincule-a e a próxima invocação funciona.
- **Prováveis erros de digitação de uma habilidade existente** — o relatório sugere o nome real; o agente é orientado a tentar novamente uma vez com ele.
- **Não existem na biblioteca** — aute-a ou descarte a linha se foi algo pontual.

Uma lacuna sai da lista aberta quando uma invocação posterior da mesma habilidade pelo mesmo agente funciona. Use `?resolved=1` no feed de lacunas (ou abra a visão de auditoria) para ver as linhas corrigidas.

## Editando habilidades no editor de Markdown

O editor de arquivos de habilidade tem os modos **Editar / Dividido / Visualizar**: edição em texto puro monoespaçado, visualização lado a lado (telas largas) e pré-visualização renderizada. A barra de ferramentas envolve a seleção (negrito, itálico, título, listas, citação, código, link) e `Ctrl+B / Ctrl+I / Ctrl+K` funcionam no campo; `Ctrl+Shift+P` alterna os modos. Alterações não salvas são indicadas na Visualização. O painel opcional de tradução abaixo do editor é apenas uma cópia de leitura — os agentes continuam lendo o arquivo em disco.

## Tours guiados

Cada página principal tem um `?` discreto no cabeçalho que roda um tour curto explicando os campos principais (criação de tarefa, perfis de LLM, concorrência de workers). Páginas sem âncoras caem no tópico correspondente da Central de Ajuda.

<!-- en-sha: 87d2f823 -->
