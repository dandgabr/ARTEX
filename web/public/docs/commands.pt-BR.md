# Console de execução de ferramentas

Execute ferramentas aprovadas manualmente com as mesmas proteções de sandbox que os agentes usam — útil para verificar uma hipótese sem gastar um turno de agente.

## Executando uma ferramenta

1. Escolha a ferramenta e preencha os argumentos (o formulário segue o schema declarado pela ferramenta).
2. Execute; a execução passa pelo mesmo caminho de permissão e auditoria de uma chamada de agente.
3. Leia o resultado inline — erros aparecem com a mesma mensagem que o agente veria.

## Histórico

A tabela abaixo registra cada execução: hora, tarefa, worker, ferramenta, entrada e resultado. Use-a para reproduzir o que um agente fez, ou para confirmar que uma sonda manual se comportou da mesma forma.

Ferramentas personalizadas também aparecem aqui depois de declaradas em Sistema → Ferramentas. Veja a página de Gravação de LLM para o lado completo de prompt/resposta.

<!-- en-sha: 69d87e46 -->
