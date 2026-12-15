# Actifs et synchronisation

Utilisez **Missions → Actifs** pour parcourir, filtrer et organiser la surface d'attaque découverte au cours des missions, et **Missions → Synchronisation des actifs** pour importer des inventaires externes tels que ScopeSentry.

![Tableau d'inventaire des actifs avec onglets d'entreprise et de types d'actifs](/docs/images/{{locale}}/assets.webp)

## Parcourir l'inventaire des actifs

Ouvrez [Actifs](/function/assets "cta") et utilisez le sélecteur d'entreprise dans la barre latérale pour limiter chaque onglet à un seul projet ou une seule entreprise.

La vue est organisée en sept onglets (suivis dans le paramètre d'URL `?tab=`) :

| Onglet | Ce qu'il stocke |
| --- | --- |
| **Entreprises** | Organisations de premier niveau et leurs définitions réutilisables de scope des actifs. |
| **Domaines racines** | Domaines apex liés à une entreprise ou à une tâche. |
| **IP** | Hôtes individuels et plages CIDR. |
| **Sous-domaines** | FQDN découverts et enregistrements DNS. |
| **Applications** | Identifiants d'applications mobiles ou web (bundle IDs, catégories, enregistrements). |
| **Services** | Combinaisons hôte/port/protocole exposées et bannières détectées. |
| **Points de terminaison** | Méthodes HTTP, chemins et codes de statut concrets observés pendant les tests. |

## Rechercher avec le DSL des actifs

Utilisez la barre de recherche au-dessus du tableau pour filtrer les actifs par champs structurés au lieu de parcourir les pages :

```text
host:api.example.com status:200
```

Combinez les filtres avec les contrôles de pagination (`25`–`200` lignes par page) et cliquez sur **Actualiser** pour afficher les nouveaux actifs découverts par les workers en cours d'exécution.

> [!TIP]
> Définissez le **Scope des actifs** d'une entreprise une seule fois sous l'onglet **Entreprises** afin de pouvoir attacher ou ajouter ce périmètre lors de la création de nouvelles missions dans [Tâches](/help?topic=tasks).

## Protéger les hôtes sensibles

Les entrées d'inventaire sont informatives ; elles n'autorisent pas automatiquement le trafic sortant. Pour garantir que des hôtes de production ou des plages CIDR ne soient jamais sondés même s'ils sont découverts par un worker, ajoutez des règles de blocage dans [Interception d'actifs](/help?topic=asset-interception).

## Synchroniser des inventaires externes

Ouvrez [Synchronisation des actifs](/function/sync "cta") pour importer des actifs depuis des plateformes de reconnaissance externes vers ARTEX.

![Atelier de synchronisation des actifs configuré pour ScopeSentry](/docs/images/{{locale}}/sync.webp)

### Configurer ScopeSentry

1. Sous l'onglet **ScopeSentry**, cliquez pour créer la source de données si elle n'existe pas encore.
2. Saisissez l'**URL** de base de ScopeSentry et la **Clé API** (`X-API-Key`), puis enregistrez et activez la source.
3. Attendez que la carte d'état indique que la source est joignable.

### Lancer une synchronisation sélective

1. Choisissez la dimension de synchronisation (**Par projet** ou **Par tâche**) et sélectionnez les entrées à importer.
2. Sélectionnez les types d'actifs à récupérer : **Sous-domaine**, **Service** ou **Application**.
3. Déclenchez la synchronisation ; les enregistrements importés apparaissent immédiatement sous **Missions → Actifs** et peuvent être référencés par de nouvelles tâches.

> [!NOTE]
> Les actifs importés sont stockés dans l'inventaire sans accorder automatiquement de trafic sortant aux workers. Vous devez toujours approuver le périmètre cible exact sur chaque tâche dans [Tâches](/help?topic=tasks).
<!-- en-sha: a5f55490 -->
