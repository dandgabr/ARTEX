# Tableau de bord

Utilisez le **Tableau de bord** (**Vue d'ensemble → Tableau de bord**) pour surveiller les missions actives, la consommation de tokens, les actifs découverts, la santé du trafic HTTP et l'état d'exécution depuis une seule vue.

![Métriques et télémétrie du tableau de bord ARTEX](/docs/images/{{locale}}/dashboard.webp)

[Ouvrir Tableau de bord](/dashboard "cta")

## Vérifier l'état des missions en direct

La ligne de synthèse supérieure donne un aperçu immédiat de l'activité de la console :

- **Tâches actives** — nombre de missions actuellement en planification ou en cours, avec des liens directs vers chaque tâche.
- **Nœuds d'actifs** — total des domaines racines, sous-domaines, adresses IP, applications, services et points de terminaison découverts.
- **Échanges de trafic** — nombre de requêtes et réponses HTTP enregistrées par le proxy.
- **Consommation de tokens** — volume de tokens en entrée, en sortie et lus depuis le cache sur l'ensemble des tâches, accompagné d'une courbe de tendance quotidienne.

> [!TIP]
> Si la **Consommation de tokens** augmente rapidement alors que **Tâches actives** montre une progression bloquée, ouvrez les sessions de la tâche active et vérifiez s'il y a des échecs d'outils répétés ou une fenêtre de contexte locale trop petite.

## Inspecter les constats et l'activité des tâches

Utilisez les panneaux centraux pour prioriser l'attention de l'opérateur :

1. Vérifiez la répartition des **Constats** par sévérité (**Critique**, **Élevée**, **Moyenne**, **Faible** et informatif) et accédez directement aux éléments à fort impact dans [Constats](/function/findings).
2. Parcourez la liste des **Tâches** pour repérer les tâches en attente d'approbation, les exécutions en pause ou les missions récemment terminées prêtes pour le rapport.
3. Consultez la **Répartition des actifs** pour vérifier si la découverte correspond à la surface d'attaque attendue pour votre périmètre.

## Surveiller le trafic et l'état du système

Les panneaux inférieurs exposent la santé opérationnelle sans quitter la vue d'ensemble :

- **Codes de statut du trafic** et **Requêtes récentes** — repérez les pics de `403`/`429` (blocage WAF ou limitation de débit) ou les réponses `5xx` sur les hôtes cibles.
- **État du système** — vérifiez l'état de la **Capture du trafic** et le **Modèle actif** servant actuellement les tours des agents.

> [!NOTE]
> Les métriques du tableau de bord s'actualisent automatiquement tant que l'onglet du navigateur est visible. Passez à **Administration → Journaux** ([Ouvrir Journaux](/system/logs "cta")) lorsque vous avez besoin de traces d'erreur au niveau des conteneurs.

## Guides associés

- [Tâches](/help?topic=tasks) — contrôler le cycle de vie des tâches, la concurrence et le périmètre.
- [Constats](/help?topic=findings) — trier et vérifier les vulnérabilités affichées dans le résumé des sévérités.
- [Journaux, télémétrie et paramètres système](/help?topic=logs-settings) — régler la concurrence des workers et inspecter les journaux d'exécution.
<!-- en-sha: ac16d05d -->
