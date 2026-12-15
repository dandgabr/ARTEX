# Règles de réécriture et hooks de falsification

> [!NOTE]
> La création, la modification, l'activation/désactivation et la suppression des règles de réécriture et des hooks de falsification sont actuellement gérées exclusivement via l'API HTTP administrateur (`/api/traffic/rewrite-rules*` et `/api/traffic/hooks*`). Les hooks de falsification nécessitent également l'interrupteur serveur `ARTEX_TAMPER_HOOKS_ENABLED=1`. La page [Trafic](/function/traffic) affiche le badge **Réécrit**, le filtre de réécriture (**Tous** / **Réécrit** / **Original**) et l'option **Appliquer les règles de réécriture de la capture** dans **Rejouer**.

Les deux mécanismes s'exécutent à l'intérieur du proxy de capture pour muter le trafic HTTP en direct dans les phases `request` et `response`, échouent en mode ouvert (fail open) en cas d'erreur et enregistrent la provenance au niveau des champs dans la table SQLite `exchange_rewrites`. Aucun des deux n'est exposé comme outil d'agent.

## Ordre d'exécution et provenance

Pour chaque échange HTTP transitant par le proxy de capture :

1. Les **règles de réécriture déclaratives** s'exécutent en premier (`priority ASC, id ASC`) dans la phase active.
2. Les **hooks de falsification Go contraints** (lorsque `ARTEX_TAMPER_HOOKS_ENABLED=1`) s'exécutent en second (`priority ASC, id ASC`), en voyant le message après application des règles.
3. La table d'échanges (`exchanges`) conserve toujours la requête **originale** envoyée par le client et la réponse **originale** renvoyée par la cible ; `traffic_search` recherche uniquement dans les valeurs originales, et `traffic_get` affiche `=== REWRITTEN ===` lorsqu'au moins une règle ou un hook s'est appliqué.

> [!WARNING]
> Les règles et les hooks sont des commodités opérateur, pas des contrôles de sécurité. Toute erreur, expiration ou mutation interdite annule atomiquement cette règle ou ce hook et transmet le message précédent inchangé (fail open).

## Règles de réécriture déclaratives (`/api/traffic/rewrite-rules`)

### Points de terminaison d'administration

Toutes les routes exigent `Authorization: Bearer <admin-token>`. Les règles sont toujours créées **désactivées** (`enabled: false`) et stockées chiffrées au repos dans PostgreSQL (`traffic_rewrite_rules`).

| Point de terminaison | Rôle |
| --- | --- |
| `GET /api/traffic/rewrite-rules` | Lister les règles dans l'ordre d'exécution (inclut `load_error` et `last_error` en mémoire). |
| `POST /api/traffic/rewrite-rules` | Créer une règle désactivée. |
| `PUT /api/traffic/rewrite-rules/{id}` | Remplacer une règle de manière atomique. |
| `DELETE /api/traffic/rewrite-rules/{id}` | Supprimer une règle. |
| `POST /api/traffic/rewrite-rules/{id}/toggle` | Activer ou désactiver avec `{"enabled": true\|false}`. |

### Sélecteurs et actions

Tous les sélecteurs d'une règle doivent correspondre (sélecteur absent = correspond à tout) ; les expressions régulières utilisent RE2 (`≤ 1 Kio`).

- **Sélecteurs** : `methods`, `host` (exact ou `*.example.com`), `url_regex`, `headers` (`{name, value_regex}`), `body_regex`, et (phase réponse uniquement) `status` (`404`, `4xx`), `resp_headers`, `resp_body_regex`.
- **Actions** : `set_method`, `set_path_query`, `replace_url` (requête) ; `delete_header`, `set_header`, `replace_header`, `set_body`, `replace_body` (les deux) ; `set_status` (`200..599` sauf `204`/`304`, réponse).
- **Mutations interdites** : le schéma, l'hôte, le port, la méthode `CONNECT` et les en-têtes hop-by-hop/de cadrage (`Host`, `Content-Length`, `Transfer-Encoding`, `Connection`, `Keep-Alive`, `TE`, `Trailer`, `Expect`, `Upgrade`, `Proxy-*`) sont rejetés.
- **Actions sensibles** : définissez `"sensitive": true` pour omettre `value` des lectures API (`"value_set": true`) et ne stocker que des HMAC à clé dans `exchange_rewrites`.
- **Limites** : `100` règles au total (`50` activées), `1 Mio` max par valeur/corps ; les règles modifiant le corps ignorent les réponses binaires, compressées, en streaming, WebSocket ou `≥ 5 Mio` (`StreamLargeBodies`).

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

## Hooks de falsification Go contraints (`/api/traffic/hooks`)

Les hooks de falsification exécutent un sous-ensemble déterministe de Go (`package hook`) dans une VM intégrée au processus, **sans Python ni runtime externe**.

### Activation et points de terminaison d'administration

Définissez `ARTEX_TAMPER_HOOKS_ENABLED=1` dans l'environnement du serveur et redémarrez ARTEX. Lorsqu'elle n'est pas définie ou vaut false, aucun hook n'est chargé sur le proxy.

| Point de terminaison | Rôle |
| --- | --- |
| `GET /api/traffic/hooks` | Lister les hooks dans l'ordre d'exécution (`version`, `load_error`, `last_error`, `enabled_by_env`). |
| `POST /api/traffic/hooks` | Valider l'AST + les sélecteurs et créer un hook désactivé (`version: 1`). |
| `PUT /api/traffic/hooks/{id}` | Valider et mettre à jour un hook (incrémente `version`, enregistre l'historique des révisions). |
| `DELETE /api/traffic/hooks/{id}` | Supprimer un hook et ses versions enregistrées. |
| `POST /api/traffic/hooks/{id}/toggle` | Activer ou désactiver avec `{"enabled": true\|false}`. |
| `GET /api/traffic/hooks/{id}/versions` | Lister jusqu'à 20 révisions stockées (les plus récentes en premier). |
| `POST /api/traffic/hooks/{id}/rollback` | Restaurer une révision antérieure avec `{"version": N}`. |
| `POST /api/traffic/hooks/dry-run` | Tester un hook stocké (`hook_id`) ou en ligne sur une requête/réponse synthétique. |

### Points d'entrée et limites de ressources

- **Hook de requête** : `func OnRequest(req *Request) error` (`Method`, `Path`, `RawQuery`, `Headers`, `Body` modifiables ; `Scheme`, `Host`, `Port` en lecture seule).
- **Hook de réponse** : `func OnResponse(req *Request, resp *Response) error` (`req` en lecture seule ; `resp.Status`, `resp.Headers`, `resp.Body` modifiables).
- **Bibliothèque standard virtuelle autorisée** : `strings`, `bytes`, `encoding/json`, `encoding/base64`, `encoding/hex`, `net/url`, `regexp`, `crypto/sha256`, `crypto/hmac`, `strconv`, `errors`. Les E/S, le réseau, `os`, `time`, `unsafe`, les goroutines et `defer` sont rejetés avec HTTP 400.
- **Limites** : `25 ms` par hook, `100 ms` cumulés par phase, `100 000` pas CPU, `4 Mio` de mémoire, `64 Kio` de source, `1 Mio` de corps, `50` hooks au total (`20` activés).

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

Testez le hook en toute sécurité avant de l'activer :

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

Pour inspecter les échanges réécrits et le comportement de rejeu, consultez [Trafic, HAR, diff d'identités et proxies](/help?topic=traffic-proxy).
<!-- en-sha: 7c410011 -->
