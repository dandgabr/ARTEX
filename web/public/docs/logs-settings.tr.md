# Günlükler, telemetri ve sistem ayarları

Canlı çalışma zamanı etkinliğini incelemek için **Yönetim → Günlükler**'i, genel davranışı ayarlamak için **Yönetim → Sistem Ayarları**'nı ve LLM bağlam telemetrisi ile S3 görev arşivi depolamasını yapılandırmak için ortam değişkenlerini kullanın.

[Günlükleri aç](/system/logs "cta") [Sistem Ayarlarını aç](/system/settings "cta")

## Sistem günlükleri

![Sistem günlükleri konsolu](/docs/images/{{locale}}/logs.webp)

**Yönetim → Günlükler**, arka uç günlüklerini Server-Sent Events (`/api/logs/stream`) üzerinden akışla gösterir ve kalıcı geçmişe doğru geriye sayfalamanızı sağlar (`/api/logs/history`).

- **Süzgeç (metin / etiket)…** — Günlük mesajındaki veya alt sistem etiketindeki alt dizeleri eşleştirir (örneğin `engine`, `planner`, `work#1`, `guard`, `tgbot`).
- **Önem derecesi düğmeleri** — **Tümü**, `info`, `warn` ve `error` arasında geçiş yapar.
- **Duraklat / Temizle** — Bir artışı incelerken otomatik kaydırmayı dondurur veya yerel görünümü temizler.
- **Daha eski günlükleri yükle** — Canlı halka arabelleğinden önce saklanan daha eski toplu kayıtları getirir.

> [!TIP]
> Engellenen bir komutu veya çıkış reddini tanılarken kesin kuralı veya kapsam uyuşmazlığını yalıtmak için `guard` veya çalışan etiketine (`work#1` gibi) göre süzün.

## Sistem ayarları

![Sistem ayarları konsolu](/docs/images/{{locale}}/settings.webp)

Çalışma zamanı anahtarlarını ayarlamak için **Yönetim → Sistem Ayarları**'nı açın:

| Ayar | Amaç |
| --- | --- |
| **Trafik kaydı** | Tüm ajan HTTP trafiğini kayıt MITM proxy'sinden yönlendirir ve `traffic_search` / `traffic_get` araçlarını ekler. Varsayılan olarak kapalıdır; kanıtlanabilir HTTP bulguları için gereklidir. |
| **Ajan otomatik trafik bağlama** | Rapor ajanının bulgu oluştururken yakalanan HTTP alışverişlerini otomatik olarak aramasına ve bağlamasına izin verir (varsayılan olarak kapalıdır; token kullanımını artırır). |
| **Trafik saklama** | `N` günden eski kayıtlı HTTP trafiğini siler (`0` süresiz saklar). Bağlı bulgu kanıtı kopyaları korunur; hemen çalıştırmak için **Şimdi temizle**'ye tıklayın. |
| **İş eşzamanlılığı · çalışan ajan sayısı** | Görev başına eşzamanlı çalışan ajan sayısı (varsayılan `3`). Yeni başlatılan görevlere uygulanır. |
| **Genel proxy** | Hedef trafiği bir `http`, `https` veya `socks5` proxy üzerinden yönlendirir. Trafik kaydı açıkken MITM yukarı akışı gibi davranır; böylece `ALL_PROXY` yok sayan araçlar bile SOCKS5'e uyar. |
| **İşlem kısıtı enjeksiyonu** | Görev izin/ret kısıtlarının **planlayıcı** ve **çalışan** istemlerine enjekte edilmesini açıp kapatır (ikisi de varsayılan olarak açıktır). |
| **Web araması** | Ana anahtar ve sağlayıcı seçimi (`DuckDuckGo`, `Brave`, `Tavily`, `Keenable` veya `DeepSeek`), isteğe bağlı özel çıkış proxy'si ve **Aramayı test et**. |
| **Gürültü profili / DNSLog / SSRF doğrulaması** | Tarama agresifliğini, Interactsh OOB geri arama ayarlarını ve SSRF doğrulama yoklamalarını denetler. |
| **Özel betikler · Python yorumlayıcısı** | Özel betik araçları için Python ikili dosyasının veya venv'in açık yolu (boş bırakıldığında otomatik algılanır). |
| **Deneysel özellikler** | `noa context compaction` seçeneğini açıp kapatır (yeni çalıştırmalarda yerleşik sıkıştırmanın yerini alır). |
| **Sohbet girişi gönderme tuş ataması** | Tarayıcıya yerel kısayol tercihi (`localStorage` içinde saklanır, tarayıcılar arasında eşitlenmez). |

