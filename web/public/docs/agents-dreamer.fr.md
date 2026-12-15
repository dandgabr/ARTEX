# Agents et Dreamer

Personnalisez les personas du planificateur et des workers, liez des modèles, outils, skills et serveurs MCP dans **IA et outils → Agent**, et activez éventuellement la consolidation en arrière-plan **Dreamer** par tâche.

![Configuration des agents](/docs/images/{{locale}}/agents.webp)

[Ouvrir Agent](/system/agents "cta")

## Configurer les agents

Chaque entrée d'agent dans **IA et outils → Agent** contrôle un rôle distinct dans une mission (comme le planificateur, le worker ou des agents spécialisés) :

1. Sélectionnez un agent dans la **Liste des agents** ou créez-en un nouveau.
2. **Liaison de modèle** — Laissez sur **Suivre le profil actif** pour hériter du profil LLM de la tâche ou global, ou épinglez un profil dédié issu de [Profils LLM et modèles locaux](/help?topic=llm-profiles).
3. **Visibilité des outils intégrés, Skills et MCP** — Cochez les outils intégrés, les [Skills](/help?topic=skills) et les [serveurs MCP](/help?topic=mcp) que cet agent est autorisé à voir. Les outils liés à une skill restent masqués jusqu'au chargement de cette skill.
4. **Prompt système et politique d'approbation** — Ajustez les instructions de persona et choisissez comment les appels d'outils interagissent avec les [Règles d'interception](/help?topic=interception-rules) et l'approbation humaine.

> [!NOTE]
> Les modifications de modèle et de visibilité prennent effet sur les nouvelles exécutions et sessions. Les workers en cours conservent l'instantané de configuration avec lequel ils ont démarré.

## Consolidation en arrière-plan Dreamer

**Dreamer** est une passe d'arrière-plan facultative par tâche qui examine l'activité récente de la tâche et promeut les observations manquées ou les pistes de suivi dans le graphe d'exploration de la tâche. Elle est **désactivée par défaut**.

### Fonctionnement de Dreamer

- **Cadence et limites** — Un worker séquentiel par serveur vérifie une fois par minute les tâches démarrées, en cours, non mises en pause et hors file d'attente. Un bail PostgreSQL empêche les traitements en double entre serveurs. Chaque tâche attend au moins **5 minutes** entre deux passes, avec un plafond de **48 tentatives par jour de base de données** (redémarrer ou basculer le commutateur ne réinitialise pas le budget quotidien).
- **Entrée bornée et assainie** — Chaque passe lit jusqu'à **20** enregistrements d'activité non traités et jusqu'à **4** faits récents, en supprimant les identifiants stockés de la tâche et les motifs de secrets courants avant d'appeler le modèle. Un échec de lecture d'identifiant échoue en mode fermé (fail closed).
- **Sans outils, registre isolé** — Dreamer envoie une complétion unique sans outil (délai maximal de 2 minutes, demande de sortie de 4096 tokens) en utilisant le profil LLM enregistré de la tâche (ou le profil global si la tâche n'en a pas) sans basculement automatique. La consommation de tokens est suivie dans un registre Dreamer distinct.
- **Réécriture des candidats** — Lorsqu'un lot est publié, chaque candidat est promu atomiquement dans le graphe d'exploration avec `origin: dreamer` et la priorité `5` :

| Type de candidat | Réécriture dans le graphe d'exploration |
| --- | --- |
| `candidate_fact` | Nœud de fait (`inferred` / `unverified`) portant des citations de preuve |
| `relation` | Nœud de fait reliant `from_fact_id` et `to_fact_id` |
| `advice` | Nœud d'intention ouverte relié au fait d'origine de la tâche |

> [!WARNING]
> Activer Dreamer lui permet d'ajouter des faits non vérifiés et des intentions ouvertes à la tâche **sans approbation par candidat**. Ces nœuds apparaissent dans `graph_overview` et `list_facts` et peuvent orienter les étapes ultérieures du planificateur et des workers.

### Activer ou désactiver Dreamer sur une tâche

Ouvrez une tâche dans [Tâches](/function/tasks "cta") et passez à son onglet Dreamer :

1. Activez **Activer Dreamer pour cette tâche** et enregistrez. L'ouverture de l'onglet ne fait que lire l'état actuel.
2. Cliquez sur **Recharger** à tout moment pour actualiser les tentatives quotidiennes, les totaux de tokens (`input` / `output`), l'heure de la dernière exécution et les lots de candidats.
3. Désactivez le commutateur et enregistrez pour arrêter les nouveaux ajouts. La désactivation de Dreamer invalide le bail actif et laisse intacts les candidats, faits et intentions existants.

Les paramètres Dreamer exposent également un point de terminaison REST authentifié utilisant la concurrence optimiste (`revision`) :

```bash
# Read current setting and revision
curl -sS -H "Authorization: Bearer $ARTEX_TOKEN" \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"

# Enable Dreamer using the revision returned above
curl -sS -X PUT -H "Authorization: Bearer $ARTEX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true,"revision":"0"}' \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"
```

Une révision obsolète renvoie HTTP `409` afin que des modifications concurrentes ne s'écrasent jamais silencieusement. Mettre en pause ou arrêter une tâche annule toute passe Dreamer en cours.
<!-- en-sha: 3aa003ba -->
