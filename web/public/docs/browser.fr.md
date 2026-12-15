# Navigateur

Utilisez **Preuves → Navigateur** pour observer l'instance Chromium partagée pilotée par les agents via MCP, prendre le contrôle manuel lorsqu'un flux nécessite une interaction humaine (CAPTCHA, SSO, OTP) et rendre le contrôle sans perdre les cookies ni l'état de session.

![Vue en direct du navigateur partagé avec sélecteur d'onglets, barre d'adresse et prise de contrôle](/docs/images/{{locale}}/browser.webp)

## Observer le navigateur partagé en direct

Ouvrez [Navigateur](/function/browser "cta") pour vous connecter au flux screencast CDP en direct (`/api/browser/stream` via SSE).

- La barre d'outils affiche les onglets ouverts, les contrôles de navigation (**Précédent**, **Suivant**, **Recharger**, **Nouvel onglet**), la barre d'adresse et indique si un agent ou un opérateur détient actuellement le contrôle.
- Tout le trafic HTTP/HTTPS du navigateur partagé transite par le proxy de capture ARTEX lorsque l'enregistrement du trafic est activé, de sorte que les pages visitées apparaissent automatiquement dans [Trafic](/help?topic=traffic-proxy).

## Prendre et rendre le contrôle

Lorsqu'un agent atteint un formulaire de connexion, un défi MFA ou une barrière anti-bot :

1. Cliquez sur **Prendre le contrôle** dans la barre supérieure. Les appels d'outils navigateur des agents se mettent proprement en pause tant que vous détenez le contrôle.
2. Cliquez, saisissez, faites défiler ou naviguez directement dans la fenêtre en direct pour terminer la connexion, saisir un OTP ou résoudre un défi.
3. Cliquez sur **Rendre le contrôle** lorsque la session authentifiée est prête. L'agent reprend dans le **même onglet** avec les **mêmes cookies et le même état DOM**.

> [!TIP]
> Vous pouvez également démarrer le navigateur partagé manuellement avec **Démarrer le navigateur** avant de lancer une tâche si vous souhaitez pré-authentifier une session SSO complexe à l'avance.

## Navigation par URL de la console et liens profonds

ARTEX conserve l'état des vues dans les paramètres de requête URL afin que les boutons **Précédent** / **Suivant** du navigateur fonctionnent proprement entre onglets et inspecteurs sans écrire de secrets ni de données de formulaire dans l'URL :

| Vue de la console | Paramètre de requête |
| --- | --- |
| Détail de tâche, détail de constat, archive, actifs, modèles, règles, outils, notifications | `tab` |
| Regroupement des constats | `view` |
| Conversation de chat (y compris brouillon vide) | `c` |
| Répertoire de l'espace de travail | `path` |
| Inspecteur de trafic / d'exécution d'outil / d'enregistrement LLM | `exchange` / `command` / `record` |
| Retour contextuel depuis un constat ouvert dans une tâche | `from_task` |

> [!NOTE]
> Les sélections d'inspecteur (`exchange`, `command`, `record`) conservent jusqu'à 100 lignes visitées en mémoire pour la navigation Précédent/Suivant côté client. Après un rechargement complet de la page, la ligne sélectionnée doit être présente dans la liste chargée.

## Exécuter les vérifications de régression de navigation (développement)

Si vous modifiez le routage de la console ou les hooks de navigation, exécutez la suite unitaire et le script de régression Playwright contre le frontend simulé (jamais contre un jeu de données de production) :

```bash
# Terminal 1: start the mock frontend
cd web
NEXT_PUBLIC_MOCK=1 npm run dev -- --hostname 127.0.0.1 --port 18791

# Terminal 2: run the Playwright navigation suite
ARTEX_TEST_URL=http://127.0.0.1:18791 python3 web/scripts/navigation-browser.py
```
<!-- en-sha: d5f12f74 -->
