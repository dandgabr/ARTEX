# Sorun giderme

LLM profilleri, takılan görevler, kendi barındırdığınız yerel modeller, çıkış/proxy'ler, tarayıcı otomasyonu ve günlük tanılaması için belirtiden çözüme başvuru kılavuzu.

[Günlükleri aç](/system/logs "cta") [Sistem Ayarlarını aç](/system/settings "cta") [LLM'yi aç](/system/llm "cta")

## LLM ve sağlayıcı hataları

| Belirti | Olası neden | Çözüm |
| --- | --- | --- |
| Görev **Planlanıyor** durumunda kalıyor ve hiç çalışan sevk etmiyor | Sağlıklı LLM profili yok, geçersiz API anahtarı veya sağlayıcı devre kesicisi açık | **Yapay zekâ ve araçlar → LLM**'yi açın, etkin profilde sağlık testi çalıştırın, devre durumunu inceleyin, kimlik bilgilerini düzeltin veya bir yük devretme profiline geçin. |
| LLM çağrılarında `401 Unauthorized` veya `403 Forbidden` | Süresi dolmuş, iptal edilmiş veya yanlış sağlayıcıya ait API anahtarı; yanlış protokol (Anthropic yerine OpenAI uyumlu) | **Yapay zekâ ve araçlar → LLM** içinde anahtarı yeniden girin ve temel URL ile protokolün sağlayıcıyla eşleştiğini doğrulayın. |
| Sık `429` hız sınırları veya yavaş turlar | Hız sınırlı tek bir anahtarı paylaşan çok fazla eşzamanlı çalışan | **Yönetim → Sistem Ayarları** içinde **İş eşzamanlılığı** değerini düşürün veya yük devretme havuzunuza ikincil profiller ekleyin. |
| Görev oluşturulduktan sonra hiçbir şey olmuyor | Planlayıcı başarısız olan veya zaman aşımına uğrayan LLM isteklerini bekliyor | Kesin HTTP durum kodları ve hata gövdeleri için **Kanıt → LLM Kayıtları** (`/function/llm-records`) sayfasını inceleyin. |

## Takılan veya başlamayan görevler

| Belirti | Olası neden | Çözüm |
| --- | --- | --- |
| "Kullanılabilir çalışan yok" | Çalışan eşzamanlılığı `0` veya `artex-runner` konteyneri kapalı | **Yönetim → Sistem Ayarları** içinde **İş eşzamanlılığı** ≥ 1 ayarlayın ve `artex-runner` durumunun sağlıklı olduğunu doğrulayın (`docker compose ps`). |
| Görev başlangıçta yalıtım hatasıyla hemen başarısız oluyor | Çalışan konteyneri sandbox yalıtım öz testinde başarısız oldu (katmansız macOS/Windows Docker Desktop üzerinde yaygındır) | Masaüstü compose katmanıyla (`docker-compose.desktop.yml`) başlatın. `ARTEX_SANDBOX=required` ayarını etkin tutun. |
| Çalışanlar yeni bulgu olmadan görev ortasında duraklıyor | Bekleyen insan döngüsü onayları denetime tabi komutları veya hedefleri engelliyor | **Korumalar → Onay Kayıtları** (`/system/intercept/approvals`) veya görev ayrıntı görünümünü açın ve bekleyen isteklere izin verin/reddedin. |
| Keşif sıfır bulguyla erken duruyor | Görev kapsamı çok dar, erişilemez veya genel bir varlık kuralıyla engellenmiş | [Görevler](/help?topic=tasks) içinde görev kapsamını gözden geçirin, [Varlık Yakalama](/help?topic=asset-interception) ayarlarını kontrol edin ve görevin **Kapsama grafiği** görünümünü inceleyin. |
| Rapor **Eskimiş** olarak işaretli | Rapor oluşturulduktan sonra kanıt değişti (yeniden test veya yeni bağlanan trafik) | Raporu [Çalışma alanı ve raporlar](/help?topic=workspace-reports) üzerinden yeniden oluşturun — raporların üzerine asla sessizce yazılmaz. |

## Kendi barındırdığınız ve yerel modeller (dört sessiz engelleyici)

Kendi barındırdığınız modellerde (Ollama, vLLM, `llama-server`, LM Studio) dört yanlış yapılandırma **hata mesajı olmadan** başarısız olur: bulgular görünür, hedefler açık kalır ve `prove_goal` doğrulanmış kanıt gerektirdiği için görev zaman aşımına kadar çalışır.

| Belirti | Olası neden | Çözüm |
| --- | --- | --- |
| Bulgular bildiriliyor, `prove_goal` reddetmeye devam ediyor, hedefler zaman aşımına kadar açık kalıyor | **1. Trafik kaydı kapalı** (`traffic_capture` varsayılan olarak kapalıdır; HTTP bulgularının bir hedefi kanıtlamak için doğrulanmış yakalanmış trafiğe ihtiyacı vardır) | **Yönetim → Sistem Ayarları** içinde **Trafik kaydı**'nı etkinleştirin. |
| Trafik yakalanıyor ancak web bulgularında `prove_goal` için hâlâ bağlı trafik yok | **2. Ajan otomatik trafik bağlama kapalı** (`agent_traffic_binding` varsayılan olarak kapalıdır; bağlama aracını ve `report_finding` trafik alanlarını gizler) | **Yönetim → Sistem Ayarları** içinde **Ajan otomatik trafik bağlama**'yı etkinleştirin. |
| Model sunucusundan bağlam taşması hataları veya birçok turdan sonra uzun takılmalar | **3. `context_window_k` değeri `0` bırakılmış** (ARTEX `0` değerini `200K` pencere olarak varsayar, bu yüzden `128K` veya daha düşük sunulan modeller sıkıştırma başlamadan taşar) | **Yapay zekâ ve araçlar → LLM** içindeki profilde **Bağlam penceresi** değerini sunulan pencerenin biraz altına ayarlayın (örneğin `128K` sunucu için `120`). |
| Model sunucusu istekleri kuyruğa alırken birçok niyet zaman sınırına ulaşıyor | **4. Model sunucusunda çok az paralel yuva** (ARTEX kabaca `workers + 3` eşzamanlı model çağrısı yapar) | Sunucu eşzamanlılık yuvalarını artırın (örneğin 2 çalışan için `llama-server --parallel 5`) veya **İş eşzamanlılığı** değerini azaltın. |
| Olgular araç çıktısından alıntı yapıyor ancak hiç kanıt sayılmıyor | Küçük modellerin `record_fact` üzerinde `confidence` alanını atladığı `#1098` öncesi eski bir sürüm çalışıyor | Araç destekli olguların otomatik olarak `observed` varsayılması için ARTEX'i yükseltin. |

> [!TIP]
> Bir çalıştırmanın **kanıtla** tamamlandığını doğrulamak için; karşılanan her hedefin kanıtlayıcı bir bulguya veya olguya atıfta bulunduğunu, web bulgularının `proof` rolüne sahip bağlı trafik taşıdığını ve görev etkinliğindeki `prove_goal` çağrılarının çoğunun reddedilmek yerine kabul edildiğini kontrol edin.

## Proxy, çıkış ve sandbox

| Belirti | Olası neden | Çözüm |
| --- | --- | --- |
| Ajan hedefe ulaşamadığını bildiriyor | Hedef, görevin yetkili kapsamı dışında veya [Varlık Yakalama](/help?topic=asset-interception) tarafından engellenmiş | Ana bilgisayarın/CIDR'nin kapsamda olduğunu doğrulayın, görev veri dizini altındaki `data/egress-audit` günlüğünü inceleyin, yetkiliyse kapsam girdisini onaylayın ve sürdürün. |
| CLI araçları yapılandırılan SOCKS5 **Genel proxy** ayarını yok sayıyor | **Trafik kaydı** kapalı, bu yüzden araçların `ALL_PROXY` ayarına kendilerinin uyması gerekiyor | MITM proxy'sinin yukarı akış SOCKS5 proxy'sine şeffaf biçimde bağlanması için **Yönetim → Sistem Ayarları** altında **Trafik kaydı**'nı etkinleştirin. |
| S3 arşiv yüklemesi reddediliyor | Kova SSE modu veya KMS ARN'si `ARTEX_ARCHIVE_S3_SSE` / `ARTEX_ARCHIVE_S3_KMS_KEY_ID` ile eşleşmiyor ya da uç nokta HTTP yönlendirmeleri döndürüyor | Kova varsayılan şifrelemesini eşleştirin, yönlendirmesiz nihai HTTPS uç noktasını kullanın ve `go run ./cmd/artex-archive-check` ile test edin. |

> [!WARNING]
> Bir yalıtım hatasını atlamak için asla `ARTEX_SANDBOX=required` ayarını devre dışı bırakmayın — bunun yerine konteyner çalışma zamanını veya compose katmanını düzeltin.

## Tarayıcı otomasyonu

| Belirti | Olası neden | Çözüm |
| --- | --- | --- |
| Başsız tarayıcı başlatılamıyor veya hemen çöküyor | Çalıştırıcı konteynerinde yetersiz paylaşılan bellek (`/dev/shm`) veya eksik Chromium sandbox yetenekleri | `artex-runner` konteynerinin yeterli bellek/shm ayrımına sahip olduğundan emin olun ve Chromium stderr çıktısı için çalıştırıcı günlüklerini inceleyin. |
| Tarayıcı oturumları içinde TLS sertifika hataları | Trafik kaydı MITM CA sertifikasına tarayıcı bağlamı tarafından güvenilmiyor | Çalışan ortamının ve tarayıcı bağlamının geçerli MITM CA'yı alması için **Trafik kaydı** açılıp kapatıldıktan sonra görevi yeniden başlatın. |
| SPA gezinmesi sürekli oturum açma ekranına dönüyor | Oturum çerezlerinin süresi dolmuş veya çalışma ortasında CSRF/bot karşıtı belirteç yenilenmiş | **Kanıt → Tarayıcı** (`/function/browser`) sayfasını açın, canlı oturum/DOM ekran görüntüsünü inceleyin ve kimlik bilgilerini yenileyin veya [Sohbet](/help?topic=chat) üzerinden ajanı yönlendirin. |

## Günlükler üzerinden tanılama

Sorunu yükseltmeden veya kayıt açmadan önce aşağıdakileri toplayın:

1. **ARTEX sürümü** — Başlangıçta günlüğe yazılır (`version x.y.z · linux/arm64 · go1.x · listening on :8787`).
2. **Canlı ve geçmiş günlükler** — **Yönetim → Günlükler** içinde `error` veya `warn` ile süzün ya da şunu çalıştırın:

```bash
docker compose logs --since 30m artex artex-runner
```

3. **Bağlam boyutu telemetrisi** — Çalışan/model başına token büyümesini ve önbellek isabet oranını kontrol edin:

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=7&top=10"
```

> [!WARNING]
> Günlükleri herkese açık paylaşmadan önce gözden geçirin. Arka uç günlükleri ve trafik kayıtları kimlik bilgileri, oturum çerezleri veya hassas hedef verileri içerebilir.

<!-- en-sha: cc03969f -->
