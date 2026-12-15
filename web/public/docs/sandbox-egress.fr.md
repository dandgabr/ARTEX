# Bac à sable et contrôle de sortie

ARTEX isole l'exécution des tâches du plan de contrôle privilégié à l'aide de workers Docker par tâche, d'un proxy de sortie cadré avec épinglage DNS et d'une séparation stricte entre le périmètre approuvé par l'opérateur et la couverture découverte par les agents.

[Ouvrir Règles d'interception](/system/intercept "cta")

## Architecture et frontières de confiance

Avec `ARTEX_SANDBOX=required` (par défaut), ARTEX répartit les responsabilités entre quatre composants :

```text
artex (panel: API, UI, DB, LLM keys, no docker.sock)
   │  Bearer ARTEX_RUNNER_TOKEN (internal runner-net)
   ▼
artex-runner (:8789, sole holder of /var/run/docker.sock)
   ├── artex-worker-<id>   (uid 10001, read-only rootfs, /workspace:rw only)
   │      │  per-task internal:true network (artex-task-<id>)
   │      ▼
   └── artex-egress-<id>   (HTTP CONNECT :3128, SOCKS5 :1080, DNS pinning)
          │  egress-net (and capture-net when traffic capture is on)
          ▼
       approved target  +  /app/data/egress-audit/<id>/egress.jsonl
```

1. **Panneau (`artex`)** — Exécute l'API, l'interface web, le planificateur, la boucle LLM et les outils base de données uniquement. Il ne monte jamais `/var/run/docker.sock` et refuse de basculer vers une exécution locale lorsque `artex-runner` est indisponible.
2. **Runner (`artex-runner`)** — Seul service montant le socket Docker/Podman, authentifié sur chaque point de terminaison par `ARTEX_RUNNER_TOKEN`. Il crée et nettoie un worker et un proxy de sortie par tâche.
3. **Worker (`artex-worker-<id>`)** — S'exécute sous `10001:10001` avec `--read-only`, `--cap-drop ALL`, `--security-opt no-new-privileges:true`, `--pids-limit 512`, `--cpus 2`, `--memory 2g` par défaut (configurable via `ARTEX_WORKER_MEMORY_MIB` de `512` à `32768`), `tmpfs` borné sur `/tmp` et `/home/exec`, et ne monte que `/app/data/tasks/<id>:/workspace:rw`. Il n'est rattaché **qu'au** réseau interne `artex-task-<id>` (aucune route par défaut).
4. **Proxy de sortie (`artex-egress-<id>`)** — Sert d'intermédiaire pour toutes les connexions HTTP/HTTPS CONNECT (`:3128`) et SOCKS5 (`:1080`) du worker, résout lui-même le DNS avec épinglage (éliminant les fenêtres de DNS rebinding) et écrit des journaux JSONL inviolables dans `/app/data/egress-audit/<id>/egress.jsonl`, que le worker ne peut ni lire ni modifier.

> [!IMPORTANT]
> L'isolation s'applique **par tâche**, et non par worker logique ou par commande. Les appels Bash simultanés au sein d'une même tâche partagent un seul conteneur et `/workspace`. Une expiration de commande ou une rupture de flux supprime le conteneur worker (mettant fin à toutes les commandes concurrentes et processus enfants détachés de cette tâche) tout en préservant `/workspace` pour le worker recréé.

## Sortie refusée par défaut et listes d'exclusion absolue

Une tâche sans périmètre approuvé par l'opérateur a un accès réseau sortant **nul**. Le proxy de sortie évalue les règles dans l'ordre :

1. **Liste d'exclusion inconditionnelle (`ARTEX_NEVER_CIDRS`)** — Aucun périmètre ne peut ouvrir le loopback, les adresses non spécifiées, les adresses lien-local (`169.254.0.0/16`, `fe80::/10`), les points de terminaison de métadonnées cloud (`169.254.169.254`, `168.63.129.16`, `100.100.100.200`, `fd00:ec2::254`, `fd20:ce::254`), les plages d'overlay de gestion (`100.64.0.0/10`, `fd7a:115c:a1e0::/48`), les passerelles bridge Docker, ni les sous-réseaux `egress-net`, `capture-net` et de tâche (y compris les formes mappées/NAT64).
2. **Règles de refus explicites** — Les blocages globaux d'actifs et les règles de tâche `action=block` (`exact_domain`, `domain_suffix`, `fuzzy_domain`, `exact_ip`, `cidr`) sont vérifiés **avant** les listes d'autorisation et sur les adresses IP résolues. Les règles mal formées échouent en mode fermé (fail closed).
3. **Liste d'autorisation** — Suffixes de domaine et plages CIDR approuvés par l'opérateur. Les plages privées RFC1918 et IPv6 non publiques restent refusées sauf autorisation CIDR explicite de l'opérateur.

### Prévention de la dérive de périmètre (`approved_by_operator`)

Seules les actions contrôlées par l'opérateur définissent `approved_by_operator = true` et accordent la sortie réseau au worker :

| Source | Accorde la sortie au worker ? |
| --- | --- |
| Entreprises sélectionnées par l'opérateur à la création de la tâche, interface/API Scope de tâche (`POST /api/tasks/{id}/scope`), recadrage opérateur ou règles d'autorisation de tâche | **Oui** |
| Périmètre ajouté par un agent (`add_task_scope`) ou actifs découverts automatiquement (`insert_assets`) | **Non** (couverture uniquement) |
| Approbation d'une demande de barrière de cible (manuellement ou via le mode Turbo) | **Non** (lève uniquement la barrière d'appel d'outil) |

> [!WARNING]
> Approuver une demande de barrière de cible en attente dans [Enregistrements d'approbation](/help?topic=approval-records) ne lève que la barrière d'appel d'outil. Pour permettre au worker d'atteindre un nouvel hôte, ajoutez-le et approuvez-le dans **Scope de test** sur la page de la tâche. Chaque refus `HTTP 403` du proxy le rappelle explicitement.

## Outils du panneau, capture du trafic et Nmap

- **`WebFetch` côté panneau, HTTP natif et navigateur partagé** — Ils s'exécutent en dehors du conteneur worker et appliquent la même `EgressPolicy` de tâche sur chaque URL, saut de redirection et connexion épinglée. Lorsque la capture du trafic est active, `WebFetch` et les appels HTTP du proxy d'enregistrement épinglent leur connexion amont via la politique de tâche afin que le DNS rebinding ne puisse pas la contourner.
- **Capture du trafic des workers** — Lorsque `traffic_capture` est activé, `artex-egress-<id>` chaîne les requêtes HTTP(S) autorisées vers le proxy d'enregistrement du panneau (`artex:8788` sur `capture-net`) avec un jeton de capture par démarrage, et le proxy d'enregistrement renvoie la connexion amont vers la branche directe du proxy de sortie (`:3129`). Si le proxy d'enregistrement est injoignable, les requêtes échouent en `502` plutôt que de contourner la capture. Le trafic SOCKS5 est filtré par le proxy mais non enregistré.
- **Shim Nmap** — Comme les workers n'ont aucune route par défaut, `/usr/local/bin/nmap` est un shim TCP-connect sur SOCKS5 via `artex-egress-<id>`. Les scans SYN bruts, UDP, ICMP, `-sV`, `-sC` et `-O` sont refusés ; les ports non ouverts renvoient `inconclusive` car les refus du proxy et les ports fermés sont indiscernables.
- **Retests de constats** — Chaque retest obtient un worker, un proxy et un espace de travail temporaires (`tasks/retest-<conversation-id>`) héritant du périmètre actuellement approuvé par l'opérateur sur la tâche source, puis nettoie les conteneurs à la fin.

## Inspecter la sortie appliquée et les limites connues

Ouvrez l'onglet **Vue d'ensemble** de la tâche et consultez la carte **Sortie de la tâche** (alimentée par `GET /api/tasks/{id}/egress`) pour inspecter le mode bac à sable actif, les `domains` et `cidrs` exacts transmis à `artex-egress-<id>`, ainsi que les entrées récentes de `egress.jsonl`.

Gardez ces limites architecturales à l'esprit lors de l'audit d'une mission :

- **Tunnels opaques vs indexation d'URL** — `egress.jsonl` journalise les métadonnées de connexion (`task`, `time`, `host`, `port`, IP résolue, protocole, décision, octets). Les entrées CONNECT et SOCKS5 n'indexent pas les URL complètes ; activez la [Capture du trafic](/help?topic=traffic-proxy) lorsque vous avez besoin de preuves HTTP requête/réponse complètes.
- **Sauts distants secondaires** — Ni Docker ni le proxy de sortie ne contrôlent le réseau sortant d'une cible distante (par exemple, si la cible autorisée A effectue une requête SSRF vers B).
- **Mode dégradé (`ARTEX_SANDBOX=off`)** — Optionnel pour le développement local uniquement. Affiche une bannière d'avertissement au démarrage et inscrit `sandbox=off` dans les journaux d'événements des tâches. Ne l'utilisez jamais dans des environnements partagés ou non fiables.

Consultez [Tâches](/help?topic=tasks) et [Interception d'actifs](/help?topic=asset-interception) pour configurer les périmètres et listes de blocage.
<!-- en-sha: 45b1d677 -->
