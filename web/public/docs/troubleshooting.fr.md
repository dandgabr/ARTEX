# Dépannage

Référence symptôme-solution pour les profils LLM, les tâches bloquées, les modèles locaux auto-hébergés, le proxy/sortie, l'automatisation du navigateur et le diagnostic par journaux.

[Ouvrir Journaux](/system/logs "cta") [Ouvrir Paramètres système](/system/settings "cta") [Ouvrir LLM](/system/llm "cta")

## Erreurs LLM et fournisseurs

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| La tâche reste en **Planification** et ne déploie jamais de workers | Aucun profil LLM sain, clé API invalide ou disjoncteur fournisseur ouvert | Ouvrez **IA et outils → LLM**, lancez un test de santé sur le profil actif, inspectez l'état du disjoncteur, corrigez les identifiants ou basculez vers un profil de secours. |
| `401 Unauthorized` ou `403 Forbidden` dans les appels LLM | Clé API expirée, révoquée ou pour un autre fournisseur ; mauvais protocole (Anthropic vs compatible OpenAI) | Saisissez à nouveau la clé dans **IA et outils → LLM** et vérifiez que l'URL de base et le protocole correspondent au fournisseur. |
| Limites de débit `429` fréquentes ou tours lents | Trop de workers simultanés partageant une même clé limitée en débit | Réduisez la **Concurrence** dans **Administration → Paramètres système** ou ajoutez des profils secondaires à votre pool de basculement. |
| Rien ne se passe après la création d'une tâche | Le planificateur attend des requêtes LLM en échec ou en expiration | Inspectez **Preuves → Enregistrement LLM** (`/function/llm-records`) pour consulter les codes de statut HTTP exacts et les corps d'erreur. |

## Tâches bloquées ou qui ne démarrent pas

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| « Aucun worker disponible » | La concurrence des workers est à `0` ou le conteneur `artex-runner` est arrêté | Définissez **Concurrence** ≥ 1 dans **Administration → Paramètres système** et vérifiez que `artex-runner` est sain (`docker compose ps`). |
| La tâche échoue immédiatement au démarrage avec une erreur d'isolation | Le conteneur worker a échoué à l'auto-test d'isolation du bac à sable (fréquent sur Docker Desktop macOS/Windows sans la surcouche) | Démarrez avec la surcouche compose desktop (`docker-compose.desktop.yml`). Gardez `ARTEX_SANDBOX=required` activé. |
| Les workers se mettent en pause en cours de tâche sans nouveaux constats | Approbations humaines en attente bloquant des commandes ou cibles filtrées | Ouvrez **Garde-fous → Enregistrements d'approbation** (`/system/intercept/approvals`) ou la vue détaillée de la tâche et autorisez/refusez les demandes en attente. |
| L'exploration s'arrête tôt sans aucun constat | Le périmètre de tâche est trop étroit, injoignable ou bloqué par une règle globale d'actif | Vérifiez le périmètre dans [Tâches](/help?topic=tasks), contrôlez [Interception d'actifs](/help?topic=asset-interception) et inspectez le **Graphe de couverture** de la tâche. |
| Rapport marqué **Obsolète** | Les preuves ont changé après la génération du rapport (retest ou trafic nouvellement lié) | Régénérez le rapport depuis [Espace de travail et rapports](/help?topic=workspace-reports) — les rapports ne sont jamais écrasés silencieusement. |

## Modèles auto-hébergés et locaux (quatre blocages silencieux)

