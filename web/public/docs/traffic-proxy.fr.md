# Trafic, HAR, diff d'identités et proxies

Utilisez **Preuves → Trafic** pour inspecter les échanges HTTP capturés, rejouer des requêtes, importer/exporter des fichiers **HAR 1.2**, comparer des sessions d'autorisation avec `diff_identity` et activer éventuellement des écouteurs de capture non-HTTP.

![Liste de capture de trafic avec filtres, bornes temporelles et inspecteur d'échanges](/docs/images/{{locale}}/traffic.webp)

## Inspecter, filtrer et rejouer le trafic HTTP

Ouvrez [Trafic](/function/traffic "cta") pour inspecter chaque échange HTTP/HTTPS enregistré par le proxy de capture MITM.

- Filtrez par `host`, `method`, `path`, `status`, recherche libre (`q`), recherche dans le corps, taille de réponse (`resp_min` / `resp_max`), état de réécriture (**Tous**, **Réécrit**, **Original**) et bornes horaires locales de capture (**Capturé depuis** / **Capturé jusqu'à**).
- Cliquez sur **Effacer les filtres** pour réinitialiser tous les prédicats, y compris les bornes temporelles.
- Sélectionnez n'importe quelle ligne (`?exchange=` suit l'inspecteur dans l'historique du navigateur) pour consulter les en-têtes et corps bruts de requête/réponse, lier des échanges comme preuves sur [Constats](/help?topic=findings), ou cliquez sur **Rejouer** pour modifier et renvoyer la requête via le proxy.

> [!NOTE]
> **Rejouer** contourne par défaut les règles de réécriture de capture (`apply_rules: false`). Cochez **Appliquer les règles de réécriture de la capture** dans le panneau Rejouer si vous souhaitez que les règles activées de [Règles de réécriture et hooks de falsification](/help?topic=traffic-rewrite-tamper) s'exécutent sur la requête rejouée.

## Importer et exporter HAR 1.2

ARTEX prend en charge **HAR 1.2** à la fois sur la page Trafic (**Importer HAR** / **Exporter HAR**) et via l'API d'administration.

### Importer HAR (`POST /api/traffic/import/har`)

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @capture.har \
  http://127.0.0.1:8787/api/traffic/import/har
```

- Limites : **32 Mio** de corps HTTP brut (`413` en cas de dépassement), **2 000** entrées par HAR (`400` en cas de dépassement) et **32 Mio** d'octets décodés au total pour requêtes + réponses (arrêt propre avec `"truncated": true`).
- La réimportation d'un export ARTEX conserve `_artexExchangeId` et ignore les doublons ; les HAR externes reçoivent des identifiants déterministes `har-<sha256>` basés sur le contenu.
- L'import HAR écrit directement dans le magasin : les règles de réécriture de capture ne sont **jamais** appliquées aux échanges importés (`rewritten: false`).

### Exporter HAR (`GET /api/traffic/export/har`)

```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://127.0.0.1:8787/api/traffic/export/har?host=api.example.com&since=2026-06-01T08:00:00Z" \
  -o artex-traffic.har
```

- Réutilise les mêmes filtres que la liste Trafic (`host`, `method`, `path`, `status`, `q`, `body`, `rewritten`, `resp_min`, `resp_max`, `since`, `until` en UTC RFC 3339).
- Limites : **1 000** entrées, **20 Mio** d'en-têtes + corps bruts et un garde-fou JSON de **31 Mio** afin que chaque export puisse toujours être réimporté dans la limite de 32 Mio.
- La troncature n'est jamais silencieuse : vérifiez les en-têtes `X-ARTEX-HAR-Truncated`, `X-ARTEX-HAR-Truncated-Reason`, `X-ARTEX-HAR-Exported` et `X-ARTEX-HAR-Matched` (ainsi que les champs `_truncated` dans l'objet JSON `log`).

## Comparer des sessions d'autorisation (`diff_identity`)

`diff_identity` est un outil de trafic d'agent (lié aux workers par défaut ; configurable dans [Outils](/system/tools)) qui compare deux échanges déjà enregistrés capturés avec des sessions différentes pour investiguer les failles IDOR/BOLA et d'autorisation au niveau fonctionnel sans réinterroger la cible.

1. Capturez un échange de référence avec un compte propriétaire de la ressource et un échange de comparaison avec un autre compte (ou non authentifié) en utilisant la même méthode, URL et corps.
2. Localisez les deux ID d'échange via `traffic_search` ou l'interface Trafic, puis appelez `diff_identity` :

```json
{"baseline_id": "1700000000-0001", "comparison_id": "1700000000-0002"}
```

3. Examinez le résultat structuré : `request_matches`, `credentials` (`same` | `different` | `not_observed` — les valeurs d'en-têtes ne sont jamais renvoyées), `body_equal` (insensible aux espaces et à l'ordre des clés pour le JSON jusqu'à 1 Mio, avec décodage gzip/deflate/Brotli), jusqu'à 20 noms `changed_json_fields`, et `limitations`.

> [!IMPORTANT]
> `diff_identity` n'attribue jamais de verdict de vulnérabilité. Des identifiants différents ou des réponses `200 OK` identiques ne prouvent pas à eux seuls un accès non autorisé — inspectez l'échange complet avec `traffic_get` / l'interface Trafic et liez les preuves via [Constats](/help?topic=findings).

## Proxy HTTP MITM géré par l'interface vs proxies non-HTTP opt-in

Tous les écouteurs non-HTTP sont **désactivés par défaut**, exigent que l'enregistreur de trafic soit activé, appliquent la même barrière de cible et le même gouverneur de sortie avant toute connexion, et stockent les enregistrements séparément dans SQLite (`raw_tcp_streams` / `raw_udp_datagrams`) sans créer de lignes HTTP `exchanges`.

| Proxy / Écouteur | Où configurer | Par défaut | Protocole et stockage | Contraintes clés |
| --- | --- | --- | --- | --- |
| **HTTP/HTTPS MITM** | Interface web (**Trafic** / **Paramètres système**) | Activé lorsque la capture du trafic est active | HTTP/HTTPS → SQLite `exchanges` | Proxy par défaut pour les agents (`HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY`). |
| **SOCKS5 TCP (`CONNECT`)** | Variables d'env. : `ARTEX_SOCKS5_ENABLED=1`, `ARTEX_SOCKS5_ADDR` | Désactivé (`127.0.0.1:1080`) | TCP brut → SQLite `raw_tcp_streams` | Clients loopback uniquement ; IPv4/domaine/IPv6 ; les agents ne basculent pas automatiquement sur SOCKS5. |
| **SOCKS5 UDP (`UDP ASSOCIATE`)** | Variables d'env. : `ARTEX_SOCKS5_UDP_ENABLED=1` (+ `ARTEX_SOCKS5_ADDR`) | Désactivé (nécessite SOCKS5 activé) | UDP IPv4 brut → SQLite `raw_udp_datagrams` | Connexion de contrôle loopback ; IPv4 uniquement ; `FRAG != 0` rejeté ; barrière de cible par datagramme et rejet fail-closed. |
| **TCP transparent (Linux)** | Variables d'env. : `ARTEX_TRANSPARENT_TCP_ENABLED=1`, `ARTEX_TRANSPARENT_TCP_ADDR` | Désactivé (`127.0.0.1:1081`) | TCP IPv4 brut (`SO_ORIGINAL_DST`) → SQLite `raw_tcp_streams` | Linux IPv4 uniquement ; l'opérateur gère les règles `iptables`/`nftables` `REDIRECT` et exclut l'UID `artex` ; les règles IP/CIDR s'appliquent (pas de nom d'hôte DNS). |

### Exemple de redirection TCP transparente Linux (`nftables`)

ARTEX n'installe ni ne modifie jamais les règles du pare-feu hôte. Excluez l'UID `artex` pour éviter les boucles de redirection et supprimez la table une fois les tests terminés :

```bash
# Install redirect rule for lab subnet 198.51.100.0/24 (requires root or CAP_NET_ADMIN)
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

# Clean up completely after testing
sudo nft delete table ip artex_transparent
```
<!-- en-sha: 904b9458 -->
