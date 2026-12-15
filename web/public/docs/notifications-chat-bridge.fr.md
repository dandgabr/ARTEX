# Notifications et bot de chat

ARTEX sépare les **notifications sortantes** (envoi d'alertes de constats vers le chat, par e-mail ou via webhooks) du **bot de chat entrant** (dialoguer avec ARTEX et approuver des actions depuis Telegram). Vous pouvez utiliser chaque fonctionnalité indépendamment ou activer les deux ensemble.

[Ouvrir Notifications](/system/notify "cta") [Ouvrir Bot de chat](/system/chat-bridge "cta")

## Notifications sortantes

![Console des notifications](/docs/images/{{locale}}/notify.webp)

### Configurer les paramètres globaux de notification

Ouvrez **Administration → Notifications** et vérifiez **Paramètres globaux** :

- **URL de retour** — URL de base publique de votre console ARTEX (par exemple, `https://artex.example.com`). Utilisée pour les boutons « Voir les détails » dans les notifications et les liens dans les réponses du bot de chat.
- **Intervalle de synthèse (minutes)** — fenêtre de regroupement (1–1440) pour les canaux en mode **Synthèse**.
- **Longueur du résumé (caractères)** — longueur maximale du résumé d'un constat (`0` désactive la troncature, max `4000`).
- **Actifs listés par constat** — nombre maximal d'actifs affectés affichés par alerte (`0` les liste tous, max `50`).

### Ajouter un canal de notification

1. Cliquez sur **Ajouter un canal** sous l'onglet **Canaux**.
2. Saisissez un **Nom** de canal et choisissez un type :
   - **Slack** (URL de webhook entrant)
   - **Microsoft Teams** (URL de webhook de flux Power Automate ; les anciens connecteurs Office 365 ne sont pas acceptés)
   - **Telegram** (`Bot Token`, `Chat ID`, `API URL` auto-hébergée facultative)
   - **E-mail** (serveur SMTP, port `587` avec STARTTLS ou `465` avec **TLS implicite**, identifiants, `From`, `Recipients` séparés par des virgules)
   - **Webhook générique** (URL cible, méthode HTTP, en-têtes personnalisés `KEY=VALUE`, modèle de corps Go facultatif)
   - **DingTalk**, **Feishu** ou **WeCom** (URL de webhook et secret de signature facultatif)
3. Choisissez le mode **Temps réel** ou **Synthèse** et configurez les filtres : sévérité minimale (`Low`, `Medium`, `High`, `Critical`), mots-clés d'inclusion/exclusion de classe de vulnérabilité, identifiants de tâches, identifiants d'actifs et notifications de changement de statut.
4. Enregistrez et cliquez sur **Tester** pour vérifier la livraison. Suivez les nouvelles tentatives et erreurs dans l'onglet **Journal de livraison**.

Exemple de modèle de corps **Webhook générique** (utilisez toujours `{{json ...}}` pour les champs chaîne afin que les guillemets dans les titres ne cassent jamais le JSON) :

```json
{
  "title": {{json .Title}},
  "count": {{.Count}},
  "url": {{json .HomeURL}},
  "items": [
    {{- range $i, $it := .Items -}}
    {{- if $i }},{{ end -}}
    {"name": {{json $it.Name}}, "severity": {{json $it.Severity}}, "detail": {{json $it.DetailURL}}}
    {{- end -}}
  ]
}
```

## Bot de chat entrant (Telegram)

![Console du bot de chat](/docs/images/{{locale}}/chat-bridge.webp)

Le bot de chat se connecte par long polling HTTPS sortant (`getUpdates`), de sorte qu'ARTEX ne nécessite **aucun port entrant**.

### Connecter et autoriser vos discussions

1. Créez un bot dédié avec `@BotFather` et copiez son jeton. Ne partagez pas un jeton déjà utilisé par un autre poller ou webhook.
2. Ouvrez **Administration → Bot de chat**, collez le **Jeton du bot**, activez **Activé** et cliquez sur **Enregistrer**.
3. Cliquez sur **Tester la connexion** pour vérifier l'identité du bot. La carte **Statut** passe à **En ligne** dès le démarrage du polling.
4. Lorsque **ID de discussions autorisés** est vide, le bot ne répond à aucune discussion. Envoyez un message quelconque au bot depuis votre discussion privée ou votre groupe — il répond une fois avec un refus indiquant l'ID de la discussion.
5. Collez les ID de discussions (un par ligne ; les ID de groupes sont négatifs, par exemple `-1001234567890`) dans **ID de discussions autorisés**.
6. Pour les groupes, ajoutez également les ID utilisateur numériques des opérateurs autorisés dans **ID utilisateur autorisés (groupes)**. Les membres du groupe non listés reçoivent un refus indiquant leur ID utilisateur.
7. Enregistrez. Les modifications s'appliquent immédiatement sans redémarrer ARTEX.

> [!WARNING]
> Chaque membre d'un groupe autorisé peut lire tous les messages que le bot y envoie (listes de tâches, constats et demandes d'approbation). N'autorisez que des groupes dont chaque membre est habilité à consulter les métadonnées de mission.

### Commandes du bot et approbations à distance

| Commande | Action |
| --- | --- |
| `/tasks` | Lister les 10 tâches les plus récentes (épinglées en premier) avec statut et nombre de constats. |
| `/task <id>` | Sélectionner la tâche active pour cette discussion (omettez `<id>` pour afficher la sélection courante). |
| `/pause [id]` | Mettre en pause la tâche sélectionnée ou indiquée. |
| `/resume [id]` | Reprendre la tâche sélectionnée ou indiquée. |
| `/findings [id]` | Afficher le nombre de constats et les 10 constats les plus sévères. |
| `/whoami` | Afficher l'ID de la discussion courante et votre ID utilisateur. |
| `/help` | Afficher la liste des commandes. |

Tout message qui n'est pas une commande est transmis à l'**agent principal** de la tâche sélectionnée (la même conversation que celle affichée dans [Chat](/help?topic=chat)).

Lorsqu'une règle d'interception ou une barrière de cible demande une approbation sur la tâche sélectionnée, le bot publie des boutons à usage unique **Autoriser** et **Bloquer** (valides 30 minutes, protégés par un nonce SHA-256 à usage unique) et enregistre l'approbateur sous la forme `telegram:<user id>` dans [Enregistrements d'approbation](/help?topic=approval-records).

> [!NOTE]
> **Envoyer des extraits de texte** est désactivé par défaut : les réponses n'incluent que des libellés fixes, titres, statuts, compteurs et liens. Ne l'activez que si la discussion est autorisée à recevoir des réponses d'agents filtrées (blocs de code supprimés, identifiants courants masqués, plafonnés à 1 500 caractères).

### API du pont de chat

Les administrateurs peuvent également gérer le pont de chat via l'API HTTP authentifiée :

```bash
# Inspect status and masked configuration
curl -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges

# Test the stored Telegram token
curl -X POST -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges/telegram/test
```

## Étapes suivantes

- Auditez les approbations distantes et web dans [Enregistrements d'approbation](/help?topic=approval-records).
- Interagissez directement avec les agents dans la console web via [Chat](/help?topic=chat).
- Inspectez les entrées de journal `[tgbot]` dans [Journaux, télémétrie et paramètres système](/help?topic=logs-settings).
<!-- en-sha: 0d49f1f0 -->
