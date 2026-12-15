# Tâches

Une tâche représente une mission autorisée : un périmètre strict, des objectifs vérifiables facultatifs, ainsi que le planificateur et les agents workers qui exécutent le test dans des bacs à sable isolés.

![Vue de gestion des tâches](/docs/images/{{locale}}/tasks.webp)

[Ouvrir Tâches](/function/tasks "cta")

## Gérer le cycle de vie des tâches

| État | Signification |
| --- | --- |
| Créé | La tâche existe ; le planificateur n'a pas encore démarré. |
| Planification | Le planificateur décompose les objectifs en intentions et construit le plan d'exécution. |
| En cours | Les workers exécutent les intentions dans des bacs à sable isolés. |
| En pause / Bloqué | En attente d'une approbation opérateur, d'une dépendance en échec ou d'une décision du planificateur. |
| Terminé | État terminal ; prêt pour la génération du rapport. |

Utilisez **Pause** et **Reprendre** sur la page de détail de la tâche à tout moment. La mise en pause interrompt toute nouvelle exécution tout en préservant les sessions, le trafic capturé et les constats. L'ajout ou la modification d'un objectif final vérifiable notifie le planificateur et peut relancer une tâche terminée.

## Gérer les requêtes explicites `network_access`

Les workers ne peuvent pas joindre d'hôtes situés hors du **Scope de test** approuvé. Lorsqu'un agent découvre un hôte associé qu'il doit contacter, il appelle `network_access` pour enregistrer son intention sans effectuer de résolution DNS ni ouvrir de connexion :

```json
{
  "host": "api.example.com",
  "reason": "Inspect OAuth token endpoint referenced by login page"
}
```

La plateforme renvoie l'un des trois résultats suivants :

- `in_scope` — déjà couvert par le périmètre approuvé de la tâche (les vérifications d'exécution et les règles du runner s'appliquent toujours lors de l'établissement de la connexion).
- `approval_pending` — crée une ligne **Scope de test** non approuvée ; l'agent attend ou poursuit un travail indépendant au lieu d'interroger en boucle.
- `denied` — bloqué par une règle de blocage d'actif ou un refus strict du runner, même si la barrière de cible de la tâche est désactivée.

Pour approuver un hôte en attente :

1. Ouvrez la tâche et accédez à **Vue d'ensemble → Scope de test**.
2. Ajoutez le domaine ou l'adresse IP exacts pour passer la ligne en attente à l'état approuvé. Les autorisations approuvées s'appliquent à l'ensemble de la tâche, couvrent tous les ports et incluent les sous-domaines.
3. ARTEX actualise le périmètre approuvé avant les commandes de bac à sable et les connexions suivantes.

> [!WARNING]
> La révocation d'une entrée de périmètre s'applique aux opérations suivantes, pas aux connexions déjà ouvertes. Cliquez sur **Pause** sur la tâche si vous avez besoin d'une coupure immédiate.

## Configurer des User-Agents de scanner personnalisés (`task_user_agents`)

Pour les missions où un SOC, une équipe IR ou un opérateur WAF doit corréler le trafic autorisé dans les journaux, activez un User-Agent ARTEX stable par tâche dans `config.json` :

```json
{
  "task_user_agents": {
    "123": {
      "origins": ["https://shop.example.test"],
      "reference": "FS-17"
    },
    "456": {
      "origins": ["http://status.example.test:8080"]
    }
  }
}
```

- Les clés sont des identifiants de tâches entiers positifs existants (sans zéros en tête). Redémarrez ARTEX après modification de `config.json` ; les entrées dont l'ID de tâche n'existe pas au démarrage sont ignorées pour ce processus.
- `origins` doit lister des entrées exactes `scheme://host[:port]` (sans jokers, chemins, paramètres de requête, fragments ni identifiants).
- `reference` est facultatif (1 à 64 lettres ASCII, chiffres, `.`, `_` ou `-`). La tâche `123` envoie `ARTEX-Assessment/1.0 (engagement=FS-17)` ; la tâche `456` envoie `ARTEX-Assessment/1.0`.
- La phase 1 s'applique aux requêtes des outils HTTP personnalisés d'ARTEX (et ne conserve le libellé que tant que les redirections restent sur l'origine initiale). Les en-têtes `User-Agent` explicites par requête ont priorité.

> [!IMPORTANT]
> Traitez le User-Agent uniquement comme des métadonnées de corrélation — ne l'utilisez jamais seul comme liste blanche WAF ni comme preuve d'autorisation. N'incluez ni identifiants de tickets confidentiels, ni secrets, ni données personnelles dans `reference`.

## Corréler le trafic de mission avec les journaux WAF

Comparez hors ligne votre enregistrement d'exécution exporté aux journaux du récepteur défenseur avec Python 3.9+ :

```bash
python3 scripts/assessment_waf_check.py docs/examples/assessment-run.json docs/examples/assessment-waf-events.json
```

Passez `--check-required-ua` lorsqu'un programme exige un User-Agent exact, ou `--task-manifest /path/to/manifest.json` (archive format v3) pour attribuer les événements publics `X-Request-ID` corroborés à une tâche.

## Régler la concurrence des workers

Définissez le nombre de workers simultanés dans **Administration → Paramètres système** ([Ouvrir Paramètres système](/system/settings "cta")). Le paramètre s'applique aux tâches démarrées après la modification : `1` sérialise l'exécution ; `2+` exécute les intentions en parallèle selon les limites de débit de votre LLM.

## Guides associés

- [Exécuter votre première tâche](/help?topic=first-engagement) — parcours minimal du périmètre au rapport.
- [Enregistrements d'approbation](/help?topic=approval-records) — examiner et auditer les décisions opérateur.
- [Bac à sable et contrôle de sortie](/help?topic=sandbox-egress) — fonctionnement de l'isolation des conteneurs et de la médiation par proxy de sortie.
<!-- en-sha: e8f0f55b -->
