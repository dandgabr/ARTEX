# Achados

Um achado é um problema de segurança confirmado e respaldado por evidência registrado durante uma tarefa. Use **Engajamentos → Achados** para revisar evidências, vincular tráfego HTTP capturado, disparar retestes e validar avisos publicados antes de exportar relatórios.

![Lista e detalhes de Achados](/docs/images/{{locale}}/findings.webp)

[Abrir Achados](/function/findings "cta")

## Inspecione a anatomia e a gravidade do achado

Cada achado registra:

- **Gravidade** — **Crítico**, **Alto**, **Médio**, **Baixo** ou informativo (editável pelo operador antes da geração do relatório).
- **Classe da vulnerabilidade e narrativa** — categoria técnica, alvo afetado, impacto e passos de reprodução.
- **Tráfego relacionado e PoC** — saída literal de comandos e snapshots imutáveis de trocas HTTP capturadas.

Apenas os achados mantidos aparecem no relatório final. Rejeite falsos positivos ou execute um **Reteste** para que o agente reproduza a prova e anexe evidências novas preservando o histórico.

## Vincule múltiplas evidências de tráfego

A seção **Tráfego relacionado** nos detalhes do achado permite seleção múltipla entre páginas, atribuição de papel, notas, reordenação e desvinculação. Você também pode selecionar vários registros na página **Tráfego** e vinculá-los a um achado existente em uma única ação.

Cada troca vinculada recebe um papel:

| Papel | Finalidade |
| --- | --- |
| `baseline` | Requisição/resposta normal de controle para comparação. |
| `proof` | Requisição/resposta que demonstra diretamente a vulnerabilidade. |
| `verification` | Confirmação adicional ou verificação de impacto. |
| `supporting` | Contexto auxiliar (padrão). |

Os snapshots vinculados são armazenados de forma imutável por hash SHA-256 fora do diretório de tráfego sujeito a limpeza, garantindo que a rotina de limpeza nunca apague evidências de achados. Evidências herdadas de uma tarefa anterior são somente leitura; edite-as na tarefa de origem.

### Habilite o vínculo automático de tráfego pelo agente

A opção de vínculo automático pelo agente (`agent_traffic_binding` em `/api/settings`) vem **desabilitada por padrão** em **Administração → Configurações do sistema**.

- Quando **desligada**, o agente de relatório não pesquisa tráfego bruto nem vincula registros automaticamente; o vínculo manual, a leitura de snapshots salvos e as exportações funcionam normalmente.
- Quando **ligada**, registrar um achado aciona o agente de relatório para verificar registros reais com `traffic_search` / `traffic_get`, vinculá-los com `bind_finding_traffic` e redigir o relatório contra a versão mais recente de `evidence_version`.

```json
{
  "traffic_refs": [
    {"traffic_id": "tx_01a2b3", "role": "baseline", "note": "Normal user request"},
    {"traffic_id": "tx_01a2b4", "role": "proof", "note": "Cross-tenant access response"}
  ]
}
```

> [!NOTE]
> Habilitar `agent_traffic_binding` aumenta o consumo de tokens de LLM porque o agente de relatório inspeciona requisições e respostas antes de vincular. A mudança passa a valer na próxima execução do agente. Se vínculos, papéis, notas ou ordem mudarem após o relatório ser escrito, o relatório é marcado como precisando de atualização.

## Verifique offline um pacote `md-zip` exportado

Ao exportar achados como `md-zip`, o ARTEX empacota `evidence/<finding_id>/<binding_id>/` com `manifest.json`, arquivos `.http` e `.bin`. Quem recebe o arquivo pode validar a integridade offline sem uma instância do ARTEX em execução:

```bash
go build -o artex-evidence-verify ./cmd/artex-evidence-verify
./artex-evidence-verify -sha256 <digest-do-remetente> findings-20260102-150405.zip
```

## Faça triagem de avisos CVE e GHSA

Quando um achado citar um identificador CVE ou GHSA, confirme a aplicabilidade manualmente antes de fechar o relatório:

1. Pesquise o identificador exato na **busca de vulnerabilidades do NVD** (`nvd.nist.gov/vuln/search`) ou no **GitHub Advisory Database** (`github.com/advisories`).
2. Compare o produto afetado, a faixa de versões e as versões corrigidas do aviso com a versão observada no alvo.
3. Registre nas notas de revisão o identificador, a URL do aviso, a data da última atualização e a versão instalada. Se o aviso e a versão observada divergirem, documente a diferença e adie a decisão de aplicabilidade até confirmar.

> [!WARNING]
> Um identificador CVE ou GHSA por si só nunca prova que a versão instalada é vulnerável. Pesquise em bases públicas usando apenas identificadores públicos — mantenha hostnames privados, logs e credenciais dentro do ARTEX.

## Guias relacionados

- [Tráfego, HAR, comparação de identidades e proxies](/help?topic=traffic-proxy) — inspecione e vincule trocas HTTP capturadas.
- [Espaço de trabalho e relatórios](/help?topic=workspace-reports) — gere e exporte entregáveis a partir dos achados confirmados.
- [Glossário](/help?topic=glossary) — definições canônicas dos termos de evidência e proveniência do ARTEX.

<!-- en-sha: 98876a48 -->
