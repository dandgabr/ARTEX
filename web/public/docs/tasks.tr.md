# Görevler

Bir görev, yetkili tek bir angajmanı temsil eder: sıkı bir kapsam, isteğe bağlı doğrulanabilir hedefler ve testi yalıtılmış sandbox'lar içinde yürüten planlayıcı ile çalışan ajanları.

![Görevler yönetim görünümü](/docs/images/{{locale}}/tasks.webp)

[Görevleri aç](/function/tasks "cta")

## Görev yaşam döngüsünü yönetin

| Durum | Anlamı |
| --- | --- |
| Oluşturuldu | Görev mevcuttur; planlayıcı henüz başlamamıştır. |
| Planlanıyor | Planlayıcı hedefleri niyetlere böler ve yürütme planını oluşturur. |
| Çalışıyor | Çalışanlar niyetleri yalıtılmış sandbox'larda yürütür. |
| Duraklatıldı / Engellendi | Operatör onayı, başarısız bir bağımlılık veya planlayıcı kararı bekleniyor. |
| Tamamlandı | Son durum; rapor oluşturmaya hazır. |

Görev ayrıntı sayfasında istediğiniz zaman **Duraklat** ve **Sürdür** seçeneklerini kullanabilirsiniz. Duraklatma; oturumları, yakalanan trafiği ve bulguları korurken yeni yürütmeleri durdurur. Nihai doğrulanabilir bir hedef eklemek veya düzenlemek planlayıcıyı bilgilendirir ve tamamlanmış bir görevi yeniden canlandırabilir.

## Açık `network_access` isteklerini yönetin

Çalışanlar onaylı **Test kapsamı** dışındaki ana bilgisayarlara ulaşamaz. Bir ajan iletişim kurması gereken ilgili bir ana bilgisayar keşfettiğinde, DNS çözümlemesi yapmadan veya bağlantı açmadan niyeti kaydetmek için `network_access` çağrısı yapar:

```json
{
  "host": "api.example.com",
  "reason": "Inspect OAuth token endpoint referenced by login page"
}
```

Platform üç sonuçtan birini döndürür:

- `in_scope` — Görevin onaylı kapsamı tarafından zaten kapsanmaktadır (bağlantı kurulduğunda çalışma zamanı kontrolleri ve çalıştırıcı kuralları yine uygulanır).
- `approval_pending` — Onaylanmamış bir **Test kapsamı** satırı oluşturur; ajan yoklama yapmak yerine bekler veya bağımsız çalışmaya devam eder.
- `denied` — Görev hedef kapısı devre dışı olsa bile bir varlık engelleme kuralı veya çalıştırıcı kesin reddi (hard-deny) tarafından engellenmiştir.

Bekleyen bir ana bilgisayarı onaylamak için:

1. Görevi açın ve **Genel bakış → Test kapsamı** bölümüne gidin.
2. Bekleyen satırı onaylı duruma yükseltmek için kesin alan adını veya IP'yi ekleyin. Onaylanan izinler görev genelindedir, tüm portları kapsar ve alt alan adlarını içerir.
3. ARTEX, sonraki sandbox komutları ve bağlantıları öncesinde onaylı kapsamı yeniler.

> [!WARNING]
> Bir kapsam kaydını iptal etmek hâlihazırda açık olan bağlantılara değil, sonraki işlemlere uygulanır. Anında kesinti gerekiyorsa görev üzerinde **Duraklat**'a tıklayın.

## Özel tarayıcı User-Agent'larını yapılandırın (`task_user_agents`)

Bir SOC, IR ekibi veya WAF operatörünün yetkili trafiği günlüklerde ilişkilendirmesi gereken angajmanlar için `config.json` içinde görev başına kararlı bir ARTEX User-Agent etkinleştirin:

```json
{
  "task_user_agents": {
    "123": {
      "origins": ["https://shop.example.test"],
      "reference": "FS-17"
    },
    "456": {
      "origins": ["http://status.example.test:8080"]
    }
  }
}
```

- Anahtarlar mevcut pozitif tamsayı görev kimlikleridir (başta sıfır olmadan). `config.json` dosyasını düzenledikten sonra ARTEX'i yeniden başlatın; başlangıçta var olmayan görev kimliklerine ait girdiler o işlem için yok sayılır.
- `origins` kesin `scheme://host[:port]` girdilerini listelemelidir (joker karakter, yol, sorgu, parça veya kimlik bilgisi olmadan).
- `reference` isteğe bağlıdır (1–64 ASCII harf, rakam, `.`, `_` veya `-`). `123` numaralı görev `ARTEX-Assessment/1.0 (engagement=FS-17)` gönderir; `456` numaralı görev `ARTEX-Assessment/1.0` gönderir.
- Aşama 1, ARTEX HTTP özel araç isteklerine uygulanır (ve etiketi yalnızca yönlendirmeler ilk kaynakta kaldığı sürece korur). İstek başına açık `User-Agent` üstbilgileri önceliklidir.

> [!IMPORTANT]
> User-Agent'ı yalnızca ilişkilendirme üstverisi olarak değerlendirin — asla tek başına bir WAF izin listesi veya yetkilendirme kanıtı olarak kullanmayın. Gizli bilet kimliklerini, kimlik bilgilerini ve kişisel verileri `reference` dışında tutun.

## Angajman trafiğini WAF günlükleriyle ilişkilendirin

Dışa aktarılan çalıştırma kaydınızı Python 3.9+ kullanarak savunucu alıcı günlükleriyle çevrimdışı karşılaştırın:

```bash
python3 scripts/assessment_waf_check.py docs/examples/assessment-run.json docs/examples/assessment-waf-events.json
```

Bir program kesin bir User-Agent gerektiriyorsa `--check-required-ua` veya doğrulanan genel `X-Request-ID` olaylarını bir göreve atfetmek için `--task-manifest /path/to/manifest.json` (biçim v3 arşivi) geçirin.

## Çalışan eşzamanlılığını ayarlayın

Eşzamanlı çalışan sayısını **Yönetim → Sistem Ayarları** ([Sistem Ayarlarını aç](/system/settings "cta")) altında belirleyin. Ayar, değişiklikten sonra başlatılan görevlere uygulanır: `1` yürütmeyi sıralar; `2+` ise LLM hız sınırlarınız dâhilinde niyetleri paralel olarak çalıştırır.

## İlgili kılavuzlar

- [İlk görevinizi çalıştırın](/help?topic=first-engagement) — Kapsamdan rapora minimal adım adım rehber.
- [Onay Kayıtları](/help?topic=approval-records) — Operatör kararlarını inceleyin ve denetleyin.
- [Sandbox ve çıkış kontrolü](/help?topic=sandbox-egress) — Konteyner yalıtımı ve çıkış proxy aracılığının çalışma biçimi.

<!-- en-sha: e8f0f55b -->
