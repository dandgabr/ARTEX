# Araç çalıştırma ve LLM kaydı

Ajanların çalıştırdığı her aracı ve kabuk komutunu denetlemek için **Kanıt → Araç Çalıştırma**'yı; ajan davranışında hata ayıklarken ham model istem/yanıt dökümlerini yakalayıp incelemek için **Kanıt → LLM Kayıtları**'nı kullanın.

## Araç çalıştırmalarını denetleyin

Görevler genelinde yürütülen her araç çağrısının kronolojik günlüğünü incelemek için [Araç Çalıştırmayı aç](/function/commands "cta") sayfasına gidin.

![Görev süzgeci, arama çubuğu ve çağrı istatistikleriyle Araç Çalıştırma tablosu](/docs/images/{{locale}}/commands.webp)

### Çalıştırmaları süzün ve inceleyin

- **Görev**'e göre süzün veya araç adlarını, kabuk komutlarını ya da JSON argümanlarını eşleştirmek için arama kutusuna bir anahtar sözcük yazın.
- Bash çağrıları için ARTEX, çıplak komutu doğrudan tabloda göstermek üzere `{"command":"..."}` yapısını açar; diğer araçlar biçimlendirilmiş JSON argümanlarını gösterir.
- Tam girişi, stdout/stderr çıktısını, çıkış durumunu, süreyi ve zaman damgalarını incelemek için herhangi bir satıra tıklayın (`?command=` açık paneli tarayıcı geçmişinde izler).

### Çağrı istatistiklerini inceleyin

Şu anda süzülmüş veri kümesi için **Çağrı sıralaması** iletişim kutusunu açmak üzere **Çağrı istatistikleri**'ne tıklayın. [Araçlar ve Ghidra](/help?topic=tools-ghidra) bağlamalarınızı veya [Yakalama Kuralları](/help?topic=interception-rules) ayarlarınızı ince ayarlamadan önce gürültülü araçları, tekrarlanan hataları veya hata artışlarını tespit etmek için kullanın.

## LLM alışverişlerini kaydedin ve inceleyin

Tur başına tam model istek ve yanıt yüklerini, token sayılarını ve gecikmeyi incelemek için [LLM Kayıtları](/function/llm-records "cta") sayfasını açın.

![LLM Kayıtları anahtarı, süzgeç çubuğu ve istem/yanıt inceleyicisi](/docs/images/{{locale}}/llm-records.webp)

> [!IMPORTANT]
> **LLM Kayıtları varsayılan olarak kapalıdır** (`settings.llm_record`). Kapalıyken arka uç sıfır istem/yanıt yükü kaydeder. İzlemek istediğiniz çalıştırmayı başlatmadan önce sayfadaki kayıt anahtarını açın.

### Dökümleri süzün, inceleyin ve temizleyin

1. Planlayıcı, çalışan ve sohbet ajanları genelinde turları yakalamaya başlamak için **LLM Kayıtları**'nı açın.
2. Belirli bir akıl yürütme döngüsünü yalıtmak için kayıtları **Görev**, **Oturum** veya **Model**'e göre daraltın.
3. Biçimlendirilmiş JSON isteğini, model yanıtını, araç çağrılarını, gecikmeyi ve token kullanımını incelemek için bir kayda tıklayın (`?record=` seçimi izler); parçacıkları dışa aktarmak için her paneldeki kopyala düğmelerini kullanın.
4. Hata ayıklamayı bitirdiğinizde kaydı kapatın ve belirli bir göreve ait kayıtlı LLM dökümlerini temizlemek için görev düzeyinde silme eylemini kullanın.

> [!WARNING]
> Kaydedilen LLM alışverişleri hassas hedef verileri, oturum belirteçleri ve araç çıktıları içerebilir. İstem düzeyinde adli incelemeye etkin biçimde ihtiyacınız olmadığında kaydı devre dışı bırakın ve yedekleri paylaşmadan önce görev dökümlerini temizleyin.

## Görünümler arasında kanıtları ilişkilendirin

Bir angajmanın eksiksiz denetim izi için bu iki görünümü şunlarla eşleştirin:

- Bir komutun ürettiği ham HTTP paketleri için [Trafik, HAR, kimlik farkı ve proxy'ler](/help?topic=traffic-proxy).
- İşlem düzeyinde çalışma zamanı günlükleri ve bağlam sıkıştırma telemetrisi (`ARTEX_CONTEXT_TELEMETRY`) için [Günlükler, telemetri ve sistem ayarları](/help?topic=logs-settings).

```text
# Typical triage workflow
Tool Execution (failed command) -> Traffic (HTTP 403/500) -> LLM Recording (prompt & tool-call args)
```

<!-- en-sha: 6385e39a -->
