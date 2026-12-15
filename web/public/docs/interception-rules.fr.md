# Règles d'interception

Les règles d'interception évaluent les appels d'outils avant leur exécution afin que vous puissiez automatiquement **autoriser**, **bloquer** ou **demander** une approbation humaine sur les commandes à fort impact. Les appels non appariés dans le scope d'interception peuvent éventuellement être confiés en secours à un LLM juge.

![Console des règles d'interception](/docs/images/{{locale}}/intercept.webp)

[Ouvrir Règles d'interception](/system/intercept "cta") [Ouvrir Enregistrements d'approbation](/system/intercept/approvals "cta")

## Configurer le scope d'interception

Les règles et le recours au modèle ne s'appliquent **qu'aux** outils activés dans la barre **Scope d'interception** en haut de **Garde-fous → Règles d'interception**. Tout outil en dehors de cette liste s'exécute sans interception.

1. Cliquez sur **Ajuster le scope** dans la bannière supérieure.
2. Sélectionnez les outils à inspecter parmi les quatre groupes :
   - **Exécution** : `Bash`, `WebFetch`, `web_search`, `shell_open`, `shell_send`, `shell_read`, `shell_close`, `shell_list`
   - **Écriture/Modification** : `Write`, `Edit`, `MultiEdit`
   - **Outils système** et **Outils personnalisés** enregistrés dans ARTEX
3. Enregistrez le scope. Les modifications prennent effet immédiatement.

> [!WARNING]
> Lorsque **Scope d'interception** n'a aucun outil activé, ni les règles d'interception ni le recours au modèle ne s'exécutent. Activez au moins `Bash` pour gouverner les commandes shell.

## Créer une règle d'interception

Les règles sont évaluées du **numéro de priorité le plus élevé au plus bas** ; la première règle qui correspond l'emporte et les suivantes sont ignorées.

1. Ouvrez l'onglet **Règles d'interception** et cliquez sur **Créer une règle**.
2. Saisissez un **Nom** descriptif et une **Priorité** numérique (par exemple, `100` pour les blocages stricts, `50` pour les barrières d'approbation, `10` pour les autorisations explicites).
3. Choisissez la **Cible de correspondance** :
   - **Nom de l'outil (`tool_name`)** — correspond à l'identifiant de l'outil (tel que `Bash` ou `Write`).
   - **Contenu d'entrée (`tool_input` JSON)** — correspond aux arguments sérialisés de l'outil.
4. Choisissez le **Type de correspondance** et saisissez le **Motif** :
   - **Chaîne contenue** — correspondance de sous-chaîne sensible à la casse (par exemple, `rm -rf`).
   - **Expression régulière** — syntaxe regex Go RE2 (les drapeaux en ligne tels que `(?i)` sont validés par le serveur).
   - **Préfixe argv (Bash uniquement)** — tableau JSON de 1 à 8 jetons de commande correspondant au programme et aux sous-commandes sans contraindre les drapeaux.
5. Définissez la **Politique d'interception** :
   - **Autoriser** — exécuter immédiatement et ignorer les règles de priorité inférieure.
   - **Bloquer** — arrêter l'exécution et renvoyer votre **Message de refus** à l'agent.
   - **Demander** — mettre l'exécution en pause et créer une entrée en attente dans [Enregistrements d'approbation](/help?topic=approval-records).
6. Pour les règles **Demander**, activez éventuellement **Activer le délai d'approbation**, définissez **Délai (secondes)** et choisissez **Refus automatique** (recommandé) ou **Autorisation automatique**.
7. Laissez **Activer cette règle** coché et enregistrez.

### Exemples de motifs

Bloquer des commandes destructrices de base de données avec une expression régulière Go RE2 (`Cible de correspondance : Contenu d'entrée`, `Type de correspondance : Expression régulière`, `Politique : Bloquer`) :

```regex
(?i)\b(drop\s+table|truncate\s+table|mysqldump)\b
```

Exiger une approbation humaine avant un push Git ou une modification des paquets système (`Type de correspondance : Préfixe argv (Bash uniquement)`, `Politique : Demander`) :

```json
["git", "push"]
```

> [!TIP]
> Une règle de préfixe argv telle que `["git", "push"]` correspond à `git push`, `git push --force` et `git push origin main` car les drapeaux et arguments suivants ne sont pas restreints.

## Configurer l'approbation de secours par modèle

Lorsqu'un appel d'outil appartient au scope d'interception et ne correspond à aucune règle statique, l'onglet **Configuration du modèle** permet à un modèle juge de décider s'il faut l'autoriser, l'escalader vers une approbation humaine ou le bloquer.

1. Passez à l'onglet **Configuration du modèle** et activez **Approbation de secours par modèle**.
2. Sélectionnez un profil LLM dédié (ou suivez le profil actif par défaut) et choisissez le **Mode juge** :
   - **Questions fermées** — évaluation structurée de politique où le code serveur prend la décision finale et où les erreurs escaladent vers un humain.
   - **Prompt libre** — le modèle juge décide directement à partir de votre prompt de politique personnalisé.
3. Définissez **Délai du modèle juge (secondes)** et **En cas d'échec du modèle** (recommandé : **Escalader vers une approbation humaine** ou **Bloquer**).
4. Configurez **Délai d'attente d'approbation (secondes)** et **Action par défaut après expiration** pour les décisions escaladées, puis cliquez sur **Enregistrer la configuration**.

## Étapes suivantes

- Protégez globalement les domaines et réseaux sensibles avec [Interception d'actifs](/help?topic=asset-interception).
- Examinez les appels escaladés et les verdicts du modèle dans [Enregistrements d'approbation](/help?topic=approval-records).
- Comprenez comment l'interception se combine à l'isolation des conteneurs dans [Bac à sable et contrôle de sortie](/help?topic=sandbox-egress).
<!-- en-sha: 497f5434 -->
