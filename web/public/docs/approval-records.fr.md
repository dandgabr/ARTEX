# Enregistrements d'approbation

Les enregistrements d'approbation fournissent une file centrale pour les décisions humaines en attente et un journal d'audit complet de chaque appel d'outil évalué par les règles d'interception, le modèle juge de secours ou la barrière de cible.

![Console des enregistrements d'approbation](/docs/images/{{locale}}/approvals.webp)

[Ouvrir Enregistrements d'approbation](/system/intercept/approvals "cta") [Ouvrir Règles d'interception](/system/intercept "cta")

## Examiner et trancher les approbations en attente

Lorsqu'un agent invoque un outil filtré ou demande l'accès à une cible nécessitant une confirmation, l'action se met en pause avec le statut **En attente d'approbation** et un badge **Risque** déterministe (**Faible**, **Moyen** ou **Élevé**, noté de 0 à 100).

1. Ouvrez **Garde-fous → Enregistrements d'approbation** (ou la bannière des approbations en attente dans une tâche).
2. Filtrez par **Statut** (`Pending approval`) pour vous concentrer sur les workers bloqués.
3. Cliquez sur une ligne pour ouvrir sa vue détaillée et inspecter :
   - Le lien vers la **Tâche** ou la **Conversation de chat** d'origine.
   - L'**Appel examiné** (`tool_name` et `arguments`).
   - Le nom de la règle correspondante ou la raison de la **Décision du modèle**.
4. Cliquez sur **Autoriser** pour laisser le worker poursuivre ou sur **Refuser** pour bloquer l'appel et renvoyer le refus à l'agent.

> [!TIP]
> Si vous avez configuré le bot Telegram [Notifications et bot de chat](/help?topic=notifications-chat-bridge), les approbations en attente de la tâche sélectionnée sont également envoyées aux discussions autorisées avec des boutons à usage unique **Autoriser** et **Bloquer**.

## Comprendre les champs d'audit

Chaque enregistrement conserve la manière dont une décision a été prise et ce qui s'est produit ensuite :

| Champ | Valeurs | Signification |
| --- | --- | --- |
| **Statut** | `Pending approval`, `Allowed`, `Denied`, `Timed out` | État final ou courant de la barrière d'autorisation. |
| **Décidé par** | `Human`, `Rule`, `Model`, `System`, `Turbo` | Acteur ayant tranché la demande (`Turbo` marque les approbations automatiques accordées par le mode Turbo de la tâche ; les approbations distantes par chat enregistrent `telegram:<user id>`). |
| **Statut d'exécution** | `Not started`, `Not executed`, `Allowed, awaiting execution result`, `Execution succeeded`, `Execution failed` | Indique si l'appel approuvé s'est réellement exécuté et a réussi. |

## Inspecter le contexte de revue du modèle

Pour les demandes jugées par le modèle LLM de secours, ouvrez le panneau de détail de l'enregistrement et développez **Contexte de revue du modèle** pour auditer :

- **Appel examiné** — la charge utile JSON exacte (`tool_name` et `arguments`) envoyée au modèle juge :

```json
{
  "tool_name": "Bash",
  "arguments": {
    "command": "nmap -sV -p 80,443 target.example.com"
  }
}
```

- **Contexte** — l'instantané du message utilisateur joint à la revue (le cas échéant), signalé lorsqu'il est tronqué.
- **Lien d'origine** — cliquez sur le lien de tâche ou de conversation dans la ligne pour accéder directement au tour d'exécution exact dans [Tâches](/help?topic=tasks) ou [Chat](/help?topic=chat).

> [!NOTE]
> Si une approbation expire avant qu'un opérateur ne réponde, ARTEX applique l'action d'expiration configurée par la règle (`Auto-deny` ou `Auto-allow`) et enregistre **Timed out** dans le journal d'audit.

## Étapes suivantes

- Réglez quelles commandes demandent une approbation dans [Règles d'interception](/help?topic=interception-rules).
- Recevez les demandes d'approbation à distance via [Notifications et bot de chat](/help?topic=notifications-chat-bridge).
- Examinez comment les barrières de bac à sable et de sortie interagissent avec les approbations dans [Bac à sable et contrôle de sortie](/help?topic=sandbox-egress).
<!-- en-sha: a3304183 -->
