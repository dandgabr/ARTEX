# LLM profilleri ve yerel modeller

**Yapay zekâ ve araçlar → LLM** altında model sağlayıcılarını, yük devretme havuzlarını ve profil başına sınırları yapılandırın; kendi barındırdığınız modellerin görevleri kanıtla tamamlayabilmesi için gereken dört ayarı doğrulayın.

![LLM profilleri yapılandırması](/docs/images/{{locale}}/llm.webp)

[LLM'yi aç](/system/llm "cta")

## Profil oluşturma ve değiştirme

1. **Yapay zekâ ve araçlar → LLM**'yi açın ve Anthropic, OpenAI uyumlu bir uç nokta veya yerel bir sunucu (`llama-server`, vLLM, Ollama, LM Studio) için profil ekleyin.
2. **Temel URL**, **API anahtarı** (uç noktanız gerektiriyorsa) ve **Model** tanımlayıcısını ayarlayın.
3. **Bağlam penceresi (K)** değerini modelin binlerce token cinsinden kullanılabilir bağlam boyutuna ayarlayın (sunucunun sunduğu pencerenin biraz altında). Sunucu varsayılanını kullanmak için **En fazla çıkış token'ı** değerini `0` bırakın veya bir akıl yürütme modeli düşünme ortasında kesiliyorsa artırın.
4. Profili etkinleştirmeden önce uç noktanın yanıt verdiğini doğrulamak için **Bağlantıyı test et**'e tıklayın.
5. Profili genel olarak etkinleştirin veya [Ajanlar ve Dreamer](/help?topic=agents-dreamer) içinde belirli bir ajana bağlayın.

> [!TIP]
> Pahalı öncü (frontier) profilleri yük devretme hedeflerinden hariç tutuldu olarak işaretleyerek tek bir ajana (örneğin planlayıcıya) ayırın. Böylece diğer ajanlar kendi sağlayıcıları başarısız olduğunda bu profilin kotasını tüketmez.

## Yük devretme havuzları ve çalışan döndürme

**LLM Havuzu · Yük Devretme** altında ARTEX iki çoklu profil stratejisini destekler:

- **Sıralı yük devretme** — Çalışanlar etkin profili paylaşır ve kota tükenmesi veya tekrarlanan sağlayıcı hatalarından sonra havuzdaki bir sonraki sağlıklı profile geçer.
- **Çoklu LLM çalışan döndürme** — Hız sınırlarını yaymak için eşzamanlı çalışanları sağlıklı profiller arasında dağıtır.

Yük devretmenin hiçbir zaman doğrulanmamış bir uç noktaya düşmemesi için havuzdaki her profilde **Bağlantıyı test et** seçeneğini kullanın.

## Kontrol listesi: Yerel modellerde 4 sessiz engelleyici

ARTEX görev hedeflerini kanıtla kapatır: `prove_goal` yalnızca doğrulanmış kanıtla desteklenen bir bulguyu veya olguyu kabul eder. Barındırılan öncü modellerde varsayılanlar genellikle çalışır, ancak kendi barındırdığınız modellerde dört ayar **hata mesajı olmadan** başarısız olur — bulgular görünür, hedefler açık kalır ve görev zaman aşımıyla sona erer.

İlk yerel model angajmanınızı başlatmadan önce dördünü de doğrulayın:

- [ ] **1. Trafik kaydı (`traffic_capture`) etkin** — `prove_goal`, bir hedefi HTTP bulgusuyla yalnızca doğrulanmış yakalanmış trafik ona bağlıysa kapatır. Kayıt varsayılan olarak kapalıdır; [Sistem Ayarlarını aç](/system/settings "cta") (`traffic_capture`) üzerinden etkinleştirin.
- [ ] **2. Ajan otomatik trafik bağlama (`agent_traffic_binding`) etkin** — Kapalı olduğunda (varsayılan), ajanlar bağlama aracını veya `report_finding` trafik alanlarını hiç görmez, bu nedenle web bulguları `proof` alışverişini ekleyemez. **Yönetim → Sistem Ayarları** altında **Ajan otomatik trafik bağlama** seçeneğini etkinleştirin (ek token tükettiğini unutmayın).
- [ ] **3. Bağlam penceresi (`context_window_k`) açıkça ayarlı** — `context_window_k = 0` bırakmak ARTEX'in sıkıştırma için **200K** pencere varsaymasına neden olur. 128K veya daha küçük sunulan yerel bir model, sıkıştırma tetiklenmeden önce taşar. **Bağlam penceresi (K)** değerini sunulan pencerenin biraz altına ayarlayın (örneğin 128K bağlam için `120`).
- [ ] **4. Model sunucusunda yeterli paralel yuva** — ARTEX kabaca `workers + 3` eşzamanlı model çağrısı yapar (çalışanlar artı planlayıcı ve ana ajan). Çok az yuva, niyetler zaman sınırına ulaşana kadar isteklerin kuyruğa girmesine neden olur. 2 çalışan için en az **5 paralel yuva** yapılandırın.

```bash
# Example: llama-server with 5 parallel slots and 128K context per slot
llama-server \
  --model /models/your-model.gguf \
  --host 0.0.0.0 --port 8080 \
  --parallel 5 \
  --ctx-size 655360
```

> [!WARNING]
> Yalnızca istem talimatları (küçük bir yerel modele trafik bağlamasını veya güven etiketi eklemesini söylemek) güvenilmezdir. Yukarıdaki dört ayarı platform ve sunucu düzeyinde zorunlu kılın.

## Yerel model çalıştırmasını doğrulama

Yalnızca görev tamamlanma durumuna güvenmeyin:

| Belirti | Olası neden |
| --- | --- |
| Bulgular bildiriliyor, `prove_goal` reddetmeye devam ediyor, hedefler zaman aşımına kadar açık kalıyor | `traffic_capture` veya `agent_traffic_binding` kapalı |
| Birçok turdan sonra bağlam taşması hataları veya uzun takılmalar | Daha küçük pencereli bir modelde `context_window_k` değeri `0` bırakılmış |
| Sunucu istekleri kuyruğa alırken niyetler zaman sınırına ulaşıyor | `workers + 3` eşzamanlı çağrı için çok az paralel yuva |

Görevin hedeflerini ve etkinlik günlüğünü kontrol edin: karşılanan her hedef kanıtlayıcı bulgusuna veya olgusuna atıfta bulunmalı ve web bulguları `proof` rolüne sahip bağlı trafik taşımalıdır. Sağlayıcı çağrıları yine de başarısız oluyorsa [Sorun giderme](/help?topic=troubleshooting) sayfasına bakın.

<!-- en-sha: d6641065 -->
