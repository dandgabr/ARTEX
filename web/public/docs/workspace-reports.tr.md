# Çalışma alanı ve raporlar

Ajanların ürettiği dosyaları incelemek, yüklemek, düzenlemek ve indirmek için **Angajmanlar → Çalışma Alanı**'nı; sızma testi teslimatlarını gözden geçirmek ve kopyalamak için görevin **Rapor** sekmesini kullanın.

![Çalışma Alanı dizin gezgini ve dosya önizleme paneli](/docs/images/{{locale}}/workspace.webp)

## Çalışma Alanında görev yapıtlarına göz atın

Paylaşılan çalışma dizininde gezinmek için [Çalışma Alanını aç](/function/workspace "cta") sayfasına gidin (`?path=` etkin klasörü tarayıcı geçmişinde izler).

| Eylem | Davranış |
| --- | --- |
| **Klasör aç** | Dizin ağacında yukarı çıkmak için bir dizin satırına tıklayın veya içerik haritası çubuğunu kullanın. |
| **Önizle / Düzenle** | Metin dosyaları sözdizimi önizlemesi ve satır içi düzenleyiciyle yan panelde açılır; görseller doğrudan işlenir; çok büyük metin dosyaları son kısım (tail) önizlemesi gösterir; ikili dosyalar indirme istemi açar. |
| **Yükle** | Özel sözlük listelerini, PoC betiklerini veya hedef belgelerini geçerli dizine gönderin. |
| **Yeni klasör** | Angajman yapıtlarını düzenlemek için alt dizinler oluşturun. |
| **İndir / Sil** | Tekil dosyaları yerel olarak dışa aktarın veya geçici yapıtları kaldırın. |

> [!WARNING]
> Satır içi Çalışma Alanı düzenleyicisindeki kaydedilmemiş değişiklikler tarayıcıda sayfadan ayrılma uyarısını tetikler. Başka bir sayfaya gitmeden veya paneli kapatmadan önce **Kaydet**'e tıklayın.

## Görev raporlarını inceleyin ve kopyalayın

Bir angajman tamamlandığında (veya bulgular doğrulandıktan sonra) [Görevleri aç](/function/tasks "cta") sayfasında görevi açın ve **Rapor** sekmesine geçin:

1. Görevin doğrulanmış bulgularından, kapsamından ve kanıtlarından oluşturulan işlenmiş **Sızma testi raporu (Markdown)** içeriğini gözden geçirin.
2. Teslim şablonunuza veya bilet takip sisteminize yapıştırmak üzere tam Markdown kaynağını panonuza kopyalamak için kart üstbilgisindeki **Kopyala**'ya tıklayın.

> [!NOTE]
> **Rapor** sekmesi *Henüz rapor yok* gösteriyorsa, angajman henüz nihai bir rapor oluşturmamıştır veya doğrulanmış bulgusu yoktur. Önce görev durumunu ve [Bulgular](/help?topic=findings) sayfasını kontrol edin.

## Bulguları toplu olarak dışa aktarın

Bir veya daha fazla görev genelinde bağımsız bir teslimata ihtiyaç duyduğunuzda:

1. [Bulguları aç](/function/findings "cta") sayfasına gidin ve göreve, önem derecesine veya doğrulama durumuna göre süzün.
2. **Bulguları dışa aktar**'a tıklayın; kapsamı (seçili öğeler, geçerli süzgeç veya tüm bulgular) ve biçimi (örneğin, **Markdown özet raporu (tek bir .md dosyası)**) seçin.
3. Tarayıcı oluşturulan dosyayı otomatik olarak indirir.

## Tamamlanan çalışma alanlarını arşivleyin

Raporları, trafiği veya çalışma alanı dosyalarını kaybetmeden yerel disk alanı açmak için tamamlanan görevleri [Görevler](/function/tasks) sayfasından [Günlükler, telemetri ve sistem ayarları](/help?topic=logs-settings) altında yapılandırılan depolama arka ucuna arşivleyin.

```bash
# Example: verify downloaded report Markdown locally
head -n 40 ./artex-report.md
```

<!-- en-sha: 4fe9a883 -->
