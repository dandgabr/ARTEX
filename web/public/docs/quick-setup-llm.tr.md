# İlk LLM'nizi yapılandırın

Bir planlayıcının veya çalışanın başlayabilmesi için ARTEX'in en az bir sağlıklı LLM profiline ihtiyacı vardır. Bu eğitim bir sağlayıcıyı bağlar ve canlı bir testle doğrular.

![LLM profilleri ekranı](/docs/images/{{locale}}/llm.webp)

## 1. LLM yapılandırma ekranını açın

**Yapay zekâ ve araçlar → LLM** ([LLM'yi aç](/system/llm "cta")) yoluna gidin ve yeni bir profil oluşturun.

## 2. Sağlayıcı alanlarını doldurun

Sağlayıcınızla eşleşen **Biçim** seçeneğini belirleyin ve uç noktayı, model adını ve kimlik bilgilerini girin:

| Sağlayıcı | Biçim | Örnek Temel URL | Örnek Model |
| --- | --- | --- | --- |
| Anthropic | `anthropic` | `https://api.anthropic.com` | `claude-sonnet-4-20250514` |
| OpenAI / uyumlu | `openai` | `https://api.openai.com/v1` | `gpt-4.1` |
| Yerel Ollama | `ollama` | `http://host.docker.internal:11434` | `qwen2.5:32b` |

Docker içinden erişilebilen yerel bir Ollama örneği için, kaydetmeden önce uç noktayı ana makineden doğrulayın:

```bash
curl -s http://localhost:11434/api/tags | head -c 300
```

> [!TIP]
> Yerel modelleri (Ollama, vLLM veya `llama-server`) çalıştırmak, yeterince büyük bir bağlam penceresi ve ARTEX konteynerinden temiz bir ağ erişilebilirliği gerektirir. Yerel bir profil bağlanıyor ancak görevler sırasında takılıyorsa [LLM profilleri ve yerel modeller](/help?topic=llm-profiles) kılavuzuna bakın.

## 3. Kaydedin, test edin ve etkin yapın

1. Profili saklamak için **Kaydet**'e tıklayın.
2. Profil üzerinde bağlantı testini çalıştırın ve durum rozetinin **Sağlıklı** olarak değiştiğini doğrulayın.
3. Yeni görevlerin ve sohbet oturumlarının varsayılan olarak bu profili kullanması için **Etkin yap**'a tıklayın.

> [!IMPORTANT]
> Sağlıksız bir profil veya eksik API anahtarı, görevlerin oluşturulduktan sonra boşta kalmasının en yaygın nedenidir. Bir angajman başlatmadan önce rozetin **Sağlıklı** gösterdiğini doğrulayın.

## Sonraki adımlar

- Bir hedefi test etmeye hazır mısınız? [İlk görevinizi çalıştırın](/help?topic=first-engagement) kılavuzuyla devam edin.
- Yük devretme havuzlarına, ajan başına model bağlamalarına veya yerel model ince ayarına mı ihtiyacınız var? [LLM profilleri ve yerel modeller](/help?topic=llm-profiles) kılavuzunu okuyun.
- Bağlantı testi başarısız mı oldu? [Sorun giderme](/help?topic=troubleshooting) sayfasını kontrol edin.

<!-- en-sha: 3d2196d4 -->
