# Tráfego, HAR, diff de identidade e proxies

Use **Funções → Tráfego** para inspecionar trocas HTTP capturadas, reproduzir requisições, importar/exportar arquivos **HAR 1.2**, comparar sessões de autorização com `diff_identity` e, opcionalmente, ativar listeners de captura não-HTTP.

![Lista de captura de tráfego com filtros, intervalo de captura e inspetor de trocas](/docs/images/{{locale}}/traffic.webp)

## Inspecione, filtre e reproduza tráfego HTTP

Abra [Tráfego](/function/traffic "cta") para inspecionar cada troca HTTP/HTTPS registrada pelo proxy de captura MITM.

- Filtre por `host`, `method`, `path`, `status`, busca livre (`q`), busca no corpo, tamanho da resposta (`resp_min` / `resp_max`), estado de reescrita (**Todos**, **Reescrito**, **Original**) e intervalo de captura no fuso local (**Capturado a partir de** / **Capturado até**).
- Clique em **Limpar filtros** para remover todos os critérios, incluindo os limites de data/hora.
- Selecione qualquer linha (`?exchange=` registra o inspetor no histórico do navegador) para ver cabeçalhos e corpos brutos de requisição/resposta, vincular trocas como evidência em [Achados](/help?topic=findings) ou clicar em **Reproduzir** para editar e reenviar a requisição pelo proxy.

> [!NOTE]
> **Reproduzir** ignora as regras de reescrita de captura por padrão (`apply_rules: false`). Marque **Aplicar regras de reescrita de captura** no painel de reprodução se quiser que as regras ativas de [Regras de reescrita e tamper hooks](/help?topic=traffic-rewrite-tamper) sejam aplicadas à requisição reproduzida.

## Importe e exporte HAR 1.2

O ARTEX suporta **HAR 1.2** tanto pela página de Tráfego (**Importar HAR** / **Exportar HAR**) quanto pela API administrativa.

### Importar HAR (`POST /api/traffic/import/har`)

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @capture.har \
  http://127.0.0.1:8787/api/traffic/import/har
```

- Limites: **32 MiB** para o corpo HTTP bruto (`413` se exceder), **2.000** entradas por HAR (`400` se exceder) e **32 MiB** de bytes decodificados somando requisições e respostas (interrompe de forma limpa com `"truncated": true`).
- Reimportar uma exportação do ARTEX preserva `_artexExchangeId` e ignora duplicatas; HARs externos recebem IDs determinísticos baseados em conteúdo (`har-<sha256>`).
- A importação HAR grava direto no armazenamento: regras de reescrita de captura **nunca** são aplicadas a trocas importadas (`rewritten: false`).

### Exportar HAR (`GET /api/traffic/export/har`)

```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://127.0.0.1:8787/api/traffic/export/har?host=api.example.com&since=2026-06-01T08:00:00Z" \
  -o artex-traffic.har
