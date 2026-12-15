# Beceriler

Angajmanlar genelinde ajan metodolojisini standartlaştırmak için **Yapay zekâ ve araçlar → Beceri** altında yeniden kullanılabilir `SKILL.md` rehberlerine göz atın, bunları kurun, oluşturun ve bağlayın.

![Beceriler kütüphanesi](/docs/images/{{locale}}/skills.webp)

[Beceriyi aç](/system/skills "cta")

## Beceriler nasıl çalışır?

ARTEX, `agentskills.io` belirtimini izler: her beceri, bir `SKILL.md` dosyası (YAML üstbilgi + Markdown talimatları) ve isteğe bağlı destekleyici betikler veya başvuru dosyaları içeren bir dizindir.

- **Ajan başına görünürlük** — Bir beceri yalnızca kendisine açıkça görünürlük verilmiş ajanlar tarafından kullanılabilir (**Yapay zekâ ve araçlar → Beceri** üzerinden veya [Ajanlar ve Dreamer](/help?topic=agents-dreamer) içinde).
- **İsteğe bağlı açığa çıkarma** — Ajanlar önce beceri adını ve açıklamasını görür; tam `SKILL.md` gövdesini yalnızca görev eşleştiğinde yükler.
- **Ertelenmiş MCP araç kilidi açma** — Bir beceri bir MCP sunucusuyla eşleştirilmişse, o sunucunun araçları yalnızca beceri yüklendiğinde açığa çıkarılır ve kilidi açılır; böylece temel araç kataloğu sade kalır.

> [!TIP]
> Her beceriyi tek bir metodolojiye odaklı tutun (`ghidra`, `api-recon` veya `finding-evidence` gibi). Kısa ve somut rehberler bağlam şişmesini azaltır ve daha küçük modellerde uyumu artırır.

## Beceri oluşturma veya yükleme

1. **Yapay zekâ ve araçlar → Beceri**'yi açın.
2. İki oluşturma yolundan birini seçin:
   - **Beceri oluştur** — Beceri adını, açıklamasını ve `SKILL.md` Markdown içeriğini doğrudan düzenleyicide yazın.
   - **Arşiv yükle** — `SKILL.md` dosyasını (ve aynı klasördeki destekleyici dosyaları) içeren bir `.zip` arşivi yükleyin. Aynı adda bir beceri zaten varsa üzerine yazılıp yazılmayacağını onaylayın.
3. Oluşturulduktan sonra beceriyi görmesi gereken ajanları seçin.

### Minimal `SKILL.md` yapısı

```markdown
---
name: api-auth-check
description: "Verify broken object-level and function-level authorization on REST APIs. Invoke when an engagement includes authenticated JSON endpoints."
---

# API authorization verification

1. Capture a baseline request for a low-privilege user and record the resource ID.
2. Replay the request with a second identity and compare status codes and response bodies.
3. Confirm the finding with bound HTTP traffic before calling `report_finding`.
```

> [!IMPORTANT]
> `description` alanını net bir tetikleme koşulu olarak yazın ("bu beceri ne yapar ve ne zaman kullanılır"). Ajanlar beceriyi yükleyip yüklememeye bu metne göre karar verir.

## Görünürlüğü yönetme ve kullanımı denetleme

- **Görünürlük ver veya kaldır** — Hangi ajanların yükleyebileceğini açıp kapatmak için kütüphanedeki herhangi bir beceriyi seçin.
- **Beceri kütüphanesine genel bakış** — Ajanların hiç çağırmadığı veya tetiklenemeyecek kadar belirsiz açıklamalara sahip rehberleri ayıklamak için **Toplam beceri** ve **Kullanılmamış beceriler** metriklerini izleyin.
- **Silme** — Bir beceriyi kaldırmak onu kütüphaneden hemen siler; devam eden oturumlar bağlamlarına hâlihazırda yüklenmiş içeriği korur.
- **Onay korumaları** — Turbo modunda bile bir ajan tarafından başlatılan kalıcı beceri değişiklikleri yine açık operatör onayı gerektirir. Ayrıntılar için [Yakalama Kuralları](/help?topic=interception-rules) sayfasına bakın.

## Çağrı boşluklarını düzeltme

Bir ajan çözemediği bir yeteneği çağırdığında, Yetenek sayfası boşluğu çağrı anında yapılan sınıflandırmayla gösterir:

- **Kütüphanede mevcut, ajana bağlı değil** — *Ajana bağla* düğmesi, yetenek vurgulanmış şekilde ajanın Yetenek sekmesini açar; bağlayın, sonraki çağrı başarılı olur.
- **Mevcut bir yeteneğin olası yazım hataları** — rapor gerçek adı önerir; ajan bir kez onunla yeniden denemeye yönlendirilir.
- **Kütüphanede mevcut değil** — yazın veya tek seferlikse satırı silin.

Aynı yeteneğin aynı ajan tarafından yapılan sonraki başarılı bir çağrı, boşluğu açık listeden kaldırır. Düzeltilmiş satırları görmek için boşluk akışında `?resolved=1` kullanın (veya denetim görünümünü açın).

## Markdown düzenleyicide yetenek düzenleme

Yetenek dosyası düzenleyicisinin **Düzenle / Bölünmüş / Önizleme** modları vardır: ham monospace düzenleme, yan yana önizleme (geniş ekranlar) ve render edilmiş önizleme. Araç çubuğu seçimi sarar (kalın, italik, başlık, listeler, alıntı, kod, bağlantı) ve `Ctrl+B / Ctrl+I / Ctrl+K` metin alanında çalışır; `Ctrl+Shift+P` modları dolaşır. Kaydedilmemiş değişiklikler Önizlemede belirtilir. Düzenleyicinin altındaki isteğe bağlı çeviri paneli yalnızca okuma kopyasıdır — ajanlar diskteki dosyayı okumaya devam eder.

## Rehberli turlar

Her büyük sayfanın başlığında ana alanları açıklayan kısa bir rehberli tur başlatan ayrıksı bir `?` bulunur (görev oluşturma, LLM profilleri, worker eşzamanlılığı). Çapası olmayan sayfalar Yardım Merkezi konularına düşer.


<!-- en-sha: 87d2f823 -->
