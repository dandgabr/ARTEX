# Sincronização de ativos

Importe ativos de um inventário externo para o engajamento via MCP, para que os agentes comecem do que já é conhecido.

## Fonte de dados

- **URL MCP** — o endpoint do inventário externo de onde o ARTEX puxa os dados.
- **Chave de API** — enviada como `X-API-Key`. O campo é só-escrita: deixe vazio para manter o valor armazenado.

Teste a conexão com o botão de atualizar; o cartão de status mostra se a fonte está acessível.

## O que sincronizar

Escolha quais tipos de ativos e campos a sincronização importa (domínios raiz, subdomínios, IPs, serviços, endpoints). Apenas as dimensões selecionadas são importadas; todo o resto permanece intocado.

## Executando uma sincronização

1. Selecione os dados a importar.
2. Clique em **Sync selected**.
3. Confira a contagem importada — os ativos sincronizados entram no inventário do engajamento e passam a ser tratados como descobertos: podem ser re-testados, vinculados a achados e incluídos na cobertura.

A sincronização é manual e explícita de propósito: execute-a quando o inventário externo realmente mudar, para que o grafo de exploração nunca misture estado externo velho com descoberta ao vivo.

> **O escopo importa.** Ativos sincronizados herdam as regras de escopo do engajamento: só são alcançáveis pelos agentes dentro do escopo aprovado, igual aos descobertos.

<!-- en-sha: 56c6cb94 -->
