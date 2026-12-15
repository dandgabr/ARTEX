# Regras de reescrita e tamper hooks

> [!NOTE]
> A criação, edição, ativação e exclusão de regras de reescrita e tamper hooks ocorrem hoje exclusivamente pela API HTTP administrativa (`/api/traffic/rewrite-rules*` e `/api/traffic/hooks*`). Os tamper hooks também exigem a chave de ativação (kill switch) `ARTEX_TAMPER_HOOKS_ENABLED=1` no servidor. A tela de [Tráfego](/function/traffic) exibe o selo **Reescrito**, o filtro de reescrita (**Todos** / **Reescrito** / **Original**) e a opção **Aplicar regras de reescrita de captura** ao **Reproduzir**.

Ambos os mecanismos rodam dentro do proxy de captura para modificar tráfego HTTP ao vivo nas fases `request` e `response`, operam em modo fail-open em caso de erro e registram proveniência por campo na tabela SQLite `exchange_rewrites`. Nenhum deles é exposto como ferramenta para agentes.

## Ordem de execução e proveniência

Para cada troca HTTP que atravessa o proxy de captura:

1. **Regras declarativas de reescrita** executam primeiro (`priority ASC, id ASC`) na fase ativa.
2. **Tamper hooks em subconjunto restrito de Go** (quando `ARTEX_TAMPER_HOOKS_ENABLED=1`) executam em seguida (`priority ASC, id ASC`), recebendo a mensagem já modificada pelas regras.
3. A tabela `exchanges` preserva sempre a requisição **original** enviada pelo cliente e a resposta **original** devolvida pelo alvo; `traffic_search` pesquisa apenas valores originais e `traffic_get` imprime `=== REWRITTEN ===` quando pelo menos uma regra ou hook foi aplicado.

> [!WARNING]
> Regras e hooks são conveniências operacionais, não controles de segurança. Qualquer erro, timeout ou mutação proibida reverte atomicamente aquela regra ou hook e encaminha a mensagem anterior sem alterações (fail open).

## Regras declarativas de reescrita (`/api/traffic/rewrite-rules`)

### Endpoints administrativos

Todas as rotas exigem `Authorization: Bearer <admin-token>`. Toda regra é criada **desativada** (`enabled: false`) e armazenada criptografada em repouso no PostgreSQL (`traffic_rewrite_rules`).

| Endpoint | Finalidade |
| --- | --- |
| `GET /api/traffic/rewrite-rules` | Lista regras em ordem de execução (inclui `load_error` e `last_error` em memória). |
| `POST /api/traffic/rewrite-rules` | Cria uma regra desativada. |
| `PUT /api/traffic/rewrite-rules/{id}` | Substitui uma regra atomicamente. |
| `DELETE /api/traffic/rewrite-rules/{id}` | Exclui uma regra. |
| `POST /api/traffic/rewrite-rules/{id}/toggle` | Ativa ou desativa com `{"enabled": true\|false}`. |

### Matchers e ações

Todos os matchers definidos na regra devem corresponder (matcher ausente = corresponde a tudo); expressões regulares usam sintaxe RE2 (`≤ 1 KiB`).

- **Matchers**: `methods`, `host` (exato ou `*.example.com`), `url_regex`, `headers` (`{name, value_regex}`), `body_regex` e (apenas na fase `response`) `status` (`404`, `4xx`), `resp_headers`, `resp_body_regex`.
- **Ações**: `set_method`, `set_path_query`, `replace_url` (request); `delete_header`, `set_header`, `replace_header`, `set_body`, `replace_body` (ambas); `set_status` (`200..599` exceto `204`/`304`, response).
- **Mutações proibidas**: Esquema, host, porta, método `CONNECT` e cabeçalhos hop-by-hop/enquadramento (`Host`, `Content-Length`, `Transfer-Encoding`, `Connection`, `Keep-Alive`, `TE`, `Trailer`, `Expect`, `Upgrade`, `Proxy-*`) são rejeitados.
- **Ações sensíveis**: Marque `"sensitive": true` para omitir `value` nas leituras da API (`"value_set": true`) e gravar apenas HMACs com chave em `exchange_rewrites`.
- **Limites**: `100` regras no total (`50` ativas), `1 MiB` máximo por valor/corpo; regras que leem ou alteram o corpo ignoram corpos binários, comprimidos, streams, WebSocket ou respostas `≥ 5 MiB` (`StreamLargeBodies`).

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  http://127.0.0.1:8787/api/traffic/rewrite-rules \
  -d '{
    "name": "staging auth header",
    "phase": "request",
    "priority": 10,
    "matchers": {"host": "*.staging.example.com", "methods": ["GET", "POST"]},
    "actions": [
      {"type": "set_header", "name": "Authorization", "value": "Bearer secret", "sensitive": true},
      {"type": "replace_url", "regex": "^/v1/", "value": "/v2/"}
    ]
  }'
