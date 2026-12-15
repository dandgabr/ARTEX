# Synchronisation des actifs

Importez des actifs depuis un inventaire externe dans la mission via MCP, pour que les agents partent de ce qui est déjà connu.

## Source de données

- **URL MCP** — le endpoint d'inventaire externe que ARTEX interroge.
- **Clé API** — envoyée comme `X-API-Key`. Le champ est en écriture seule : laissez vide pour conserver la valeur stockée.

Testez la connexion avec le bouton d'actualisation ; la carte de statut montre si la source est joignable.

## Quoi synchroniser

Choisissez les types d'actifs et champs importés (domaines racine, sous-domaines, IP, services, endpoints). Seules les dimensions sélectionnées sont importées ; le reste reste intact.

## Exécuter une synchronisation

1. Sélectionnez les données à importer.
2. Cliquez sur **Sync selected**.
3. Vérifiez le nombre importé — les actifs synchronisés rejoignent l'inventaire de la mission et sont ensuite traités comme découverts : re-testables, liables aux constats et inclus dans la couverture.

La synchronisation est manuelle et explicite à dessein : exécutez-la quand l'inventaire externe change vraiment, afin que le graphe d'exploration ne mélange jamais un état externe obsolète avec la découverte en direct.

> **Le périmètre compte.** Les actifs synchronisés héritent des règles de périmètre de la mission : joignables uniquement par les agents du périmètre approuvé, comme les découverts.

<!-- en-sha: 56c6cb94 -->
