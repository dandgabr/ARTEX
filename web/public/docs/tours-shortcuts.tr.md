# Turlar ve alan yardımı

Uygulama içi yardimin üç katmanı, tümü arayüz dilinde:

- **Sayfa başına rehberli turlar** — sayfa başlığındaki ayrıksı `?`, o ekranın ana alanlarının kısa bir driver.js turunu başlatır (görev oluşturma, LLM profilleri, worker eşzamanlılığı, bulgular, varlıklar ve daha fazlası). İlk girişte bir kez sunulur; Yardım Merkezi'nden veya sayfa başlığından istediğiniz zaman tekrar oynatılır.
- **Alan yardımı (etiketin yanındaki `?`)** — alanın ne yaptığını, ne beklendiğini ve sonrasında ne olacağını açıklayan bir popover. Girişi olmayan alanlar hiçbir şey göstermez (fail-open).
- **Belgelendirme** — bu Yardım Merkezi, ekran ailesi başına bir konu, ekran görüntüleriyle.

## Markdown düzenleyicide klavye kısayolları

`Ctrl+B` kalın, `Ctrl+I` italik, `Ctrl+K` bağlantı; `Ctrl+Shift+P` Düzenle / Bölünmüş / Önizleme arasında dolaşır.

## Çeviriler neden geride kalabilir

İngilizce kaynak doğrudur; çeviriler, İngilizce değiştiğinde sapmayı işaretleyen gizli bir `en-sha` işareti taşır. Makine destekli çeviriler depoda yerel inceleme bekliyor olarak işaretlenir.

<!-- en-sha: b24de40e -->
