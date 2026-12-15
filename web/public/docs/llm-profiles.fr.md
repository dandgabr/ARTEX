# Profils LLM et modèles locaux

Configurez les fournisseurs de modèles, les pools de basculement et les limites par profil dans **IA et outils → LLM**, et vérifiez les quatre paramètres requis pour que les modèles auto-hébergés terminent les tâches par preuve.

![Configuration des profils LLM](/docs/images/{{locale}}/llm.webp)

[Ouvrir LLM](/system/llm "cta")

## Créer et basculer entre les profils

1. Ouvrez **IA et outils → LLM** et ajoutez un profil pour Anthropic, un point de terminaison compatible OpenAI ou un serveur local (`llama-server`, vLLM, Ollama, LM Studio).
2. Définissez l'**URL de base**, la **Clé API** (si votre point de terminaison l'exige) et l'identifiant du **Modèle**.
3. Définissez **Fenêtre de contexte (K)** sur la taille de contexte utilisable du modèle en milliers de tokens (légèrement inférieure à la fenêtre servie par le serveur). Laissez **Tokens de sortie max** à `0` pour utiliser la valeur par défaut du serveur, ou augmentez-la si un modèle de raisonnement tronque en cours de réflexion.
4. Cliquez sur **Tester la connexion** pour confirmer que le point de terminaison répond avant d'activer le profil.
5. Activez le profil globalement, ou liez-le à un agent spécifique dans [Agents et Dreamer](/help?topic=agents-dreamer).

> [!TIP]
> Réservez les profils de pointe coûteux à un seul agent (tel que le planificateur) en marquant le profil comme exclu des cibles de basculement. Les autres agents n'épuiseront pas son quota lorsque leur propre fournisseur échoue.

## Pools de basculement et rotation des workers

Sous **Pool LLM · Basculement**, ARTEX prend en charge deux stratégies multi-profils :

- **Basculement ordonné** — Les workers partagent le profil actif et basculent vers le profil sain suivant du pool après épuisement du quota ou échecs répétés du fournisseur.
- **Rotation multi-LLM des workers** — Répartit les workers simultanés sur les profils sains pour distribuer les limites de débit.

Utilisez **Tester la connexion** sur chaque profil du pool afin que le basculement ne retombe jamais sur un point de terminaison non vérifié.

## Liste de contrôle : 4 blocages silencieux sur les modèles locaux

ARTEX clôt les objectifs de tâche par preuve : `prove_goal` n'accepte un constat ou un fait que s'il est étayé par une preuve vérifiée. Sur les modèles hébergés de pointe, les valeurs par défaut fonctionnent généralement, mais sur les modèles auto-hébergés quatre paramètres échouent **sans message d'erreur** — les constats apparaissent, les objectifs restent ouverts et la tâche se termine par expiration.

Vérifiez ces quatre points avant de lancer votre première mission sur modèle local :

- [ ] **1. Capture du trafic (`traffic_capture`) activée** — `prove_goal` ne clôt un objectif avec un constat HTTP que lorsqu'un trafic capturé vérifié lui est lié. La capture est désactivée par défaut ; activez-la dans [Paramètres système](/system/settings "cta") (`traffic_capture`).
- [ ] **2. Liaison automatique du trafic par l'agent (`agent_traffic_binding`) activée** — Lorsqu'elle est désactivée (par défaut), les agents ne voient jamais l'outil de liaison ni les champs de trafic de `report_finding`, de sorte que les constats web ne peuvent pas joindre l'échange `proof`. Activez **Liaison automatique du trafic par l'agent** dans **Administration → Paramètres système** (notez que cela consomme des tokens supplémentaires).
- [ ] **3. Fenêtre de contexte (`context_window_k`) explicitement définie** — Laisser `context_window_k = 0` amène ARTEX à supposer une fenêtre de **200K** pour la compaction. Un modèle local servi à 128K ou moins débordera avant le déclenchement de la compaction. Définissez **Fenêtre de contexte (K)** légèrement en dessous de la fenêtre servie (par exemple, `120` pour un contexte de 128K).
- [ ] **4. Assez d'emplacements parallèles sur le serveur de modèle** — ARTEX effectue environ `workers + 3` appels simultanés au modèle (les workers plus le planificateur et l'agent principal). Un nombre d'emplacements trop faible met les requêtes en file d'attente jusqu'à ce que les intentions atteignent leur limite de temps. Pour 2 workers, configurez au moins **5 emplacements parallèles**.

```bash
# Example: llama-server with 5 parallel slots and 128K context per slot
llama-server \
  --model /models/your-model.gguf \
  --host 0.0.0.0 --port 8080 \
  --parallel 5 \
  --ctx-size 655360
```

> [!WARNING]
> Les instructions de prompt seules (demander à un petit modèle local de lier le trafic ou d'étiqueter la confiance) ne sont pas fiables. Appliquez les quatre paramètres ci-dessus au niveau de la plateforme et du serveur.

## Vérifier une exécution sur modèle local

Ne vous fiez pas uniquement au statut de fin de tâche :

| Symptôme | Cause probable |
| --- | --- |
| Constats signalés, `prove_goal` continue de refuser, objectifs ouverts jusqu'au timeout | `traffic_capture` ou `agent_traffic_binding` est désactivé |
| Erreurs de dépassement de contexte ou longs blocages après de nombreux tours | `context_window_k` laissé à `0` sur un modèle ayant une fenêtre plus petite |
| Les intentions atteignent leur limite de temps pendant que le serveur met les requêtes en file | Trop peu d'emplacements parallèles pour `workers + 3` appels simultanés |

Vérifiez les objectifs et le journal d'activité de la tâche : chaque objectif atteint doit citer son constat ou fait probant, et les constats web doivent comporter un trafic lié avec le rôle `proof`. Consultez [Dépannage](/help?topic=troubleshooting) si les appels fournisseur continuent d'échouer.
<!-- en-sha: d6641065 -->
