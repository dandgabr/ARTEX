# Console d'exécution des outils

Exécutez manuellement des outils approuvés avec les mêmes garde-fous de bac à sable que les agents — utile pour vérifier une hypothèse sans dépenser un tour d'agent.

## Exécuter un outil

1. Choisissez l'outil et remplissez ses arguments (le formulaire suit le schéma déclaré de l'outil).
2. Exécutez ; l'exécution passe par le même chemin de permission et d'audit qu'un appel d'agent.
3. Lisez le résultat en ligne — les erreurs affichent le même message que verrait l'agent.

## Historique

Le tableau ci-dessous enregistre chaque exécution : heure, tâche, worker, outil, entrée et résultat. Utilisez-le pour reproduire ce qu'un agent a fait, ou pour confirmer qu'une sonde manuelle s'est comportée pareil.

Les outils personnalisés apparaissent ici une fois déclarés dans Système → Outils. Voir la page d'enregistrement LLM pour le côté prompt/réponse complet.

<!-- en-sha: 69d87e46 -->
