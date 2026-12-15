# Serveurs MCP et intégrations

ARTEX participe au Model Context Protocol (MCP) dans deux directions : **consommer des serveurs MCP externes** dans les agents ARTEX via **IA et outils → MCP**, et **exposer ARTEX lui-même** aux IDE externes et clients MCP via `artex-mcp-server`.

![Configuration des serveurs MCP](/docs/images/{{locale}}/mcp.webp)

[Ouvrir MCP](/system/mcp "cta")

## 1. Consommer des serveurs MCP dans les agents ARTEX (`/system/mcp`)

Utilisez **IA et outils → MCP** pour enregistrer des serveurs d'outils externes et accorder la visibilité par agent.

### Serveurs HTTP / SSE distants

1. Ouvrez **IA et outils → MCP** et cliquez sur **Ajouter un serveur MCP**.
2. Choisissez le transport HTTP/SSE, saisissez le point de terminaison Streamable HTTP privé du serveur et configurez tout jeton Bearer via les champs secrets d'ARTEX.
3. Cliquez sur **Actualiser** pour découvrir les outils, puis liez le serveur aux agents cibles (ou associez-le à une [Skill](/help?topic=skills) afin que ses outils ne se déverrouillent qu'au chargement de cette skill).

> [!WARNING]
> Les cibles MCP loopback sont bloquées par défaut. Définir `ARTEX_MCP_ALLOW_LOCAL=1` active l'accès loopback pour **toutes** les connexions MCP du panneau — ne l'activez qu'intentionnellement.

### Conteneurs MCP stdio dédiés à la tâche (`ARTEX_SANDBOX=required`)

Lorsque `ARTEX_SANDBOX=required` est actif, ARTEX n'exécute pas de serveurs MCP stdio locaux sur le panneau. À la place, chaque serveur MCP stdio s'exécute dans un **conteneur Docker dédié par tâche et par nom MCP**, régi par un fichier `mcp-profiles.json` appartenant à l'administrateur et monté en lecture seule dans `artex-runner`.

1. Construisez ou téléchargez l'image MCP sur le moteur Docker du runner (le runner ne télécharge jamais d'images arbitraires à la demande).
2. Créez un fichier de profil appartenant à l'administrateur en dehors de tout espace de travail de tâche, par exemple `/srv/artex/mcp-profiles.json` :

```json
{
  "rea": {
    "image": "artex-mcp-rea:local",
    "command": "/usr/local/bin/rea-task",
    "args": ["mcp"],
    "env": {
      "REA_JADX_HEAP_MIB": "2048"
    },
    "memory_mib": 4096
  }
}
```

3. Montez le fichier en lecture seule sur `artex-runner` et définissez `ARTEX_MCP_PROFILES_FILE=/etc/artex/mcp-profiles.json`, puis recréez le runner.
4. Dans **IA et outils → MCP**, enregistrez un serveur stdio portant le **même nom** (`rea`) et liez-le aux agents souhaités.

Règles d'exécution clés pour les conteneurs MCP stdio :

- **Profil du runner faisant autorité** — En mode bac à sable, les valeurs `image`, `command`, `args`, `env` et `memory_mib` du profil runner remplacent celles du formulaire de l'interface ; les tâches et les LLM ne peuvent pas injecter d'options Docker ni d'images.
- **Espace de travail de tâche partagé, réseau isolé** — Les conteneurs Bash et MCP voient tous deux le répertoire de la tâche sur `/workspace` (système de fichiers racine en lecture seule, uid/gid `10001`, plafond 2 CPU / 256 PID) et rejoignent uniquement le réseau interne de la tâche derrière le proxy de sortie cadré.
- **Aucune variable d'environnement secrète** — La section `env` du profil rejette les noms de type identifiant (`*_KEY`, `*_TOKEN`, `*_PASSWORD`, `*_SECRET`).
- **Découverte liée à la tâche** — Le bouton global **Actualiser** ne peut pas découvrir d'outils sans tâche ; les outils sont découverts lors de la première exécution de la tâche. Mettre en pause ou supprimer une tâche supprime tous ses conteneurs MCP.

## 2. Exposer ARTEX aux IDE (`artex-mcp-server`)

Le binaire `artex-mcp-server` expose une instance ARTEX en cours d'exécution via MCP JSON-RPC 2.0 `stdio` afin que des IDE externes et clients MCP puissent inspecter les tâches, la couverture, les constats, la posture de sortie et les rapports, ou lancer des tâches et des retests de constats via l'API HTTP authentifiée d'ARTEX.

### Compiler et configurer

```bash
go build -trimpath -o artex-mcp-server ./cmd/artex-mcp-server
```

Configurez votre client MCP avec deux variables d'environnement :

| Variable | Requis | Description |
| --- | --- | --- |
| `ARTEX_URL` | Oui | URL de base `http://` ou `https://` d'ARTEX (p. ex. `http://127.0.0.1:8787`). Les identifiants intégrés dans l'URL sont rejetés. |
| `ARTEX_TOKEN` | Recommandé | JWT Bearer opérateur envoyé dans `Authorization: Bearer <token>`. Jamais journalisé ni renvoyé dans les erreurs. |

Exemple de configuration client MCP :

```json
{
  "mcpServers": {
    "artex": {
      "command": "/usr/local/bin/artex-mcp-server",
      "env": {
        "ARTEX_URL": "http://127.0.0.1:8787",
        "ARTEX_TOKEN": "<operator-jwt>"
      }
    }
  }
}
```

### Outils exposés et frontières de sécurité

- **Outils en lecture seule** — `artex_health`, `artex_list_tasks`, `artex_get_task`, `artex_list_findings`, `artex_get_task_coverage`, `artex_get_task_frontier`, `artex_get_task_egress`, `artex_get_task_report`.
- **Actions opérateur** — `artex_create_task`, `artex_start_finding_retest`.
- **Garde-fous stricts** — Les approbations de barrière de cible et d'interception de commandes ne sont **jamais** exposées via MCP (elles restent strictement humaines dans l'interface web). Les redirections HTTP sont refusées pour éviter toute fuite de jeton Bearer, `task_id`/`finding_id` doivent être des entiers positifs, et les charges utiles sont bornées (1 Mio d'entrée JSON-RPC, 512 Kio de réponse HTTP).

Consultez [Bac à sable et contrôle de sortie](/help?topic=sandbox-egress) pour comprendre comment les conteneurs MCP héritent des politiques de sortie de la tâche.
<!-- en-sha: e48cef8f -->
