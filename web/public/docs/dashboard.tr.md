# Pano

Etkin angajmanları, token tüketimini, keşfedilen varlıkları, HTTP trafik sağlığını ve çalışma zamanı durumunu tek bir görünümden izlemek için **Pano**'yu (**Genel bakış → Pano**) kullanın.

![ARTEX Pano metrikleri ve telemetrisi](/docs/images/{{locale}}/dashboard.webp)

[Panoyu aç](/dashboard "cta")

## Canlı angajman durumunu kontrol edin

Üst özet satırı konsol etkinliğinin anlık bir görüntüsünü sunar:

- **Etkin görevler** — Şu anda planlama veya çalışma aşamasındaki angajman sayısı ve her göreve doğrudan bağlantılar.
- **Varlık düğümleri** — Keşfedilen toplam kök alan adları, alt alan adları, IP'ler, uygulamalar, servisler ve uç noktalar.
- **Trafik alışverişleri** — Proxy tarafından kaydedilen HTTP istek ve yanıtlarının sayısı.
- **Token kullanımı** — Görevler genelinde giriş, çıkış ve önbellek okuma token hacmi ile günlük eğilim grafiği.

> [!TIP]
> **Etkin görevler** takılmış bir ilerleme gösterirken **Token kullanımı** hızla yükseliyorsa, etkin görevin oturumlarını açın ve tekrarlanan araç hatalarını veya yetersiz bir yerel bağlam penceresini kontrol edin.

## Bulguları ve görev etkinliğini inceleyin

Operatör dikkatini önceliklendirmek için orta panelleri kullanın:

1. Önem derecesine göre (**Kritik**, **Yüksek**, **Orta**, **Düşük** ve bilgilendirme) **Bulgular** dağılımını kontrol edin ve yüksek etkili öğeler için doğrudan [Bulgular](/function/findings) sayfasına geçin.
2. Onay bekleyen görevleri, duraklatılmış çalıştırmaları veya raporlamaya hazır yeni tamamlanmış angajmanları görmek için **Görevler** listesini inceleyin.
3. Keşfin kapsamınız için beklenen saldırı yüzeyiyle örtüşüp örtüşmediğini doğrulamak için **Varlık dağılımı** bölümünü kontrol edin.

## Trafiği ve sistem durumunu izleyin

Alt paneller, genel bakıştan ayrılmadan operasyonel sağlığı gösterir:

- **Trafik durum kodları** ve **Son istekler** — Hedef ana bilgisayarlarda `403`/`429` (WAF engellemesi veya hız sınırlaması) ya da `5xx` yanıtlarındaki ani artışları tespit edin.
- **Sistem durumu** — **Trafik kaydı** durumunu ve ajan turlarına hizmet veren **Etkin model** bilgisini doğrulayın.

> [!NOTE]
> Tarayıcı sekmesi görünür olduğu sürece Pano metrikleri otomatik olarak yenilenir. Konteyner düzeyinde hata izlerine ihtiyaç duyduğunuzda **Yönetim → Günlükler** ([Günlükleri aç](/system/logs "cta")) bölümüne geçin.

## İlgili kılavuzlar

- [Görevler](/help?topic=tasks) — Görev yaşam döngüsünü, eşzamanlılığı ve kapsamı kontrol edin.
- [Bulgular](/help?topic=findings) — Önem derecesi özetinde gösterilen zafiyetleri önceliklendirin ve doğrulayın.
- [Günlükler, telemetri ve sistem ayarları](/help?topic=logs-settings) — Çalışan eşzamanlılığını ayarlayın ve çalışma zamanı günlüklerini inceleyin.

<!-- en-sha: ac16d05d -->
