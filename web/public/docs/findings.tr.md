# Bulgular

Bulgu, bir görev sırasında kaydedilen doğrulanmış ve kanıta dayalı bir güvenlik sorunudur. Raporları dışa aktarmadan önce kanıtları incelemek, yakalanan HTTP trafiğini bağlamak, yeniden testleri tetiklemek ve atıfta bulunulan bildirimleri doğrulamak için **Angajmanlar → Bulgular**'ı kullanın.

![Bulgular listesi ve ayrıntı görünümü](/docs/images/{{locale}}/findings.webp)

[Bulguları aç](/function/findings "cta")

## Bulgu anatomisini ve önem derecesini inceleyin

Her bulgu şunları kaydeder:

- **Önem derecesi** — **Kritik**, **Yüksek**, **Orta**, **Düşük** veya **Bilgi** (rapor oluşturulmadan önce operatör tarafından düzenlenebilir).
- **Zafiyet sınıfı ve açıklaması** — Teknik kategori, etkilenen hedef, etki ve yeniden üretme adımları.
- **İlgili trafik ve PoC** — Birebir komut çıktısı ve yakalanan HTTP alışverişlerinin değişmez anlık görüntüleri.

Nihai raporda yalnızca tuttuğunuz bulgular yer alır. Yanlış pozitifleri reddedin veya ajanın kanıtı yeniden çalıştırıp geçmişi koruyarak taze kanıt eklemesi için **Yeniden test** çalıştırın.

## Çoklu trafik kanıtı bağlayın

Bir bulgu ayrıntı sayfasındaki **İlgili trafik** bölümü; sayfalar arası çoklu seçimi, rol atamayı, notları, sıralamayı ve bağ koparmayı destekler. Ayrıca **Trafik** sayfasında kayıtları çoklu seçip tek işlemle mevcut bir bulguya bağlayabilirsiniz.

Her bağlı alışveriş bir rol taşır:

| Rol | Amaç |
| --- | --- |
| `baseline` | Karşılaştırma için normal kontrol isteği/yanıtı. |
| `proof` | Zafiyeti doğrudan kanıtlayan istek/yanıt. |
| `verification` | Ek doğrulama veya etki kontrolü. |
| `supporting` | Yardımcı bağlam (varsayılan). |

Bağlı anlık görüntüler, temizlenebilir trafik deposunun dışında SHA-256 özetiyle değişmez olarak saklanır; bu nedenle rutin trafik temizliği bulgu kanıtlarını asla silmez. Üst görevden devralınan kanıtlar salt okunurdur; kaynak görevde düzenleyin.

### Ajan Otomatik Trafik Bağlamayı etkinleştirin

**Ajan Otomatik Trafik Bağlama** (`/api/settings` içinde `agent_traffic_binding`), **Yönetim → Sistem Ayarları** altında **varsayılan olarak kapalıdır**.

- **Kapalı** olduğunda rapor ajanı ham trafikte arama yapmaz veya kayıtları otomatik bağlamaz; elle bağlama, kayıtlı anlık görüntüleri okuma ve dışa aktarma normal şekilde çalışır.
- **Açık** olduğunda bir bulgu kaydedilmesi, rapor ajanının `traffic_search` / `traffic_get` ile gerçek kayıtları doğrulamasını, `bind_finding_traffic` ile bağlamasını ve raporu en son `evidence_version` sürümüne göre yazmasını tetikler.

```json
{
  "traffic_refs": [
    {"traffic_id": "tx_01a2b3", "role": "baseline", "note": "Normal user request"},
    {"traffic_id": "tx_01a2b4", "role": "proof", "note": "Cross-tenant access response"}
  ]
}
```

> [!NOTE]
> `agent_traffic_binding` seçeneğini etkinleştirmek, rapor ajanı bağlamadan önce istek ve yanıtları incelediği için LLM token tüketimini artırır. Değişiklikler bir sonraki ajan çalıştırmasında geçerli olur. Rapor yazıldıktan sonra bağlantılar, roller, notlar veya sıralama değişirse rapor güncelleme gerektiren olarak işaretlenir.

## Dışa aktarılan `md-zip` kanıtlarını çevrimdışı doğrulayın

Bulguları `md-zip` olarak dışa aktardığınızda ARTEX, `evidence/<finding_id>/<binding_id>/` dizinini `manifest.json`, `.http` ve `.bin` dosyalarıyla paketler. Alıcı, çalışan bir ARTEX örneği olmadan arşiv bütünlüğünü çevrimdışı doğrulayabilir:

```bash
go build -o artex-evidence-verify ./cmd/artex-evidence-verify
./artex-evidence-verify -sha256 <sender-digest> findings-20260102-150405.zip
```

## CVE ve GHSA bildirimlerini önceliklendirin

Bir bulgu CVE veya GHSA kimliğine atıfta bulunduğunda, raporu sonlandırmadan önce uygulanabilirliği elle doğrulayın:

1. Kesin kimliği **NVD vulnerability search** (`nvd.nist.gov/vuln/search`) veya **GitHub Advisory Database** (`github.com/advisories`) üzerinden arayın.
2. Bildirimdeki etkilenen ürünü, sürüm aralığını ve düzeltilmiş sürümleri hedefte gözlemlenen sürümle karşılaştırın.
3. Kimliği, bildirim URL'sini, son güncelleme tarihini ve kurulu sürümü inceleme notlarınıza kaydedin. Bildirim ile gözlemlenen sürüm uyuşmuyorsa tutarsızlığı belgeleyin ve doğrulanana kadar uygulanabilirlik kararını erteleyin.

> [!WARNING]
> Bir CVE veya GHSA kimliği tek başına kurulu sürümün zafiyetli olduğunu asla kanıtlamaz. Genel veritabanlarında yalnızca genel kimlikleri kullanarak arama yapın — özel ana bilgisayar adlarını, günlükleri ve kimlik bilgilerini ARTEX içinde tutun.

## İlgili kılavuzlar

- [Trafik, HAR, kimlik farkı ve proxy'ler](/help?topic=traffic-proxy) — Yakalanan HTTP alışverişlerini inceleyin ve bağlayın.
- [Çalışma alanı ve raporlar](/help?topic=workspace-reports) — Doğrulanmış bulgulardan teslimatlar oluşturun ve dışa aktarın.
- [Sözlük](/help?topic=glossary) — ARTEX kanıt ve köken terimlerinin standart tanımları.

<!-- en-sha: 98876a48 -->