## LLM bağlam telemetrisi

Çağrı başına yalnızca boyut içeren bağlam telemetrisi (`ARTEX_CONTEXT_TELEMETRY`) **varsayılan olarak açıktır**. İstem veya araç gövdelerini saklamadan bayt uzunluklarını, mesaj/araç sayılarını ve token kullanımını `llm_context` PostgreSQL tablosuna kaydeder.

Toplu özeti sorgulayın (yönetici JWT'si gerekir):

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=30&top=20"
```

- **Telemetriyi devre dışı bırak**: `ARTEX_CONTEXT_TELEMETRY=0` (veya `false`, `off`, `no`) ayarlayın ve ARTEX'i yeniden başlatın.
- **Eski satırları temizle**:

```sql
DELETE FROM llm_context WHERE ts < now() - interval '30 days';
```

- **Çalışan önbellek ön ek ayrımı**: `ARTEX_CACHE_PREFIX` **varsayılan olarak açıktır**; böylece aynı görevdeki kardeş çalışanlar önbelleğe alınabilir statik bir sistem istemi ön ekini (`DynamicBoundary = 1` öncesindeki `System[0]`) paylaşır. Eski bölünmemiş isteme dönmek için `ARTEX_CACHE_PREFIX=0` ayarlayın.

## Görev arşivi depolaması (S3)

Görev arşivleri varsayılan olarak yerel diski kullanır. Arayüzde **Arşivle**, **Geri yükle** ve **Sil** işlemlerini korurken soğuk `.tar.zst` görev paketlerini S3 uyumlu bir kovaya taşımak için şu sunucu ortam değişkenlerini yapılandırın ve ARTEX'i yeniden başlatın:

```dotenv
ARTEX_ARCHIVE_STORAGE=s3
ARTEX_ARCHIVE_S3_ENDPOINT=https://s3.us-east-1.amazonaws.com
ARTEX_ARCHIVE_S3_REGION=us-east-1
ARTEX_ARCHIVE_S3_BUCKET=your-artex-archives
ARTEX_ARCHIVE_S3_PREFIX=artex/tasks
ARTEX_ARCHIVE_S3_SSE=AES256
```

- **Şifreleme**: `ARTEX_ARCHIVE_S3_SSE`, `AES256` (SSE-S3, varsayılan) veya `aws:kms` (SSE-KMS, `ARTEX_ARCHIVE_S3_KMS_KEY_ID` içinde isteğe bağlı tam ARN) destekler. ARTEX, yerel dosyaları kaldırmadan önce `HEAD` ile şifreleme üstverisini doğrular ve tam SHA-256 geri okuması gerçekleştirir.
- **Kimlik bilgileri**: AWS SDK varsayılan kimlik bilgisi zincirini (EC2/ECS rolleri, paylaşılan profiller) veya özel `ARTEX_ARCHIVE_S3_ACCESS_KEY_ID` / `ARTEX_ARCHIVE_S3_SECRET_ACCESS_KEY` geçersiz kılmalarını kullanır. ARTEX, ajan kabuklarının ve MCP sunucularının bunları asla devralmaması için başlangıçta arşiv kimlik bilgisi değişkenlerini işlem ortamından temizler.
- **Yol biçimli uç noktalar**: MinIO veya yol biçimli S3 sunucuları için `ARTEX_ARCHIVE_S3_PATH_STYLE=true` ayarlayın.

Üretim görevlerini arşivlemeden önce canlı kova izinlerini (yükleme, doğrulama, indirme, silme) doğrulayın:

```bash
go run ./cmd/artex-archive-check
```

> [!IMPORTANT]
> S3 arşiv depolaması tam kurulum yedeği değil, görev soğuk depolamasıdır. PostgreSQL'i, yerel `data/` dizinini (`data/archives/tasks/.remote` temizlik günlükleri dâhil) ve şifreleme anahtarlarınızı/rollerinizi her zaman yedekleyin.

## Sonraki adımlar

- Canlı çalışan metriklerini [Pano](/help?topic=dashboard) üzerinde inceleyin.
- Çalışma zamanı hatalarını [Sorun giderme](/help?topic=troubleshooting) ile tanıyın.
- Görev yapıtlarını ve teslimatları [Çalışma alanı ve raporlar](/help?topic=workspace-reports) içinde yönetin.

<!-- en-sha: 6efa5ef8 -->
