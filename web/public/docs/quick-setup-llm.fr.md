# Configurer votre premier LLM

ARTEX a besoin d'au moins un profil LLM sain avant qu'un planificateur ou un worker puisse démarrer. Ce tutoriel connecte un fournisseur et le vérifie à l'aide d'un test en direct.

![Écran des profils LLM](/docs/images/{{locale}}/llm.webp)

## 1. Ouvrir l'écran de configuration LLM

Accédez à **IA et outils → LLM** ([Ouvrir LLM](/system/llm "cta")) et créez un nouveau profil.

## 2. Renseigner les champs du fournisseur

Choisissez le **Format** correspondant à votre fournisseur et saisissez le point de terminaison, le nom du modèle et les identifiants :

| Fournisseur | Format | Exemple d'URL de base | Exemple de modèle |
| --- | --- | --- | --- |
| Anthropic | `anthropic` | `https://api.anthropic.com` | `claude-sonnet-4-20250514` |
| OpenAI / compatible | `openai` | `https://api.openai.com/v1` | `gpt-4.1` |
| Ollama local | `ollama` | `http://host.docker.internal:11434` | `qwen2.5:32b` |

Pour une instance Ollama locale joignable depuis Docker, vérifiez le point de terminaison depuis l'hôte avant d'enregistrer :

```bash
curl -s http://localhost:11434/api/tags | head -c 300
```

> [!TIP]
> L'exécution de modèles locaux (Ollama, vLLM ou `llama-server`) nécessite une fenêtre de contexte suffisamment grande et une connectivité réseau propre depuis le conteneur ARTEX. Si un profil local se connecte mais se fige pendant les tâches, consultez [Profils LLM et modèles locaux](/help?topic=llm-profiles).

## 3. Enregistrer, tester et définir comme actif

1. Cliquez sur **Enregistrer** pour sauvegarder le profil.
2. Lancez le test de connexion sur le profil et vérifiez que le badge d'état passe à **Sain**.
3. Cliquez sur **Définir comme actif** afin que les nouvelles tâches et sessions de chat utilisent ce profil par défaut.

> [!IMPORTANT]
> Un profil non sain ou une clé API manquante est la raison la plus fréquente pour laquelle les tâches restent inactives après leur création. Vérifiez que le badge affiche **Sain** avant de démarrer une mission.

## Étapes suivantes

- Prêt à tester une cible ? Passez à [Exécuter votre première tâche](/help?topic=first-engagement).
- Besoin de pools de basculement, de liaisons de modèles par agent ou de réglages pour modèles locaux ? Lisez [Profils LLM et modèles locaux](/help?topic=llm-profiles).
- Le test de connexion a échoué ? Consultez [Dépannage](/help?topic=troubleshooting).
<!-- en-sha: 3d2196d4 -->
