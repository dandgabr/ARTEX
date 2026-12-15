# Constats

Un constat est un problème de sécurité confirmé et étayé par des preuves, enregistré au cours d'une tâche. Utilisez **Missions → Constats** pour examiner les preuves, lier le trafic HTTP capturé, déclencher des retests et vérifier les avis cités avant d'exporter les rapports.

![Liste et vue détaillée des constats](/docs/images/{{locale}}/findings.webp)

[Ouvrir Constats](/function/findings "cta")

## Inspecter l'anatomie et la sévérité d'un constat

Chaque constat enregistre :

- **Sévérité** — **Critique**, **Élevée**, **Moyenne**, **Faible** ou **Info** (modifiable par l'opérateur avant la génération du rapport).
- **Classe de vulnérabilité et récit** — catégorie technique, cible affectée, impact et étapes de reproduction.
- **Trafic associé et PoC** — sortie de commande verbatim et instantanés immuables des échanges HTTP capturés.

Seuls les constats que vous conservez apparaissent dans le rapport final. Rejetez les faux positifs ou lancez un **Retest** afin que l'agent réexécute la preuve et joigne de nouvelles preuves tout en préservant l'historique.

## Lier des preuves multi-trafic

La section **Trafic associé** sur la page de détail d'un constat prend en charge la sélection multiple inter-pages, l'attribution de rôles, les notes, le tri et la dissociation. Vous pouvez également sélectionner plusieurs enregistrements sur la page **Trafic** et les lier à un constat existant en une seule action.

Chaque échange lié porte un rôle :

| Rôle | Objectif |
| --- | --- |
| `baseline` | Requête/réponse témoin normale pour comparaison. |
| `proof` | Requête/réponse qui démontre directement la vulnérabilité. |
| `verification` | Confirmation supplémentaire ou vérification d'impact. |
| `supporting` | Contexte auxiliaire (par défaut). |

Les instantanés liés sont stockés de manière immuable par empreinte SHA-256 en dehors du magasin de trafic nettoyable, de sorte que le nettoyage habituel du trafic ne supprime jamais les preuves d'un constat. Les preuves héritées d'une tâche parente sont en lecture seule ; modifiez-les dans la tâche source.

### Activer la liaison automatique du trafic par l'agent

La **Liaison automatique du trafic par l'agent** (`agent_traffic_binding` dans `/api/settings`) est **désactivée par défaut** dans **Administration → Paramètres système**.

- Lorsqu'elle est **désactivée**, l'agent de rapport ne recherche pas le trafic brut et ne lie pas automatiquement d'enregistrements ; la liaison manuelle, la lecture des instantanés enregistrés et les exports fonctionnent normalement.
- Lorsqu'elle est **activée**, l'enregistrement d'un constat déclenche l'agent de rapport afin qu'il vérifie des enregistrements réels via `traffic_search` / `traffic_get`, les lie avec `bind_finding_traffic` et rédige le rapport sur la base de la dernière `evidence_version`.

```json
{
  "traffic_refs": [
    {"traffic_id": "tx_01a2b3", "role": "baseline", "note": "Normal user request"},
    {"traffic_id": "tx_01a2b4", "role": "proof", "note": "Cross-tenant access response"}
  ]
}
```

> [!NOTE]
> L'activation de `agent_traffic_binding` augmente la consommation de tokens LLM car l'agent de rapport inspecte les requêtes et réponses avant de les lier. Les changements prennent effet lors de la prochaine exécution d'agent. Si les liaisons, rôles, notes ou l'ordre changent après la rédaction d'un rapport, celui-ci est signalé comme nécessitant une mise à jour.

## Vérifier hors ligne les preuves exportées `md-zip`

Lorsque vous exportez des constats au format `md-zip`, ARTEX regroupe `evidence/<finding_id>/<binding_id>/` avec les fichiers `manifest.json`, `.http` et `.bin`. Un destinataire peut vérifier l'intégrité de l'archive hors ligne sans instance ARTEX en cours d'exécution :

```bash
go build -o artex-evidence-verify ./cmd/artex-evidence-verify
./artex-evidence-verify -sha256 <sender-digest> findings-20260102-150405.zip
```

## Trier les avis CVE et GHSA

Lorsqu'un constat cite un identifiant CVE ou GHSA, vérifiez son applicabilité manuellement avant de finaliser le rapport :

1. Recherchez l'identifiant exact dans la **recherche de vulnérabilités NVD** (`nvd.nist.gov/vuln/search`) ou dans la **GitHub Advisory Database** (`github.com/advisories`).
2. Comparez le produit affecté, la plage de versions et les versions corrigées indiqués par l'avis avec la version observée sur la cible.
3. Consignez l'identifiant, l'URL de l'avis, la date de dernière mise à jour et la version installée dans vos notes de revue. Si l'avis et la version observée divergent, documentez l'écart et reportez la décision d'applicabilité jusqu'à confirmation.

> [!WARNING]
> Un identifiant CVE ou GHSA seul ne prouve jamais qu'une version installée est vulnérable. Interrogez les bases publiques uniquement avec des identifiants publics — conservez les noms d'hôtes privés, les journaux et les identifiants à l'intérieur d'ARTEX.

## Guides associés

- [Trafic, HAR, diff d'identités et proxies](/help?topic=traffic-proxy) — inspecter et lier les échanges HTTP capturés.
- [Espace de travail et rapports](/help?topic=workspace-reports) — générer et exporter des livrables à partir des constats confirmés.
- [Glossaire](/help?topic=glossary) — définitions canoniques des termes de preuve et de provenance d'ARTEX.
<!-- en-sha: 98876a48 -->
