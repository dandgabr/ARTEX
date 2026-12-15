# Exécuter votre première tâche

Avec un profil LLM sain actif, vous êtes prêt à lancer une mission autorisée, observer le fonctionnement du planificateur et des workers, approuver les actions soumises à validation et exporter un rapport.

![Liste des tâches et vue du cycle de vie](/docs/images/{{locale}}/tasks.webp)

## 1. Créer une tâche cadrée

1. Ouvrez **Missions → Tâches** ([Ouvrir Tâches](/function/tasks "cta")).
2. Cliquez sur **Nouvelle tâche** et donnez un nom clair à la mission.
3. Définissez le **Scope de test** avec uniquement les cibles explicitement autorisées (domaines, hôtes ou plages CIDR), par exemple :

```text
app.staging.example.test
api.staging.example.test
10.20.30.0/24
```

4. Ajoutez des **objectifs finaux vérifiables** concis (par exemple : « Vérifier les frontières d'authentification sur `/api/v1` et rechercher des routes d'administration exposées »).
5. Créez et démarrez la tâche.

> [!TIP]
> Commencez avec un périmètre restreint. Un périmètre serré maintient les workers concentrés, réduit la consommation de tokens et limite les requêtes de sortie bloquées.

## 2. Suivre l'exécution et gérer les approbations

Ouvrez la page de détail de la tâche pour suivre sa progression en temps réel :

1. Observez le **Planificateur** décomposer vos objectifs en intentions et répartir des **Workers** isolés.
2. Inspectez les sessions en direct, les actifs découverts et le trafic HTTP capturé au fil des sondes.
3. Si une action déclenche un garde-fou ou demande un hôte hors périmètre, examinez-la puis cliquez sur **Approuver** ou rejetez-la dans la vue de la tâche ou sous **Garde-fous → Enregistrements d'approbation** ([Ouvrir Enregistrements d'approbation](/system/intercept/approvals "cta")).

> [!NOTE]
> Une approbation en attente ne met en pause que l'intention concernée. Les autres intentions indépendantes poursuivent leur exécution.

## 3. Examiner les constats et exporter le rapport

1. Ouvrez **Missions → Constats** ([Ouvrir Constats](/function/findings "cta")) ou l'onglet **Constats** de la tâche pour inspecter les vulnérabilités confirmées et leurs preuves HTTP liées.
2. Ajustez la sévérité ou rejetez tout constat que vous ne souhaitez pas inclure dans le livrable.
3. Ouvrez **Missions → Espace de travail** ([Ouvrir Espace de travail](/function/workspace "cta")) ou l'onglet **Rapport** de la tâche pour générer et exporter le rapport final.

## Étapes suivantes

- Découvrez les états des tâches, les requêtes `network_access` et les User-Agents de scanner dans [Tâches](/help?topic=tasks).
- Comprenez la liaison de preuves, les retests et le triage CVE/GHSA dans [Constats](/help?topic=findings).
- Personnalisez et exportez vos livrables dans [Espace de travail et rapports](/help?topic=workspace-reports).
<!-- en-sha: 3fb4eeab -->