```

## Tamper hooks em Go restrito (`/api/traffic/hooks`)

Os tamper hooks executam um subconjunto determinístico de Go (`package hook`) dentro de uma VM em processo, **sem Python e sem runtime externo**.

### Ativação e endpoints administrativos

Defina `ARTEX_TAMPER_HOOKS_ENABLED=1` no ambiente do servidor e reinicie o ARTEX. Quando ausente ou falso, nenhum hook é carregado no proxy.

| Endpoint | Finalidade |
| --- | --- |
| `GET /api/traffic/hooks` | Lista hooks em ordem de execução (`version`, `load_error`, `last_error`, `enabled_by_env`). |
| `POST /api/traffic/hooks` | Valida AST + matchers e cria um hook desativado (`version: 1`). |
| `PUT /api/traffic/hooks/{id}` | Valida e atualiza o hook (incrementa `version` e salva histórico de revisões). |
| `DELETE /api/traffic/hooks/{id}` | Exclui o hook e suas versões armazenadas. |
| `POST /api/traffic/hooks/{id}/toggle` | Ativa ou desativa com `{"enabled": true\|false}`. |
| `GET /api/traffic/hooks/{id}/versions` | Lista até 20 revisões armazenadas (mais recentes primeiro). |
| `POST /api/traffic/hooks/{id}/rollback` | Restaura uma revisão anterior com `{"version": N}`. |
| `POST /api/traffic/hooks/dry-run` | Testa um hook salvo (`hook_id`) ou inline contra uma requisição/resposta sintética. |

### Pontos de entrada e limites de recursos

- **Hook de requisição**: `func OnRequest(req *Request) error` (`Method`, `Path`, `RawQuery`, `Headers`, `Body` editáveis; `Scheme`, `Host`, `Port` somente leitura).
- **Hook de resposta**: `func OnResponse(req *Request, resp *Response) error` (`req` somente leitura; `resp.Status`, `resp.Headers`, `resp.Body` editáveis).
- **Stdlib virtual permitida**: `strings`, `bytes`, `encoding/json`, `encoding/base64`, `encoding/hex`, `net/url`, `regexp`, `crypto/sha256`, `crypto/hmac`, `strconv`, `errors`. E/S, rede, `os`, `time`, `unsafe`, goroutines e `defer` são recusados com HTTP 400.
- **Limites**: `25 ms` por hook, `100 ms` acumulados por fase, `100.000` passos de CPU, `4 MiB` de memória, `64 KiB` de código-fonte, `1 MiB` de corpo, `50` hooks no total (`20` ativos).

```go
package hook

import (
	"crypto/hmac"
	"encoding/json"
)

func OnRequest(req *Request) error {
	sig := hmac.SHA256Hex([]byte("staging-key"), req.Body)
	req.SetHeader("X-Signature", sig)
	return nil
}
```

Teste o hook com segurança antes de ativá-lo:

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  http://127.0.0.1:8787/api/traffic/hooks/dry-run \
  -d '{
    "hook_id": 1,
    "request": {"method": "POST", "url": "https://api.staging.example.com/v1/orders", "body": "{\"id\":42}"}
  }'
```

Para inspecionar trocas reescritas e controlar a reprodução, consulte [Tráfego, HAR, diff de identidade e proxies](/help?topic=traffic-proxy).

<!-- en-sha: 7c410011 -->
