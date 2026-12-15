# Ajanlar ve Dreamer

**Yapay zekâ ve araçlar → Ajan** altında planlayıcı ve çalışan personalarını özelleştirin; modelleri, araçları, becerileri ve MCP sunucularını bağlayın ve isteğe bağlı olarak görev başına **Dreamer** arka plan pekiştirmesini etkinleştirin.

![Ajanlar yapılandırması](/docs/images/{{locale}}/agents.webp)

[Ajanı aç](/system/agents "cta")

## Ajanları yapılandırma

**Yapay zekâ ve araçlar → Ajan** altındaki her ajan kaydı bir angajmanda ayrı bir rolü kontrol eder (planlayıcı, çalışan veya uzman ajanlar gibi):

1. **Ajan listesi**'nden bir ajan seçin veya yeni bir tane oluşturun.
2. **Model bağlama** — Görev veya genel LLM profilini devralmak için **Etkin profili izle** ayarında bırakın ya da [LLM profilleri ve yerel modeller](/help?topic=llm-profiles) içinden özel bir profil sabitleyin.
3. **Yerleşik araçlar, Beceriler ve MCP görünürlüğü** — Bu ajanın görmesine izin verilen yerleşik araçları, [Beceriler](/help?topic=skills) ve [MCP sunucuları](/help?topic=mcp) öğelerini işaretleyin. Bir beceriye bağlı araçlar, ilgili beceri yüklenene kadar gizli kalır.
4. **Sistem istemi ve onay politikası** — Persona talimatlarını düzenleyin ve araç çağrılarının [Yakalama Kuralları](/help?topic=interception-rules) ve insan onayı ile nasıl etkileşeceğini seçin.

> [!NOTE]
> Model ve görünürlük değişiklikleri yeni çalıştırmalarda ve oturumlarda geçerli olur. Çalışmakta olan çalışanlar başladıkları yapılandırma anlık görüntüsünü korur.

## Dreamer arka plan pekiştirmesi

**Dreamer**, son görev etkinliğini gözden geçiren ve gözden kaçan gözlemleri veya takip ipuçlarını görevin keşif grafiğine yükselten isteğe bağlı, görev başına bir arka plan geçişidir. **Varsayılan olarak kapalıdır**.

### Dreamer nasıl çalışır?

- **Tempo ve sınırlar** — Sunucu başına tek bir sıralı çalışan dakikada bir kez başlatılmış, çalışan, duraklatılmamış, kuyrukta olmayan görevleri kontrol eder. Bir PostgreSQL kiralaması (lease) sunucular arasında yinelenen işlemeyi önler. Her görev geçişler arasında en az **5 dakika** bekler ve **veritabanı günü başına en fazla 48 deneme** sınırı vardır (yeniden başlatmak veya anahtarı açıp kapatmak günlük bütçeyi sıfırlamaz).
- **Sınırlı, temizlenmiş giriş** — Her geçiş en fazla **20** işlenmemiş etkinlik kaydını ve en fazla **4** son olguyu okur; modeli çağırmadan önce kayıtlı görev kimlik bilgilerini ve yaygın gizli bilgi kalıplarını çıkarır. Kimlik bilgisi okuma hatası fail-closed davranır.
- **Araçsız, yalıtılmış defter** — Dreamer, görevin kayıtlı LLM profilini (görevde yoksa genel profili) kullanarak otomatik yük devretme olmadan tek bir araçsız tamamlama isteği (2 dakikalık süre sınırı, 4096 token çıkış isteği) gönderir. Token kullanımı ayrı bir Dreamer defterinde izlenir.
- **Aday geri yazımı** — Bir toplu işlem yayınlandığında her aday `origin: dreamer` ve `5` önceliğiyle atomik olarak keşif grafiğine yükseltilir:

| Aday türü | Keşif grafiğine geri yazım |
| --- | --- |
| `candidate_fact` | Kanıt alıntıları taşıyan olgu düğümü (`inferred` / `unverified`) |
| `relation` | `from_fact_id` ve `to_fact_id` düğümlerini bağlayan olgu düğümü |
| `advice` | Görevin kaynak olgusuna uzanan açık niyet düğümü |

> [!WARNING]
> Dreamer'ı etkinleştirmek, **aday başına onay olmadan** göreve doğrulanmamış olgular ve açık niyetler eklemesine izin verir. Bu düğümler `graph_overview` ve `list_facts` içinde görünür ve sonraki planlayıcı ile çalışan adımlarını yönlendirebilir.

### Bir görevde Dreamer'ı etkinleştirme veya devre dışı bırakma

[Görevleri aç](/function/tasks "cta") sayfasında bir görev açın ve Dreamer sekmesine geçin:

1. **Bu görev için Dreamer'ı etkinleştir** anahtarını açın ve kaydedin. Sekmeyi açmak yalnızca geçerli durumu okur.
2. Günlük denemeleri, token toplamlarını (`input` / `output`), son tamamlanma zamanını ve aday toplu işlemlerini yenilemek için istediğiniz zaman **Yeniden yükle**'ye tıklayın.
3. Yeni eklemeleri durdurmak için anahtarı kapatın ve kaydedin. Dreamer'ı devre dışı bırakmak etkin kiralamayı geçersiz kılar ve mevcut adayları, olguları ve niyetleri olduğu gibi bırakır.

Dreamer ayarları ayrıca iyimser eşzamanlılık (`revision`) kullanan kimliği doğrulanmış bir REST uç noktası sunar:

```bash
# Read current setting and revision
curl -sS -H "Authorization: Bearer $ARTEX_TOKEN" \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"

# Enable Dreamer using the revision returned above
curl -sS -X PUT -H "Authorization: Bearer $ARTEX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true,"revision":"0"}' \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"
```

Eski bir revizyon HTTP `409` döndürür; böylece eşzamanlı düzenlemeler asla birbirinin üzerine sessizce yazmaz. Bir görevi duraklatmak veya durdurmak devam eden herhangi bir Dreamer geçişini iptal eder.

<!-- en-sha: 3aa003ba -->
