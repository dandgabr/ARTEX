# Bienvenue et premier accès

ARTEX est une console autonome de test d'intrusion pilotée par LLM qui exécute des bacs à sable de workers isolés sous des contrôles stricts de périmètre et de sortie. Ce tutoriel vous guide lors de votre première connexion et présente l'organisation de la console.

![Vue d'ensemble du tableau de bord ARTEX](/docs/images/{{locale}}/dashboard.webp)

## 1. Récupérer le token de configuration à usage unique

Lors d'une nouvelle installation, ARTEX génère un **Token de configuration** à usage unique au démarrage.

1. Ouvrez l'URL d'ARTEX dans votre navigateur (pour une installation locale, `http://localhost:8787`).
2. Lisez le token de configuration dans les journaux du serveur :

```bash
docker compose logs artex | grep "Setup token"
```

3. Saisissez votre **nom d'utilisateur**, votre **mot de passe** et le **Token de configuration** sur l'écran de configuration, puis connectez-vous.

> [!NOTE]
> Le token de configuration n'est requis qu'une seule fois pour créer le compte opérateur initial. Les connexions suivantes utilisent votre nom d'utilisateur et votre mot de passe.

## 2. Découvrir les six sections de la console

La barre latérale gauche regroupe ARTEX en six sections opérationnelles :

- **Vue d'ensemble** — [Tableau de bord](/dashboard) pour l'état du système en direct et [Chat](/chat) pour piloter les agents de manière interactive.
- **Missions** — [Tâches](/function/tasks), [Constats](/function/findings), [Actifs](/function/assets), [Synchronisation des actifs](/function/sync) et [Espace de travail](/function/workspace).
- **Preuves** — [Trafic](/function/traffic), [Navigateur](/function/browser), [Exécution d'outil](/function/commands) et [Enregistrement LLM](/function/llm-records).
- **IA et outils** — [LLM](/system/llm), [Agent](/system/agents), [Skill](/system/skills), [Outils](/system/tools) et [MCP](/system/mcp).
- **Garde-fous** — [Règles d'interception](/system/intercept), [Interception d'actifs](/system/intercept/assets) et [Enregistrements d'approbation](/system/intercept/approvals).
- **Administration** — [Notifications](/system/notify), [Bot de chat](/system/chat-bridge), [Journaux](/system/logs) et [Paramètres système](/system/settings).

## 3. Comprendre la frontière de sécurité

Chaque tâche s'exécute dans un conteneur worker isolé sans accès Internet illimité. Les requêtes sortantes passent par un proxy de sortie audité qui n'autorise que les hôtes figurant dans le périmètre approuvé de la tâche. Consultez [Bac à sable et contrôle de sortie](/help?topic=sandbox-egress) pour comprendre le fonctionnement de l'isolation et des barrières de périmètre.

> [!WARNING]
> N'exécutez des tâches que contre des systèmes que vous êtes explicitement autorisé à tester. Limitez le périmètre de chaque tâche aux domaines, hôtes et réseaux approuvés.

## Étapes suivantes

1. Connectez un fournisseur de modèle dans [Configurer votre premier LLM](/help?topic=quick-setup-llm).
2. Lancez et terminez une mission dans [Exécuter votre première tâche](/help?topic=first-engagement).

[Ouvrir Tableau de bord](/dashboard "cta")
<!-- en-sha: cff0b0f4 -->