```

- Reutiliza os mesmos filtros da lista de Tráfego (`host`, `method`, `path`, `status`, `q`, `body`, `rewritten`, `resp_min`, `resp_max`, `since`, `until` em RFC 3339 UTC).
- Limites: **1.000** entradas, **20 MiB** de cabeçalhos + corpos brutos e teto de **31 MiB** no JSON serializado para que toda exportação possa ser reimportada dentro do limite de 32 MiB.
- O truncamento nunca é silencioso: verifique os cabeçalhos `X-ARTEX-HAR-Truncated`, `X-ARTEX-HAR-Truncated-Reason`, `X-ARTEX-HAR-Exported` e `X-ARTEX-HAR-Matched` (além dos campos `_truncated` no objeto `log` do JSON).

## Compare sessões de autorização (`diff_identity`)

`diff_identity` é uma ferramenta de tráfego para agentes (vinculada aos workers por padrão; configurável em [Ferramentas](/system/tools)) que compara duas trocas já gravadas com sessões diferentes para investigar falhas de IDOR/BOLA e autorização em nível de função sem consultar o alvo novamente.

1. Capture uma troca de linha de base com uma conta dona do recurso e uma troca de comparação com outra conta (ou sem sessão) usando o mesmo método, URL e corpo.
2. Localize os dois IDs via `traffic_search` ou pela tela de Tráfego e chame `diff_identity`:

```json
{"baseline_id": "1700000000-0001", "comparison_id": "1700000000-0002"}
```

3. Analise o retorno estruturado: `request_matches`, `credentials` (`same` | `different` | `not_observed` — os valores dos cabeçalhos nunca são retornados), `body_equal` (ignora espaços e ordem de chaves em JSON até 1 MiB, decodificando gzip/deflate/Brotli), até 20 nomes em `changed_json_fields` e `limitations`.

> [!IMPORTANT]
> `diff_identity` nunca atribui veredito de vulnerabilidade. Credenciais diferentes ou duas respostas `200 OK` não provam acesso não autorizado por si só — inspecione a troca completa via `traffic_get` / tela de Tráfego e vincule a evidência em [Achados](/help?topic=findings).

## Proxy HTTP MITM pela UI vs proxies não-HTTP opt-in

Todos os listeners não-HTTP ficam **desativados por padrão**, exigem o gravador de tráfego ativo, aplicam o mesmo target gate e egress governor antes de abrir conexão e salvam registros separadamente no SQLite (`raw_tcp_streams` / `raw_udp_datagrams`) sem criar linhas em `exchanges`.

| Proxy / Listener | Onde configurar | Padrão | Protocolo e armazenamento | Principais restrições |
| --- | --- | --- | --- | --- |
| **HTTP/HTTPS MITM** | Interface web (**Tráfego** / **Configurações do sistema**) | Ativo quando a captura de tráfego está ligada | HTTP/HTTPS → SQLite `exchanges` | Proxy padrão dos agentes (`HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY`). |
| **SOCKS5 TCP (`CONNECT`)** | Variáveis de ambiente: `ARTEX_SOCKS5_ENABLED=1`, `ARTEX_SOCKS5_ADDR` | Desativado (`127.0.0.1:1080`) | TCP bruto → SQLite `raw_tcp_streams` | Somente clientes loopback; IPv4/domínio/IPv6; agentes não migram para SOCKS5 automaticamente. |
| **SOCKS5 UDP (`UDP ASSOCIATE`)** | Variáveis de ambiente: `ARTEX_SOCKS5_UDP_ENABLED=1` (+ `ARTEX_SOCKS5_ADDR`) | Desativado (exige SOCKS5 habilitado) | UDP IPv4 bruto → SQLite `raw_udp_datagrams` | Controle TCP apenas em loopback; somente IPv4; `FRAG != 0` descartado; target gate por datagrama com descarte fail-closed. |
| **Transparent TCP (Linux)** | Variáveis de ambiente: `ARTEX_TRANSPARENT_TCP_ENABLED=1`, `ARTEX_TRANSPARENT_TCP_ADDR` | Desativado (`127.0.0.1:1081`) | TCP IPv4 bruto (`SO_ORIGINAL_DST`) → SQLite `raw_tcp_streams` | Somente Linux IPv4; o operador gerencia regras `REDIRECT` do `iptables`/`nftables` excluindo o UID `artex`; apenas regras de IP/CIDR se aplicam (sem hostname DNS). |

### Exemplo de redirecionamento TCP transparente no Linux (`nftables`)

O ARTEX nunca cria ou altera regras de firewall no host. Exclua o UID `artex` para evitar loops e remova a tabela ao encerrar o teste:

```bash
# Instala regra de redirecionamento para a sub-rede de laboratório 198.51.100.0/24 (exige root ou CAP_NET_ADMIN)
sudo nft -f - <<'NFT'
table ip artex_transparent {
  chain output {
    type nat hook output priority -100; policy accept;
    meta skuid "artex" return
    ip daddr 127.0.0.0/8 return
    ip daddr 198.51.100.0/24 tcp redirect to :1081
  }
}
NFT

# Limpeza completa após o teste
sudo nft delete table ip artex_transparent
```

<!-- en-sha: 904b9458 -->
