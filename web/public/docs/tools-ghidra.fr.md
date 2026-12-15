# Outils et Ghidra

Gérez les outils de sécurité intégrés et personnalisés dans **IA et outils → Outils**, comprenez comment fonctionne l'extraction de cibles de scripts en mode bac à sable Docker, et activez le sidecar optionnel Ghidra pour l'analyse statique de binaires.

![Gestion des outils](/docs/images/{{locale}}/tools.webp)

[Ouvrir Outils](/system/tools "cta")

## Outils système et outils personnalisés

**IA et outils → Outils** sépare les outils en deux groupes :

- **Outils intégrés** — Outils principaux d'ARTEX (Bash, opérations sur fichiers, HTTP, signalement de constats, `ghidra_*`, etc.). Vous pouvez personnaliser les descriptions, les paramètres par défaut et les liaisons par agent.
- **Outils personnalisés** — Cliquez sur **Créer un outil personnalisé** pour définir des gestionnaires `command`, `script` ou `http` réutilisables et les lier à des agents spécifiques.

> [!NOTE]
> En mode `ARTEX_SANDBOX=required`, Bash et les outils personnalisés `command`/`script` s'exécutent à l'intérieur du worker Docker par tâche, qui utilise les paquets installés dans `Dockerfile.worker` (Bash, curl, utilitaires DNS, Git, jq, shim Nmap, Python). Les outils `http` personnalisés s'exécutent dans le panneau avec application du périmètre de la tâche.

## Extraction de cibles de scripts en mode bac à sable Docker

En mode `ARTEX_SANDBOX=required`, Bash et les gestionnaires personnalisés `command`/`script` rendus s'exécutent derrière le proxy de sortie obligatoire par tâche :

- **Installations par défaut (règles de blocage préremplies actives)** — ARTEX conserve l'analyse classique d'extraction de cibles sur Bash et les corps de scripts car les quatre règles globales de blocage préremplies sont activées. Désactiver les règles globales de blocage uniquement pour contourner cette analyse n'est pas recommandé.
- **Tâches sans règles globales/de tâche de blocage ni règles d'autorisation de tâche actives** — Afficher une URL, un heredoc ou une IP dans un corps Bash/script ne déclenche plus de demandes d'approbation de barrière de cible au moment de l'analyse ; les connexions réseau réelles restent contrôlées par le proxy de sortie par tâche selon le périmètre approuvé.
- **Toujours filtrés** — Les outils HTTP natifs, les gestionnaires `http` personnalisés, les analyses préliminaires de paramètres, les outils distants non gérés, les retests de constats et `ARTEX_SANDBOX=off` conservent toujours la barrière de cible classique.

## Analyse statique de binaires avec Ghidra

ARTEX peut analyser des binaires natifs (ELF, PE, Mach-O, `.so`/`.dll`) via un sidecar optionnel auto-hébergé `ghidra-headless-rest`. L'analyse est purement statique — le sidecar n'exécute jamais le binaire téléversé. Sans lui, ARTEX fonctionne normalement et les outils `ghidra_*` répondent `"Ghidra is not configured"`.

### Activer le sidecar Ghidra

Démarrez ARTEX avec la surcouche Ghidra fournie :

```bash
docker compose -f docker-compose.yml -f docker-compose.ghidra.yml up -d
```

Le sidecar écoute uniquement sur le réseau Docker interne `ghidra-internal` (`http://ghidra:9090`) sans **aucun port publié sur l'hôte** et **aucune sortie Internet** (`internal: true`). Il s'exécute en lecture seule avec `cap_drop: [ALL]`, `no-new-privileges:true`, `mem_limit: 4g`, `cpus: 2.0` et `MAX_CONCURRENT_ANALYSES: 1` (téléversement max 512 Mio).

Pour pointer ARTEX vers un sidecar externe derrière un reverse proxy authentifiant, définissez ces variables dans `.env` :

```bash
ARTEX_GHIDRA_URL=http://ghidra.internal:9090
ARTEX_GHIDRA_API_KEY=your-bearer-token
```

> [!WARNING]
> L'image fournie `biniamfd/ghidra-headless-rest` n'est publiée que pour `linux/amd64` (l'émulation sur arm64 fonctionne mais est beaucoup plus lente) et ne dispose d'aucune authentification intégrée. Ne publiez jamais son port directement sur l'hôte ; utilisez un proxy authentifiant et `ARTEX_GHIDRA_API_KEY` pour un hébergement distant. Supprimez le volume `ghidra-data` à la fin d'une mission.

### Outils Ghidra intégrés

Les sept outils sont intégrés au worker (aucun serveur MCP requis) et tronquent les sorties de lecture à 96 Kio avec une note de troncature explicite :

| Outil | Rôle |
| --- | --- |
| `ghidra_status` | Vérifier la santé, la version et les capacités du sidecar avant la première utilisation |
| `ghidra_analyze` | Téléverser un binaire depuis le répertoire d'exécution confiné du worker et lancer `analyzeHeadless` |
| `ghidra_job` | Suivre l'état de la tâche (`queued`, `running`, `done`, `failed`, `cancelled`, `interrupted`) |
| `ghidra_attack_surface` | Classer les fonctions par score de risque déterministe (`band`, `category`, `min_score`) |
| `ghidra_functions` | Lister et filtrer les fonctions par nom, nom affiché ou adresse |
| `ghidra_decompile` | Renvoyer le pseudocode de type C pour une adresse d'entrée de fonction |
| `ghidra_strings` | Extraire les chaînes imprimables au-dessus d'une longueur minimale |

Les scores de surface d'attaque servent à prioriser la revue, non de preuve — vérifiez toujours les constats dans `ghidra_decompile` et citez le `job_id` ainsi que l'adresse de la fonction. Consultez [Exécution d'outil et enregistrement LLM](/help?topic=tool-execution-llm-records) pour auditer les exécutions d'outils.

## Catalogue de signatures VEDAS hors ligne (CLI)

Si vous maintenez un dépôt local audité de signatures VEDAS (modèles Nuclei et règles Suricata), ARTEX inclut une CLI opérateur ponctuelle permettant de vérifier les manifestes SHA-256 et de parcourir les métadonnées hors ligne sans démarrer le serveur ni monter le catalogue dans les workers :

```bash
artex -vedas-catalog-root "$CATALOG_ROOT" -vedas-revision "$REVIEWED_SHA" \
  -vedas-query CVE-2026 -vedas-limit 20
```

Comme les workers ne reçoivent que leur espace de travail de tâche et ne disposent d'aucun enregistrement d'approbation par modèle, le catalogue est en lecture seule et ne comporte aucune action d'importation ni d'activation automatique. Consultez `docs/vedas-catalog.md` dans le dépôt pour les étapes de préparation des instantanés et de vérification des manifestes.
<!-- en-sha: f45ebbb2 -->
