# Tarayıcı

Ajanların MCP üzerinden yönettiği paylaşılan Chromium örneğini izlemek, bir akış insan etkileşimi gerektirdiğinde (CAPTCHA, SSO, OTP) manuel kontrolü devralmak ve çerezleri veya oturum durumunu kaybetmeden kontrolü geri vermek için **Kanıt → Tarayıcı**'yı kullanın.

![Sekme seçici, adres çubuğu ve Kontrolü devral içeren Paylaşılan Tarayıcı canlı görünümü](/docs/images/{{locale}}/browser.webp)

## Canlı paylaşılan tarayıcıyı izleyin

Canlı CDP ekran akışına (SSE üzerinden `/api/browser/stream`) bağlanmak için [Tarayıcıyı aç](/function/browser "cta") sayfasına gidin.

- Araç çubuğu açık sekmeleri, gezinme denetimlerini (**Geri**, **İleri**, **Yenile**, **Yeni sekme**), adres çubuğunu ve kontrolün şu anda bir ajanda mı yoksa operatörde mi olduğunu gösterir.
- Trafik kaydı etkinken paylaşılan tarayıcıdaki tüm HTTP/HTTPS trafiği ARTEX yakalama proxy'sinden geçer; böylece ziyaret edilen sayfalar otomatik olarak [Trafik](/help?topic=traffic-proxy) altında görünür.

## Kontrolü devralın ve geri verin

Bir ajan oturum açma formuna, MFA doğrulamasına veya bot karşıtı kapıya ulaştığında:

1. Üst çubukta **Devral**'a tıklayın. Kontrol sizdeyken ajanın tarayıcı araç çağrıları temiz bir şekilde duraklatılır.
2. Oturum açmayı tamamlamak, OTP girmek veya bir doğrulamayı çözmek için doğrudan canlı görünüm içinde tıklayın, yazın, kaydırın veya gezinin.
3. Kimliği doğrulanmış oturum hazır olduğunda **Geri ver**'e tıklayın. Ajan **aynı çerezler ve DOM durumu** ile **aynı sekmede** devam eder.

> [!TIP]
> Karmaşık bir SSO oturumunun kimlik doğrulamasını önceden yapmak istiyorsanız, bir görev başlatmadan önce **Tarayıcıyı başlat** ile paylaşılan tarayıcıyı elle de başlatabilirsiniz.

## Konsol URL gezinmesi ve derin bağlantılar

ARTEX, URL'ye gizli bilgi veya form yükü yazmadan tarayıcı **Geri** / **İleri** işlevlerinin sekmeler ve inceleyiciler arasında temiz çalışması için görünüm durumunu URL sorgu parametrelerinde tutar:

| Konsol görünümü | Sorgu parametresi |
| --- | --- |
| Görev ayrıntısı, bulgu ayrıntısı, arşiv, varlıklar, modeller, kurallar, araçlar, bildirimler | `tab` |
| Bulgular gruplaması | `view` |
| Sohbet konuşması (boş taslak dâhil) | `c` |
| Çalışma Alanı dizini | `path` |
| Trafik / araç çalıştırma / LLM kaydı inceleyicisi | `exchange` / `command` / `record` |
| Bir görev içinden açılan bulgudan bağlamsal dönüş | `from_task` |

> [!NOTE]
> İnceleyici seçimleri (`exchange`, `command`, `record`) istemci tarafı Geri/İleri gezinmesi için bellekte en fazla 100 ziyaret edilen satır tutar. Tam sayfa yenilemesinden sonra seçili satırın yüklenen listede bulunması gerekir.

## Tarayıcı gezinme regresyon kontrollerini çalıştırın (geliştirme)

Konsol yönlendirmesini veya gezinme hook'larını değiştirirseniz, birim test paketini ve Playwright regresyon betiğini sahte (mock) ön uca karşı çalıştırın (asla üretim veri kümesine karşı değil):

```bash
# Terminal 1: start the mock frontend
cd web
NEXT_PUBLIC_MOCK=1 npm run dev -- --hostname 127.0.0.1 --port 18791

# Terminal 2: run the Playwright navigation suite
ARTEX_TEST_URL=http://127.0.0.1:18791 python3 web/scripts/navigation-browser.py
```

<!-- en-sha: d5f12f74 -->
