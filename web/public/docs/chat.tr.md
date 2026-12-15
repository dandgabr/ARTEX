# Sohbet

ARTEX ajanlarıyla doğrudan konuşmak, incelemeleri etkileşimli olarak yönlendirmek, dosya eklemek ve canlı bir turu kesmeden yan sorular sormak için **Sohbet**'i (**Genel bakış → Sohbet**) kullanın.

![ARTEX Sohbet arayüzü](/docs/images/{{locale}}/chat.webp)

[Sohbeti aç](/chat "cta")

## Konuşmaları başlatın ve düzenleyin

1. **Genel bakış → Sohbet**'i açın ve bir ajan seçin (veya sol şeritte ajana göre gruplanmış bir konuşma seçin).
2. Talimatınızı yazın ve akışlı bir tur başlatmak için gönderin; canlı bir rozet ajanın etkin şekilde çalıştığını gösterir.
3. Önemli dizileri şeridin üstünde tutmak için **Sabitle** seçeneğini kullanın veya kullanmadığınız ajan gruplarını daraltın.
4. Göndermeden önce ataç düğmesiyle başvuru dosyaları (OpenAPI belirtimleri, kapsam notları veya temizlenmiş günlükler gibi) ekleyin.

> [!NOTE]
> Başka bir sayfaya gidip `/chat` adresine döndüğünüzde Sohbet en son açık olan konuşmanızı hatırlar.

## Bahsetmeler ve onaylarla ajanları yönlendirin

- Bahsetme menüsü tarafından desteklenen belirli varlıklara veya bağlam öğelerine başvurmak için yazma alanında `@` yazın.
- Etkileşimli bir araç çağrısı bir yakalama politikasını tetiklediğinde, konuşma içinde satır içi bir onay istemi görünür; böylece diziden ayrılmadan **Onayla** veya reddet işlemini yapabilirsiniz.
- Ajan yanlış yöne giderse akışlı turu durdurmak için durdur düğmesini kullanın, ardından düzeltici bir talimat gönderin.

## `/btw` ile yan soru sorun

Bir ajan turun ortasındayken ana çalışmayı rayından çıkarmadan veya iptal etmeden bir şeyi netleştirmek istediğinizde **Yan soru** özelliğini kullanın:

```text
/btw Which endpoints have you tested so far, and did any return 403?
```

1. Mesajınızın başına `/btw ` ekleyin (veya **Yan soru** düğmesine tıklayın).
2. Ana ajan turuna kesintisiz devam ederken yanıtı **Yan soru** panelinde inceleyin.

> [!TIP]
> Uzun bir tarama veya çok adımlı bir araç dizisi çalışırken ilerlemeyi kontrol etmek, varsayımları doğrulamak veya bir sonraki takip isteminizi hazırlamak için `/btw` kullanın.

## Sohbet ve Görevler ne zaman kullanılır?

- Anlık analiz, tek adımlı doğrulama, istem yineleme veya uzman bir ajanı etkileşimli olarak yönlendirme için **Sohbet**'i kullanın.
- Planlayıcı ayrıştırması, paralel çalışanlar, kalıcı kapsama grafikleri ve resmi rapor oluşturma gerektiren tam kapsamlı angajmanlar için **Angajmanlar → Görevler** ([Görevleri aç](/function/tasks "cta")) sayfasını kullanın.

## İlgili kılavuzlar

- [Ajanlar ve Dreamer](/help?topic=agents-dreamer) — Ajan personalarını ve model bağlamalarını özelleştirin.
- [Görevler](/help?topic=tasks) — Yapılandırılmış, kapsamlı angajmanlar yürütün.
- [Bildirimler ve sohbet botu](/help?topic=notifications-chat-bridge) — Onayları ve güncellemeleri Slack, Telegram veya Discord'a bağlayın.

<!-- en-sha: e10bc1d9 -->
