# Skills

Parcourez, installez, rédigez et liez des playbooks `SKILL.md` réutilisables dans **IA et outils → Skill** afin de standardiser la méthodologie des agents d'une mission à l'autre.

![Bibliothèque de skills](/docs/images/{{locale}}/skills.webp)

[Ouvrir Skill](/system/skills "cta")

## Fonctionnement des skills

ARTEX suit la spécification `agentskills.io` : chaque skill est un répertoire contenant un fichier `SKILL.md` (en-tête YAML + instructions Markdown) et éventuellement des scripts ou fichiers de référence associés.

- **Visibilité par agent** — Une skill n'est disponible que pour les agents auxquels la visibilité a été explicitement accordée (soit depuis **IA et outils → Skill**, soit dans [Agents et Dreamer](/help?topic=agents-dreamer)).
- **Divulgation à la demande** — Les agents voient d'abord le nom et la description de la skill et ne chargent le corps complet de `SKILL.md` que lorsque la tâche correspond.
- **Déverrouillage différé des outils MCP** — Si une skill est associée à un serveur MCP, les outils de ce serveur ne sont divulgués et déverrouillés qu'au chargement de la skill, ce qui maintient le catalogue d'outils de base léger.

> [!TIP]
> Gardez chaque skill centrée sur une seule méthodologie (comme `ghidra`, `api-recon` ou `finding-evidence`). Des playbooks courts et concrets réduisent l'encombrement du contexte et améliorent le respect des consignes sur les modèles plus petits.

## Créer ou téléverser une skill

1. Ouvrez **IA et outils → Skill**.
2. Choisissez l'une des deux voies de création :
   - **Créer une skill** — Rédigez directement dans l'éditeur le nom de la skill, sa description et le Markdown `SKILL.md`.
   - **Téléverser une archive** — Téléversez une archive `.zip` contenant `SKILL.md` (et tout fichier de support dans le même dossier). Si une skill portant le même nom existe déjà, confirmez si vous souhaitez l'écraser.
3. Sélectionnez les agents qui doivent voir la skill une fois créée.

### Structure minimale de `SKILL.md`

```markdown
---
name: api-auth-check
description: "Verify broken object-level and function-level authorization on REST APIs. Invoke when an engagement includes authenticated JSON endpoints."
---

# API authorization verification

1. Capture a baseline request for a low-privilege user and record the resource ID.
2. Replay the request with a second identity and compare status codes and response bodies.
3. Confirm the finding with bound HTTP traffic before calling `report_finding`.
```

> [!IMPORTANT]
> Rédigez le champ `description` comme une condition de déclenchement claire (« ce que fait cette skill et quand l'utiliser »). Les agents s'appuient sur ce texte pour décider de charger la skill.

## Gérer la visibilité et auditer l'utilisation

- **Accorder ou révoquer la visibilité** — Sélectionnez n'importe quelle skill dans la bibliothèque pour choisir quels agents peuvent la charger.
- **Vue d'ensemble de la bibliothèque de skills** — Suivez **Total des skills** et **Skills inutilisées** pour élaguer les playbooks que les agents n'invoquent jamais ou dont les descriptions sont trop vagues pour se déclencher.
- **Suppression** — Supprimer une skill la retire immédiatement de la bibliothèque ; les sessions en cours conservent tout contenu déjà chargé dans leur contexte.
- **Garde-fous d'approbation** — Même en mode Turbo, les modifications persistantes de skills nécessitent toujours une approbation explicite de l'opérateur lorsqu'elles sont initiées par un agent. Consultez [Règles d'interception](/help?topic=interception-rules) pour plus de détails.

## Corriger les écarts d'invocation

Lorsqu'un agent invoque une compétence qu'il ne peut pas résoudre, la page Compétences affiche l'écart avec la classification faite au moment de l'invocation :

- **Existent dans la bibliothèque, non liés à l'agent** — le bouton *Lier à l'agent* ouvre l'onglet Compétence de l'agent avec la compétence en surbrillance ; liez-la et l'invocation suivante réussit.
- **Coquilles probables d'une compétence existante** — le rapport suggère le vrai nom ; l'agent est invité à réessayer une fois avec.
- **N'existent pas dans la bibliothèque** — rédigez-la ou rejetez la ligne si c'était ponctuel.

Un écart disparaît de la liste ouverte dès qu'une invocation ultérieure de la même compétence par le même agent réussit. Utilisez `?resolved=1` sur le flux des écarts (ou la vue d'audit) pour voir les lignes corrigées.

## Éditer des compétences dans l'éditeur Markdown

L'éditeur de fichiers de compétence offre les modes **Éditer / Scindé / Aperçu** : édition brute monospace, aperçu côte à côte (grands écrans) et aperçu rendu. La barre d'outils encadre la sélection (gras, italique, titre, listes, citation, code, lien) et `Ctrl+B / Ctrl+I / Ctrl+K` fonctionnent dans la zone de texte ; `Ctrl+Shift+P` parcourt les modes. Les modifications non enregistrées sont signalées dans l'Aperçu. Le panneau de traduction facultatif sous l'éditeur n'est qu'une copie de lecture — les agents continuent de lire le fichier sur disque.

## Visites guidées

Chaque page majeure a un `?` discret dans son en-tête qui lance une courte visite guidée expliquant les champs principaux (création de tâche, profils LLM, concurrence des workers). Les pages sans ancres basculent vers leur sujet du Centre d'aide.


<!-- en-sha: 87d2f823 -->
