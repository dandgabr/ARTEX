# Exécution d'outil et enregistrement LLM

Utilisez **Preuves → Exécution d'outil** pour auditer chaque outil et chaque commande shell exécutés par les agents, et **Preuves → Enregistrement LLM** pour capturer et inspecter les transcriptions brutes prompt/réponse du modèle lors du débogage du comportement des agents.

## Auditer les exécutions d'outils

Ouvrez [Exécution d'outil](/function/commands "cta") pour consulter un journal chronologique de chaque appel d'outil exécuté sur l'ensemble des tâches.

![Tableau d'exécution d'outil avec filtre de tâche, barre de recherche et statistiques d'appels](/docs/images/{{locale}}/commands.webp)

### Filtrer et inspecter les exécutions

- Filtrez par **Tâche** ou saisissez un mot-clé dans la barre de recherche pour filtrer sur les noms d'outils, les commandes shell ou les arguments JSON.
- Pour les appels Bash, ARTEX extrait `{"command":"..."}` afin d'afficher directement la commande brute dans le tableau ; les autres outils affichent leurs arguments JSON mis en forme.
- Cliquez sur une ligne (`?command=` suit le panneau ouvert dans l'historique du navigateur) pour inspecter l'entrée complète, la sortie stdout/stderr, le code de sortie, la durée et l'horodatage.

### Consulter les statistiques d'appels

Cliquez sur **Statistiques d'appels** pour ouvrir la boîte de dialogue **Classement des appels** pour le jeu de données actuellement filtré. Utilisez-la pour repérer les outils bruyants, les échecs répétés ou les pics d'erreurs avant d'ajuster vos liaisons [Outils et Ghidra](/help?topic=tools-ghidra) ou vos [Règles d'interception](/help?topic=interception-rules).

## Enregistrer et inspecter les échanges LLM

Ouvrez [Enregistrement LLM](/function/llm-records "cta") pour inspecter les charges utiles complètes des requêtes et réponses de modèle, les comptes de tokens et la latence par tour.

![Commutateur d'enregistrement LLM, barre de filtres et inspecteur prompt/réponse](/docs/images/{{locale}}/llm-records.webp)

> [!IMPORTANT]
> **L'enregistrement LLM est désactivé par défaut** (`settings.llm_record`). Lorsqu'il est désactivé, le backend n'enregistre aucune charge utile prompt/réponse. Activez le commutateur d'enregistrement sur la page avant de lancer l'exécution que vous souhaitez tracer.

### Filtrer, inspecter et nettoyer les transcriptions

1. Activez **Enregistrement LLM** pour commencer à capturer les tours des agents planificateur, worker et chat.
2. Affinez les enregistrements par **Tâche**, **Session** ou **Modèle** pour isoler une boucle de raisonnement précise.
3. Cliquez sur un enregistrement (`?record=` suit la sélection) pour inspecter la requête JSON formatée, la réponse du modèle, les appels d'outils, la latence et la consommation de tokens ; utilisez les boutons de copie de chaque panneau pour exporter des extraits.
4. Une fois le débogage terminé, désactivez l'enregistrement et utilisez l'action de suppression au niveau de la tâche pour purger les transcriptions LLM stockées pour une tâche donnée.

> [!WARNING]
> Les échanges LLM enregistrés peuvent contenir des données cibles sensibles, des tokens de session et des sorties d'outils. Désactivez l'enregistrement lorsque vous n'avez pas activement besoin d'une analyse forensique au niveau des prompts, et purgez les transcriptions des tâches avant de partager des sauvegardes.

## Corréler les preuves entre les vues

Pour disposer d'une piste d'audit complète d'une mission, associez ces deux vues à :

- [Trafic, HAR, diff d'identités et proxies](/help?topic=traffic-proxy) pour les paquets HTTP bruts produits par une commande.
- [Journaux, télémétrie et paramètres système](/help?topic=logs-settings) pour les journaux d'exécution au niveau processus et la télémétrie de compaction de contexte (`ARTEX_CONTEXT_TELEMETRY`).

```text
# Typical triage workflow
Tool Execution (failed command) -> Traffic (HTTP 403/500) -> LLM Recording (prompt & tool-call args)
```
<!-- en-sha: 6385e39a -->
