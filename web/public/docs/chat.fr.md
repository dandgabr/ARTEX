# Chat

Utilisez **Chat** (**Vue d'ensemble → Chat**) pour échanger directement avec les agents ARTEX, piloter les investigations de manière interactive, joindre des fichiers et poser des questions annexes sans interrompre un tour en cours.

![Interface de chat ARTEX](/docs/images/{{locale}}/chat.webp)

[Ouvrir Chat](/chat "cta")

## Démarrer et organiser des conversations

1. Ouvrez **Vue d'ensemble → Chat** et sélectionnez un agent (ou choisissez une conversation regroupée par agent dans le panneau gauche).
2. Saisissez votre instruction et envoyez-la pour lancer un tour en streaming ; un badge en direct indique lorsque l'agent travaille activement.
3. Utilisez **Épingler** sur les fils importants pour les garder en haut du panneau, ou repliez les groupes d'agents que vous n'utilisez pas.
4. Joignez des fichiers de référence (tels que des spécifications OpenAPI, des notes de périmètre ou des journaux assainis) avec le bouton trombone avant l'envoi.

> [!NOTE]
> Chat mémorise votre dernière conversation ouverte lorsque vous quittez puis revenez sur `/chat`.

## Piloter les agents avec les mentions et approbations

- Tapez `@` dans la zone de saisie pour référencer des entités ou éléments de contexte pris en charge par le menu de mentions.
- Lorsqu'un appel d'outil interactif déclenche une politique d'interception, une demande d'approbation intégrée apparaît dans la conversation afin que vous puissiez cliquer sur **Approuver** ou rejeter sans quitter le fil.
- Utilisez le bouton d'arrêt pour interrompre un tour en streaming si l'agent part dans la mauvaise direction, puis envoyez une instruction corrective.

## Poser une question annexe avec `/btw`

Lorsqu'un agent est en plein tour et que vous souhaitez clarifier un point sans dévier ni annuler l'exécution principale, utilisez une **Question annexe** :

```text
/btw Which endpoints have you tested so far, and did any return 403?
```

1. Préfixez votre message par `/btw ` (ou cliquez sur le bouton **Question annexe**).
2. Consultez la réponse dans le panneau **Question annexe** pendant que l'agent principal poursuit son tour sans interruption.

> [!TIP]
> Utilisez `/btw` pour vérifier l'avancement, valider des hypothèses ou préparer votre prochaine instruction pendant qu'un scan long ou une séquence d'outils en plusieurs étapes s'exécute.

## Quand utiliser Chat ou Tâches

- Utilisez **Chat** pour les analyses ponctuelles, les vérifications en une étape, l'itération de prompts ou le pilotage interactif d'un agent spécialisé.
- Utilisez **Missions → Tâches** ([Ouvrir Tâches](/function/tasks "cta")) pour des missions complètes cadrées qui nécessitent la décomposition par le planificateur, des workers en parallèle, des graphes de couverture persistants et la génération de rapports formels.

## Guides associés

- [Agents et Dreamer](/help?topic=agents-dreamer) — personnaliser les personas d'agents et les liaisons de modèles.
- [Tâches](/help?topic=tasks) — exécuter des missions structurées et cadrées.
- [Notifications et bot de chat](/help?topic=notifications-chat-bridge) — relier les approbations et mises à jour à Slack, Telegram ou Discord.
<!-- en-sha: e10bc1d9 -->
