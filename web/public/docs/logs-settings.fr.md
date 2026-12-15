# Journaux, télémétrie et paramètres système

Utilisez **Administration → Journaux** pour inspecter l'activité d'exécution en direct, **Administration → Paramètres système** pour ajuster le comportement global, et les variables d'environnement pour configurer la télémétrie de contexte LLM et le stockage d'archives de tâches sur S3.

[Ouvrir Journaux](/system/logs "cta") [Ouvrir Paramètres système](/system/settings "cta")

## Journaux système

![Console des journaux système](/docs/images/{{locale}}/logs.webp)

**Administration → Journaux** diffuse les journaux du backend via Server-Sent Events (`/api/logs/stream`) et vous permet de remonter dans l'historique persisté (`/api/logs/history`).

- **Filtrer (texte / tag)…** — recherche des sous-chaînes dans le message de journal ou le tag de sous-système (par exemple, `engine`, `planner`, `work#1`, `guard`, `tgbot`).
- **Boutons de sévérité** — basculent entre **Tous**, `info`, `warn` et `error`.
- **Pause / Effacer** — fige le défilement automatique lors de l'analyse d'un pic, ou efface la vue locale.
- **Charger les journaux plus anciens** — récupère les lots antérieurs stockés avant le tampon circulaire en direct.

> [!TIP]
> Lors du diagnostic d'une commande bloquée ou d'un refus de sortie, filtrez par `guard` ou par le tag du worker (tel que `work#1`) pour isoler la règle exacte ou l'écart de périmètre.

## Paramètres système

![Console des paramètres système](/docs/images/{{locale}}/settings.webp)

Ouvrez **Administration → Paramètres système** pour ajuster les commutateurs d'exécution :

| Paramètre | Rôle |
| --- | --- |
| **Capture du trafic** | Achemine tout le trafic HTTP des agents via le proxy MITM d'enregistrement et injecte les outils `traffic_search` / `traffic_get`. Désactivée par défaut ; requise pour des constats HTTP prouvables. |
| **Liaison automatique du trafic par l'agent** | Permet à l'agent de rapport de rechercher et lier automatiquement les échanges HTTP capturés lors de la création de constats (désactivée par défaut ; augmente la consommation de tokens). |
| **Rétention du trafic** | Supprime le trafic HTTP enregistré datant de plus de `N` jours (`0` conserve indéfiniment). Les copies de preuves liées aux constats sont préservées ; cliquez sur **Purger maintenant** pour exécuter immédiatement. |
| **Concurrence · nombre d'agents workers** | Nombre d'agents workers simultanés par tâche (`3` par défaut). S'applique aux nouvelles tâches démarrées. |
| **Proxy global** | Achemine le trafic cible via un proxy `http`, `https` ou `socks5`. Lorsque la capture du trafic est active, sert d'amont au proxy MITM afin que même les outils ignorant `ALL_PROXY` respectent SOCKS5. |
| **Injection des contraintes d'opération** | Active/désactive l'injection des contraintes d'autorisation/refus de la tâche dans les prompts du **planificateur** et du **worker** (tous deux activés par défaut). |
| **Recherche web** | Interrupteur principal et sélection du fournisseur (`DuckDuckGo`, `Brave`, `Tavily`, `Keenable` ou `DeepSeek`) avec proxy de sortie dédié facultatif et **Tester la recherche**. |
| **Profil de bruit / DNSLog / Vérification SSRF** | Contrôle l'agressivité du scan, les paramètres de callback OOB Interactsh et les sondes de vérification SSRF. |
| **Scripts personnalisés · Interpréteur Python** | Chemin explicite vers un binaire Python ou un venv pour les outils de scripts personnalisés (détecté automatiquement si vide). |
| **Fonctionnalités expérimentales** | Active/désactive `noa context compaction` (remplace la compaction intégrée pour les nouvelles exécutions). |
| **Raccourci d'envoi dans le chat** | Préférence de raccourci locale au navigateur (stockée dans `localStorage`, non synchronisée entre navigateurs). |

