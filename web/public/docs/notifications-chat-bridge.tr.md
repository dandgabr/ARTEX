# Bildirimler ve sohbet botu

ARTEX, **giden bildirimleri** (bulgu uyarılarını sohbet, e-posta veya webhook'lara gönderme) **gelen sohbet botundan** (Telegram üzerinden ARTEX ile konuşma ve eylemleri onaylama) ayırır. İki özelliği bağımsız olarak kullanabilir veya ikisini birlikte etkinleştirebilirsiniz.

[Bildirimleri aç](/system/notify "cta") [Sohbet botunu aç](/system/chat-bridge "cta")

## Giden bildirimler

![Bildirimler konsolu](/docs/images/{{locale}}/notify.webp)

### Genel bildirim ayarlarını yapılandırın

**Yönetim → Bildirimler**'i açın ve **Genel ayarlar** bölümünü inceleyin:

- **Geri bağlantı URL'si** — ARTEX konsolunuzun genel temel URL'si (örneğin `https://artex.example.com`). Bildirimlerdeki "Ayrıntıları görüntüle" düğmeleri ve sohbet botu yanıtlarındaki bağlantılar için kullanılır.
- **Özet aralığı (dakika)** — **Özet** moduna ayarlı kanallar için toplu gönderim penceresi (1–1440).
- **Özet uzunluğu (karakter)** — En fazla bulgu özeti uzunluğu (`0` kırpmayı devre dışı bırakır, en fazla `4000`).
- **Bulgu başına listelenen varlık** — Uyarı başına gösterilen en fazla etkilenen varlık (`0` tümünü listeler, en fazla `50`).

### Bildirim kanalı ekleyin

1. **Kanallar** sekmesi altında **Kanal ekle**'ye tıklayın.
2. Bir kanal **Adı** girin ve kanal türünü seçin:
   - **Slack** (Incoming Webhook URL)
   - **Microsoft Teams** (Power Automate iş akışı webhook URL'si; eski Office 365 bağlayıcıları kabul edilmez)
   - **Telegram** (`Bot Token`, `Chat ID`, isteğe bağlı kendi barındırdığınız `API URL`)
   - **E-posta** (SMTP sunucusu, STARTTLS ile `587` veya **Örtük TLS** ile `465` portu, kimlik bilgileri, `From`, virgülle ayrılmış `Recipients`)
   - **Genel Webhook** (Hedef URL, HTTP yöntemi, özel üstbilgiler `KEY=VALUE`, isteğe bağlı Go gövde şablonu)
   - **DingTalk**, **Feishu** veya **WeCom** (Webhook URL ve isteğe bağlı imzalama gizli anahtarı)
3. **Gerçek zamanlı** veya **Özet** modunu seçin ve süzgeçleri yapılandırın: en düşük önem derecesi (`Low`, `Medium`, `High`, `Critical`), zafiyet sınıfı dâhil/hariç anahtar sözcükleri, görev kimlikleri, varlık kimlikleri ve durum değişikliği bildirimleri.
4. Kaydedin ve teslimi doğrulamak için **Test et**'e tıklayın. Yeniden denemeleri ve hataları **Teslim günlüğü** sekmesinde izleyin.

Örnek **Genel Webhook** gövde şablonu (başlıklardaki tırnak işaretlerinin JSON'u asla bozmaması için dize alanlarında her zaman `{{json ...}}` kullanın):

```json
{
  "title": {{json .Title}},
  "count": {{.Count}},
  "url": {{json .HomeURL}},
  "items": [
    {{- range $i, $it := .Items -}}
    {{- if $i }},{{ end -}}
    {"name": {{json $it.Name}}, "severity": {{json $it.Severity}}, "detail": {{json $it.DetailURL}}}
    {{- end -}}
  ]
}
```

## Gelen sohbet botu (Telegram)

![Sohbet botu konsolu](/docs/images/{{locale}}/chat-bridge.webp)

Sohbet botu giden HTTPS uzun yoklama (`getUpdates`) üzerinden bağlanır, bu nedenle ARTEX **gelen port gerektirmez**.

### Sohbetlerinizi bağlayın ve izin listesine alın

1. `@BotFather` ile özel bir bot oluşturun ve belirtecini kopyalayın. Başka bir yoklayıcı veya webhook tarafından kullanılan bir belirteci paylaşmayın.
2. **Yönetim → Sohbet botu**'nu açın, **Bot token** değerini yapıştırın, **Etkin** anahtarını açın ve **Kaydet**'e tıklayın.
3. Bot kimliğini doğrulamak için **Bağlantıyı test et**'e tıklayın. Yoklama başladığında **Durum** kartı **Çevrimiçi** olur.
4. **İzin verilen sohbet kimlikleri** boşken bot hiçbir sohbete hizmet vermez. Özel sohbetinizden veya grubunuzdan bota herhangi bir mesaj gönderin — sohbet kimliğini belirten tek bir ret yanıtı döner.
5. Sohbet kimliklerini (satır başına bir tane; grup kimlikleri `-1001234567890` gibi negatiftir) **İzin verilen sohbet kimlikleri** alanına yapıştırın.
6. Gruplar için yetkili operatörlerin sayısal kullanıcı kimliklerini **İzin verilen kullanıcı kimlikleri (gruplar)** alanına da ekleyin. Listede olmayan grup üyeleri kendi kullanıcı kimliklerini belirten bir ret yanıtı alır.
7. Kaydedin. Değişiklikler ARTEX'i yeniden başlatmadan hemen uygulanır.

> [!WARNING]
> İzin verilen bir grubun her üyesi botun oraya gönderdiği tüm mesajları (görev listeleri, bulgular ve onay istemleri) okuyabilir. Yalnızca her üyesinin angajman üstverilerini görmeye yetkili olduğu gruplara izin verin.

### Bot komutları ve uzaktan onaylar

| Komut | Eylem |
| --- | --- |
| `/tasks` | En son 10 görevi (sabitlenenler önce) durum ve bulgu sayılarıyla listeler. |
| `/task <id>` | Bu sohbet için etkin görevi seçer (geçerli seçimi görmek için `<id>` yazmayın). |
| `/pause [id]` | Seçili veya belirtilen görevi duraklatır. |
| `/resume [id]` | Seçili veya belirtilen görevi sürdürür. |
| `/findings [id]` | Bulgu sayılarını ve en kritik 10 bulguyu gösterir. |
| `/whoami` | Geçerli sohbet kimliğini ve kullanıcı kimliğinizi gösterir. |
| `/help` | Komut listesini gösterir. |

Komut olmayan her mesaj seçili görevin **ana ajanına** ([Sohbet](/help?topic=chat) içinde gösterilen aynı konuşmaya) gider.

Seçili görevde bir yakalama kuralı veya hedef kapısı onay gerektirdiğinde, bot tek kullanımlık **İzin ver** ve **Engelle** düğmeleri gönderir (30 dakika geçerli, tek kullanımlık SHA-256 nonce ile desteklenir) ve onaylayanı [Onay Kayıtları](/help?topic=approval-records) içinde `telegram:<user id>` olarak kaydeder.

> [!NOTE]
> **Metin alıntıları gönder** varsayılan olarak kapalıdır: yanıtlar yalnızca sabit ifadeleri, başlıkları, durumları, sayıları ve bağlantıları içerir. Yalnızca sohbetin süzülmüş ajan yanıtlarını (kod blokları çıkarılmış, yaygın kimlik bilgileri maskelenmiş, 1.500 karakterle sınırlı) almasına izin veriliyorsa açın.

### Sohbet köprüsü API'si

Yöneticiler sohbet köprüsünü kimliği doğrulanmış HTTP API üzerinden de yönetebilir:

```bash
# Inspect status and masked configuration
curl -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges

# Test the stored Telegram token
curl -X POST -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges/telegram/test
```

## Sonraki adımlar

- Uzaktan ve web onaylarını [Onay Kayıtları](/help?topic=approval-records) içinde denetleyin.
- Web konsolunda ajanlarla doğrudan [Sohbet](/help?topic=chat) üzerinden etkileşime geçin.
- `[tgbot]` günlük girdilerini [Günlükler, telemetri ve sistem ayarları](/help?topic=logs-settings) içinde inceleyin.

<!-- en-sha: 0d49f1f0 -->