Sur les modèles auto-hébergés (Ollama, vLLM, `llama-server`, LM Studio), quatre erreurs de configuration échouent **sans message d'erreur** : les constats apparaissent, les objectifs restent ouverts et la tâche tourne jusqu'au timeout car `prove_goal` exige des preuves vérifiées.

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Constats signalés, `prove_goal` continue de refuser, objectifs ouverts jusqu'au timeout | **1. La capture du trafic est désactivée** (`traffic_capture` est désactivée par défaut ; les constats HTTP nécessitent du trafic capturé vérifié pour prouver un objectif) | Activez **Capture du trafic** dans **Administration → Paramètres système**. |
| Le trafic est capturé, mais les constats web n'ont toujours pas de trafic lié pour `prove_goal` | **2. La liaison automatique du trafic par l'agent est désactivée** (`agent_traffic_binding` est désactivée par défaut, masquant l'outil de liaison et les champs de trafic de `report_finding`) | Activez **Liaison automatique du trafic par l'agent** dans **Administration → Paramètres système**. |
| Erreurs de dépassement de contexte du serveur de modèle ou longs blocages après de nombreux tours | **3. `context_window_k` laissé à `0`** (ARTEX suppose `200K` par défaut pour `0`, donc les modèles servis à `128K` ou moins débordent avant le début de la compaction) | Définissez **Fenêtre de contexte** sur le profil dans **IA et outils → LLM** légèrement en dessous de la fenêtre servie (par exemple `120` pour un serveur `128K`). |
| De nombreuses intentions atteignent leur limite de temps pendant que le serveur met les requêtes en file | **4. Trop peu d'emplacements parallèles sur le serveur de modèle** (ARTEX émet environ `workers + 3` appels simultanés au modèle) | Augmentez le nombre d'emplacements parallèles du serveur (par exemple `llama-server --parallel 5` pour 2 workers) ou réduisez la **Concurrence**. |
| Les faits citent des sorties d'outils mais ne comptent jamais comme preuve | Exécution d'une version antérieure à `#1098` où les petits modèles omettent `confidence` sur `record_fact` | Mettez à jour ARTEX afin que les faits appuyés sur des outils prennent automatiquement `observed` par défaut. |

> [!TIP]
> Pour confirmer qu'une exécution s'est terminée **par preuve**, vérifiez que chaque objectif atteint cite un constat ou fait probant, que les constats web comportent un trafic lié avec le rôle `proof`, et que la majorité des appels `prove_goal` dans l'activité de la tâche ont été acceptés plutôt que refusés.

## Proxy, sortie et bac à sable

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| L'agent indique ne pas pouvoir joindre la cible | La cible est hors du périmètre autorisé de la tâche ou bloquée par [Interception d'actifs](/help?topic=asset-interception) | Vérifiez que l'hôte/CIDR est dans le périmètre, inspectez `data/egress-audit` sous le répertoire de données de la tâche, approuvez l'entrée de périmètre si elle est autorisée, puis reprenez. |
| Les outils CLI ignorent le **Proxy global** SOCKS5 configuré | La **Capture du trafic** est désactivée, donc les outils doivent respecter `ALL_PROXY` eux-mêmes | Activez **Capture du trafic** dans **Administration → Paramètres système** afin que le proxy MITM contacte le proxy SOCKS5 amont de manière transparente. |
| Téléversement d'archive S3 rejeté | Le mode SSE du bucket ou l'ARN KMS ne correspond pas à `ARTEX_ARCHIVE_S3_SSE` / `ARTEX_ARCHIVE_S3_KMS_KEY_ID`, ou le point de terminaison renvoie des redirections HTTP | Alignez le chiffrement par défaut du bucket, utilisez l'URL HTTPS finale sans redirections et testez avec `go run ./cmd/artex-archive-check`. |

> [!WARNING]
> Ne désactivez jamais `ARTEX_SANDBOX=required` pour contourner une erreur d'isolation — corrigez plutôt le moteur de conteneurs ou la surcouche compose.

## Automatisation du navigateur

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Le navigateur headless ne démarre pas ou plante immédiatement | Mémoire partagée insuffisante (`/dev/shm`) ou capacités de bac à sable Chromium manquantes dans le conteneur runner | Assurez-vous que `artex-runner` dispose d'une allocation mémoire/shm suffisante et inspectez les journaux du runner pour la sortie stderr de Chromium. |
| Erreurs de certificat TLS dans les sessions navigateur | Certificat CA MITM de capture du trafic non approuvé par le contexte navigateur | Redémarrez la tâche après avoir basculé **Capture du trafic** afin que l'environnement worker et le contexte navigateur récupèrent la CA MITM courante. |
| La navigation SPA boucle vers la page de connexion | Cookies de session expirés ou jeton CSRF/anti-bot renouvelé en cours d'exécution | Ouvrez **Preuves → Navigateur** (`/function/browser`), inspectez la session en direct / la capture DOM et rafraîchissez les identifiants ou guidez l'agent via [Chat](/help?topic=chat). |

## Diagnostic via les journaux

Collectez les éléments suivants avant d'escalader ou d'ouvrir un ticket :

1. **Version d'ARTEX** — journalisée au démarrage (`version x.y.z · linux/arm64 · go1.x · listening on :8787`).
2. **Journaux en direct et historiques** — filtrez par `error` ou `warn` dans **Administration → Journaux**, ou exécutez :

```bash
docker compose logs --since 30m artex artex-runner
```

3. **Télémétrie de taille de contexte** — vérifiez la croissance des tokens et le taux de succès du cache par worker/modèle :

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=7&top=10"
```

> [!WARNING]
> Relisez les journaux avant de les partager publiquement. Les journaux backend et les captures de trafic peuvent contenir des identifiants, des cookies de session ou des données cibles sensibles.
<!-- en-sha: cc03969f -->
