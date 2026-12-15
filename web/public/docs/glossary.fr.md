# Glossaire

Terminologie canonique d'ARTEX. Lorsque des libellés d'interface ou d'autres documents divergent, cette référence fait foi.

## Architecture centrale et agents

| Terme | Définition |
| --- | --- |
| **Tâche** | Une mission autorisée de test d'intrusion combinant un périmètre, des objectifs vérifiables facultatifs, des contraintes et les agents qui l'exécutent. |
| **Planificateur** | L'agent qui analyse la surface d'attaque découverte, décide quoi tester ensuite et séquence des **intentions** pour les workers. |
| **Worker** | Un agent d'exécution isolé fonctionnant dans un conteneur en bac à sable qui exécute une intention planifiée à la fois. |
| **Mainagent** | L'agent coordinateur d'une tâche qui sert d'intermédiaire aux messages de chat de l'opérateur et supervise l'exécution. |
| **Intention** | Une unité discrète de travail planifié produite par le Planificateur et assignée à un Worker. |
| **Dreamer** | Agent de réflexion en arrière-plan qui examine les trajectoires terminées et extrait des enseignements réutilisables et des améliorations de méthodologie entre exécutions. |
| **Skill** | Un playbook d'instructions réutilisable (`skills/<name>/SKILL.md`) chargé par les agents pour standardiser la méthodologie de test pour des technologies ou classes de vulnérabilités spécifiques. |
| **MCP** | Model Context Protocol — protocole ouvert utilisé par ARTEX à la fois pour connecter des serveurs d'outils externes aux agents et pour exposer les capacités d'ARTEX aux IDE externes via `artex-mcp-server`. |

## Garde-fous, périmètre et gouvernance

| Terme | Définition |
| --- | --- |
| **Scope** | L'ensemble autorisé de domaines, hôtes, URL et réseaux CIDR que les agents peuvent tester pour une tâche, accompagné des exclusions explicites. |
| **Barrière de cible** | Le point de contrôle d'autorisation appliqué avant que les workers contactent une cible ou dépassent les limites pré-approuvées, capable d'exiger une confirmation opérateur. |
| **Règle d'interception** | Une règle de politique priorisée (`Allow`, `Block` ou `Ask`) correspondant à un nom d'outil, un JSON `tool_input`, une regex Go RE2 ou un préfixe `argv` Bash avant l'exécution. |
| **Enregistrement d'approbation** | L'entrée de file auditable et le journal de décision créés chaque fois qu'une règle d'interception, le modèle juge de secours ou la barrière de cible évalue ou met en pause une action. |
| **Proxy de sortie** | Le médiateur réseau sortant audité qui applique les listes d'autorisation de périmètre pour les workers en bac à sable et se chaîne éventuellement à un proxy global amont configuré. |
| **Bac à sable** | L'enveloppe d'isolation par conteneur (`ARTEX_SANDBOX=required`) qui confine l'exécution des workers et empêche tout accès réseau direct non médié. |
| **Profil de bruit** | Configuration contrôlant le degré d'agressivité ou de discrétion des scans et sondes automatisés. |

## Preuves, trafic et rapports

| Terme | Définition |
| --- | --- |
| **Constat** | Une vulnérabilité ou faiblesse de sécurité confirmée et étayée par des preuves, enregistrée au cours d'une tâche, classée par sévérité et classe de vulnérabilité. |
| **Preuve** | Preuve verbatim et vérifiable — telle qu'un échange HTTP requête/réponse capturé ou une sortie d'outil enregistrée — liée à un Constat ou à un fait. |
| **Provenance** | La chaîne vérifiable reliant un Constat, un fait ou une preuve d'objectif à son exécution d'outil exacte d'origine, à son enregistrement de trafic capturé et au tour d'agent correspondant. |
| **Retest** | Réexécution de la preuve d'un Constat contre la cible afin de collecter de nouvelles preuves et de vérifier si la remédiation a réussi. |
| **HAR** | HTTP Archive (HAR 1.2) — format JSON standard exporté depuis **Preuves → Trafic** contenant les requêtes HTTP capturées, les réponses, les en-têtes et les temps. |
| **Hook de falsification** | Hook de mutation HTTP en direct réservé à l'opérateur (`ARTEX_TAMPER_HOOKS_ENABLED`) qui modifie par programme les requêtes ou réponses transitant par le proxy d'enregistrement. |
| **Rapport** | Le livrable généré à partir des constats confirmés et de leurs preuves liées ; marqué **Obsolète** dès que les preuves sous-jacentes changent après sa génération. |

## Sujets associés

- Démarrez votre première mission dans [Bienvenue et premier accès](/help?topic=getting-started).
- Découvrez le fonctionnement des tâches, du périmètre et du cycle de vie dans [Tâches](/help?topic=tasks).
- Comprenez la liaison de preuves et les retests dans [Constats](/help?topic=findings).
<!-- en-sha: 33ca22bb -->
