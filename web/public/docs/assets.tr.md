# Varlıklar ve eşitleme

Angajmanlar sırasında keşfedilen saldırı yüzeyine göz atmak, süzmek ve düzenlemek için **Angajmanlar → Varlıklar**'ı; ScopeSentry gibi harici envanterleri içe aktarmak için **Angajmanlar → Varlık Eşitleme**'yi kullanın.

![Şirket ve varlık türü sekmeleriyle Varlıklar envanter tablosu](/docs/images/{{locale}}/assets.webp)

## Varlık envanterinde gezinin

[Varlıkları aç](/function/assets "cta") sayfasına gidin ve her sekmeyi tek bir proje veya şirketle daraltmak için kenar çubuğundaki şirket değiştiriciyi kullanın.

Görünüm yedi sekmeye ayrılmıştır (`?tab=` URL parametresinde izlenir):

| Sekme | Ne depolar |
| --- | --- |
| **Şirketler** | Üst düzey kuruluşlar ve yeniden kullanılabilir varlık kapsamı tanımları. |
| **Kök alan adları** | Bir şirkete veya göreve bağlı apex alan adları. |
| **IP** | Tekil ana bilgisayarlar ve CIDR aralıkları. |
| **Alt alan adları** | Keşfedilen FQDN'ler ve DNS kayıtları. |
| **Uygulamalar** | Mobil veya web uygulama kimlikleri (paket kimlikleri, kategoriler, kayıtlar). |
| **Servisler** | Açık ana bilgisayar/port/protokol kombinasyonları ve algılanan banner'lar. |
| **Uç noktalar** | Test sırasında gözlemlenen somut HTTP yöntemleri, yollar ve durum kodları. |

## Varlık DSL'si ile arama yapın

Sayfalar arasında gezinmek yerine varlıkları yapılandırılmış alanlara göre süzmek için tablonun üstündeki arama çubuğunu kullanın:

```text
host:api.example.com status:200
```

Süzgeçleri sayfalandırma denetimleriyle (sayfa başına `25`–`200` satır) birleştirin ve çalışan ajanların keşfettiği yeni varlıkları almak için **Yenile**'ye tıklayın.

> [!TIP]
> [Görevler](/help?topic=tasks) içinde yeni angajmanlar oluştururken bu kapsamı ekleyebilmek veya iliştirebilmek için bir şirketin **Varlık kapsamı** tanımını **Şirketler** sekmesi altında bir kez yapın.

## Hassas ana bilgisayarları koruyun

Envanter kayıtları bilgilendirme amaçlıdır; otomatik olarak çıkış (egress) yetkisi vermez. Üretim ana bilgisayarlarının veya CIDR aralıklarının bir çalışan tarafından keşfedilse bile asla taranmamasını garanti etmek için [Varlık Yakalama](/help?topic=asset-interception) altında engelleme kuralları ekleyin.

## Harici envanterleri eşitleyin

Harici keşif platformlarından ARTEX'e varlık çekmek için [Varlık Eşitleme](/function/sync "cta") sayfasını açın.

![ScopeSentry için yapılandırılmış Varlık Eşitleme çalışma tezgâhı](/docs/images/{{locale}}/sync.webp)

### ScopeSentry'yi yapılandırın

1. **ScopeSentry** sekmesi altında, henüz mevcut değilse veri kaynağını oluşturmak için tıklayın.
2. ScopeSentry temel **URL**'sini ve **API Anahtarı**'nı (`X-API-Key`) girin, ardından kaynağı kaydedip etkinleştirin.
3. Durum kartının kaynağı erişilebilir olarak bildirmesini bekleyin.

### Seçmeli eşitleme çalıştırın

1. Eşitleme boyutunu (**Projeye göre** veya **Göreve göre**) seçin ve içe aktarmak istediğiniz girdileri belirleyin.
2. Çekilecek varlık türlerini seçin: **Alt alan adı**, **Servis** veya **Uygulama**.
3. Eşitlemeyi tetikleyin; içe aktarılan kayıtlar hemen **Angajmanlar → Varlıklar** altında görünür ve yeni görevlerde referans olarak kullanılabilir.

> [!NOTE]
> İçe aktarılan varlıklar, çalışan çıkışına otomatik izin vermeden envanterde saklanır. [Görevler](/help?topic=tasks) içinde her görev için kesin hedef kapsamını yine siz onaylarsınız.

<!-- en-sha: a5f55490 -->
