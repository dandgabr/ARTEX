# Espace de travail et rapports

Utilisez **Missions → Espace de travail** pour inspecter, téléverser, modifier et télécharger les fichiers produits par les agents, et utilisez l'onglet **Rapport** d'une tâche pour examiner et copier les livrables de test d'intrusion.

![Explorateur de répertoires de l'espace de travail et panneau d'aperçu de fichier](/docs/images/{{locale}}/workspace.webp)

## Parcourir les artefacts de tâche dans l'Espace de travail

Ouvrez [Espace de travail](/function/workspace "cta") pour naviguer dans le répertoire de travail partagé (`?path=` suit le dossier actif dans l'historique du navigateur).

| Action | Comportement |
| --- | --- |
| **Ouvrir un dossier** | Cliquez sur une ligne de répertoire ou utilisez le fil d'Ariane pour remonter l'arborescence. |
| **Aperçu / Modifier** | Les fichiers texte s'ouvrent dans le panneau latéral avec coloration syntaxique et éditeur en ligne ; les images s'affichent directement ; les fichiers texte volumineux affichent un aperçu de fin ; les fichiers binaires proposent le téléchargement. |
| **Téléverser** | Envoyez des wordlists personnalisées, des scripts PoC ou de la documentation cible dans le répertoire courant. |
| **Nouveau dossier** | Créez des sous-répertoires pour organiser les artefacts de la mission. |
| **Télécharger / Supprimer** | Exportez des fichiers individuels localement ou supprimez les artefacts temporaires. |

> [!WARNING]
> Les modifications non enregistrées dans l'éditeur en ligne de l'Espace de travail déclenchent un avertissement de sortie du navigateur. Cliquez sur **Enregistrer** avant de quitter la page ou de fermer le panneau.

## Inspecter et copier les rapports de tâche

Lorsqu'une mission se termine (ou après confirmation des constats), ouvrez la tâche dans [Tâches](/function/tasks "cta") et passez à l'onglet **Rapport** :

1. Examinez le **Rapport de test d'intrusion (Markdown)** rendu à partir des constats vérifiés, du périmètre et des preuves de la tâche.
2. Cliquez sur **Copier** dans l'en-tête de la carte pour copier la source Markdown complète dans votre presse-papiers afin de la coller dans votre modèle de livrable ou votre outil de suivi de tickets.

> [!NOTE]
> Si l'onglet **Rapport** affiche *Aucun rapport pour l'instant*, la mission n'a pas encore généré de rapport final ou ne comporte aucun constat confirmé. Vérifiez d'abord l'état de la tâche et [Constats](/help?topic=findings).

## Exporter des constats en masse

Lorsque vous avez besoin d'un livrable autonome couvrant une ou plusieurs tâches :

1. Ouvrez [Constats](/function/findings "cta") et filtrez par tâche, sévérité ou état de vérification.
2. Cliquez sur **Exporter les constats**, choisissez le périmètre (éléments sélectionnés, filtre courant ou tous les constats) et le format (par exemple, **Rapport de synthèse Markdown (un seul fichier .md)**).
3. Le navigateur télécharge automatiquement le fichier généré.

## Archiver les espaces de travail terminés

Pour libérer de l'espace disque local sans perdre les rapports, le trafic ou les fichiers de l'espace de travail, archivez les tâches terminées depuis [Tâches](/function/tasks) vers le backend de stockage configuré dans [Journaux, télémétrie et paramètres système](/help?topic=logs-settings).

```bash
# Example: verify downloaded report Markdown locally
head -n 40 ./artex-report.md
```
<!-- en-sha: 4fe9a883 -->
