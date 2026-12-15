# Interception d'actifs

L'interception d'actifs maintient une **liste de blocage globale** de domaines, d'adresses IP, d'URL et de réseaux CIDR qu'ARTEX ne doit jamais toucher, quelle que soit la configuration de périmètre d'une tâche.

![Console d'interception d'actifs](/docs/images/{{locale}}/intercept-assets.webp)

[Ouvrir Interception d'actifs](/system/intercept/assets "cta") [Ouvrir Règles d'interception](/system/intercept "cta")

## Différence entre interception d'actifs et scope de tâche

- Le **Scope de test** définit ce qu'une mission est autorisée à tester pour une seule tâche.
- L'**Interception d'actifs** est une couche de refus globale appliquée à **toutes les tâches** et ne peut être contournée ni par un agent ni par un périmètre de tâche permissif.
- Les **Règles d'interception** régissent *comment* les outils et commandes s'exécutent (autoriser, bloquer ou demander), tandis que l'interception d'actifs régit *où* les opérations sont interdites.

> [!IMPORTANT]
> ARTEX inclut des règles floues **Intégrées** bloquant les domaines gouvernementaux (`.gov`, `.gov.cn`) et éducatifs (`.edu`, `.edu.cn`). Laissez-les activées sauf si vous détenez une autorisation écrite explicite pour ces environnements.

## Types de correspondance pris en charge

| Groupe | Type de correspondance | Exemple de motif | Comportement |
| --- | --- | --- | --- |
| Correspondance exacte | **Domaine (exact)** | `prod.example.com` | Bloque uniquement ce nom d'hôte exact. |
| Correspondance exacte | **IP (exacte)** | `203.0.113.10` | Bloque une seule adresse IPv4 ou IPv6. |
| Correspondance exacte | **URL (exacte)** | `https://example.com/billing` | Bloque cette URL exacte. |
| Correspondance exacte | **Domaine (suffixe)** | `payments.example.com` | Bloque le domaine et tous ses sous-domaines. |
| Correspondance floue | **Domaine (flou)** | `.gov.cn` | Bloque tout domaine contenant cette sous-chaîne. |
| Correspondance floue | **IP (floue)** | `203.0.113.` | Bloque toute IP correspondant à cette sous-chaîne. |
| Correspondance floue | **URL (floue)** | `/admin` | Bloque toute URL contenant ce chemin ou cette sous-chaîne. |
| CIDR | **Réseau CIDR** | `10.0.0.0/8` | Bloque chaque IP appartenant à la plage CIDR. |

## Créer une règle d'interception d'actifs

1. Ouvrez **Garde-fous → Interception d'actifs** et cliquez sur **Créer une règle**.
2. Sélectionnez le **Type de correspondance** (exact, suffixe, flou ou CIDR).
3. Saisissez le **Contenu de correspondance** (pour les règles CIDR, utilisez la notation de préfixe standard telle que `192.168.0.0/16`).
4. Ajoutez une **Note** expliquant pourquoi l'actif est protégé (par exemple, `Passerelle de paiement de production — hors périmètre`).
5. Vérifiez que la règle est **Activée** et enregistrez.

Exemples d'entrées pour protéger les plages de gestion internes et les points de terminaison de production :

```text
CIDR network:    10.20.0.0/16
Domain (suffix): prod.corp.example
URL (fuzzy):     /internal/billing
```

## Gérer les règles existantes

- **Basculer** : utilisez l'interrupteur de la ligne pour désactiver temporairement ou réactiver une règle sans la supprimer.
- **Modifier** : cliquez sur l'icône crayon pour ajuster le motif, le type de correspondance ou la note.
- **Supprimer** : cliquez sur l'icône corbeille pour supprimer définitivement une règle.

> [!TIP]
> Privilégiez **Domaine (suffixe)** et **Réseau CIDR** aux règles floues trop larges pour protéger les environnements de production afin de ne pas bloquer accidentellement des cibles de préproduction sans rapport.

## Étapes suivantes

- Combinez les blocages d'actifs avec les politiques de commandes dans [Règles d'interception](/help?topic=interception-rules).
- Examinez les hôtes découverts et l'inventaire dans [Actifs et synchronisation](/help?topic=assets).
- Configurez les limites par mission dans [Tâches](/help?topic=tasks).
<!-- en-sha: d649739a -->