## Télémétrie de contexte LLM

La télémétrie de contexte par appel basée uniquement sur la taille (`ARTEX_CONTEXT_TELEMETRY`) est **activée par défaut**. Elle enregistre les longueurs en octets, les nombres de messages/outils et la consommation de tokens dans la table PostgreSQL `llm_context` sans stocker le corps des prompts ni des outils.

Interrogez la synthèse agrégée (JWT administrateur requis) :

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=30&top=20"
```

- **Désactiver la télémétrie** : définissez `ARTEX_CONTEXT_TELEMETRY=0` (ou `false`, `off`, `no`) et redémarrez ARTEX.
- **Purger les anciennes lignes** :

```sql
DELETE FROM llm_context WHERE ts < now() - interval '30 days';
```

- **Découpage du préfixe de cache des workers** : `ARTEX_CACHE_PREFIX` est **activé par défaut** afin que les workers frères d'une même tâche partagent un préfixe de prompt système statique mis en cache (`System[0]` avant `DynamicBoundary = 1`). Définissez `ARTEX_CACHE_PREFIX=0` pour revenir à l'ancien prompt non découpé.

## Stockage d'archives de tâches (S3)

Les archives de tâches utilisent le disque local par défaut. Pour déplacer les paquets froids `.tar.zst` vers un bucket compatible S3 tout en conservant **Archiver**, **Restaurer** et **Supprimer** dans l'interface, configurez ces variables d'environnement serveur et redémarrez ARTEX :

```dotenv
ARTEX_ARCHIVE_STORAGE=s3
ARTEX_ARCHIVE_S3_ENDPOINT=https://s3.us-east-1.amazonaws.com
ARTEX_ARCHIVE_S3_REGION=us-east-1
ARTEX_ARCHIVE_S3_BUCKET=your-artex-archives
ARTEX_ARCHIVE_S3_PREFIX=artex/tasks
ARTEX_ARCHIVE_S3_SSE=AES256
```

- **Chiffrement** : `ARTEX_ARCHIVE_S3_SSE` prend en charge `AES256` (SSE-S3, par défaut) ou `aws:kms` (SSE-KMS, avec ARN complet facultatif dans `ARTEX_ARCHIVE_S3_KMS_KEY_ID`). ARTEX vérifie les métadonnées de chiffrement via `HEAD` et effectue une relecture SHA-256 complète avant de supprimer les fichiers locaux.
- **Identifiants** : utilise la chaîne d'identifiants par défaut du SDK AWS (rôles EC2/ECS, profils partagés) ou les surcharges dédiées `ARTEX_ARCHIVE_S3_ACCESS_KEY_ID` / `ARTEX_ARCHIVE_S3_SECRET_ACCESS_KEY`. ARTEX retire les variables d'identifiants d'archive de l'environnement du processus au démarrage afin que les shells d'agents et serveurs MCP ne les héritent jamais.
- **Points de terminaison path-style** : définissez `ARTEX_ARCHIVE_S3_PATH_STYLE=true` pour MinIO ou les serveurs S3 path-style.

Vérifiez en direct les permissions du bucket (téléversement, vérification, téléchargement, suppression) avant d'archiver des tâches de production :

```bash
go run ./cmd/artex-archive-check
```

> [!IMPORTANT]
> Le stockage d'archives S3 est un stockage à froid de tâches, pas une sauvegarde complète de l'installation. Sauvegardez toujours PostgreSQL, le répertoire local `data/` (y compris les journaux de nettoyage `data/archives/tasks/.remote`) ainsi que vos clés/rôles de chiffrement.

## Étapes suivantes

- Inspectez les métriques des workers en direct sur le [Tableau de bord](/help?topic=dashboard).
- Diagnostiquez les erreurs d'exécution à l'aide de [Dépannage](/help?topic=troubleshooting).
- Gérez les artefacts de tâches et livrables dans [Espace de travail et rapports](/help?topic=workspace-reports).
<!-- en-sha: 6efa5ef8 -->
