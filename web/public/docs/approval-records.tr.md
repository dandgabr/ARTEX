# Onay kayıtları

Onay kayıtları, bekleyen insan döngüsü (human-in-the-loop) kararları için merkezi bir kuyruk ve yakalama kuralları, model yedek yargıcı veya hedef kapısı tarafından değerlendirilen her araç çağrısının eksiksiz denetim günlüğünü sağlar.

![Onay kayıtları konsolu](/docs/images/{{locale}}/approvals.webp)

[Onay Kayıtlarını aç](/system/intercept/approvals "cta") [Yakalama Kurallarını aç](/system/intercept "cta")

## Bekleyen onayları inceleyin ve karara bağlayın

Bir ajan denetime tabi bir aracı çağırdığında veya onay gerektiren bir hedefe erişim istediğinde, eylem **Onay bekleniyor** durumu ve deterministik bir **Risk** rozeti (**Düşük**, **Orta** veya **Yüksek**, 0–100 puan) ile duraklatılır.

1. **Korumalar → Onay Kayıtları**'nı (veya bir görev içindeki bekleyen onaylar şeridini) açın.
2. Engellenen çalışanlara odaklanmak için **Durum**'a (`Onay bekleniyor`) göre süzün.
3. Ayrıntı görünümünü açmak ve şunları incelemek için bir satıra tıklayın:
   - Kaynak **Görev** veya **Sohbet konuşması** bağlantısı.
   - **İncelenen çağrı** (`tool_name` ve `arguments`).
   - Eşleşen kural adı veya **Model kararı** gerekçesi.
4. Çalışanın devam etmesine izin vermek için **İzin ver**'e veya çağrıyı engelleyip reddi ajana döndürmek için **Reddet**'e tıklayın.

> [!TIP]
> Telegram [Bildirimler ve sohbet botu](/help?topic=notifications-chat-bridge) yapılandırdıysanız, seçili göreve ait bekleyen onaylar tek kullanımlık **İzin ver** ve **Engelle** düğmeleriyle izin verilen sohbetlere de iletilir.

## Denetim alanlarını anlayın

Her kayıt bir karara nasıl ulaşıldığını ve sonrasında ne olduğunu korur:

| Alan | Değerler | Anlamı |
| --- | --- | --- |
| **Durum** | `Pending approval`, `Allowed`, `Denied`, `Timed out` | Yetkilendirme kapısının nihai veya geçerli durumu. |
| **Karar veren** | `Human`, `Rule`, `Model`, `System`, `Turbo` | İsteği çözen aktör (`Turbo`, görev Turbo modu tarafından verilen otomatik onayları işaretler; uzak sohbet onayları `telegram:<user id>` kaydeder). |
| **Yürütme durumu** | `Not started`, `Not executed`, `Allowed, awaiting execution result`, `Execution succeeded`, `Execution failed` | Onaylanan çağrının gerçekten çalışıp çalışmadığı ve başarılı olup olmadığı. |

## Model inceleme bağlamını denetleyin

LLM yedeği tarafından değerlendirilen istekler için kayıt ayrıntı panelini açın ve şunları denetlemek üzere **Model inceleme bağlamı** bölümünü genişletin:

- **İncelenen çağrı** — Yargıç modele gönderilen kesin JSON yükü (`tool_name` ve `arguments`):

```json
{
  "tool_name": "Bash",
  "arguments": {
    "command": "nmap -sV -p 80,443 target.example.com"
  }
}
```

- **Arka plan** — İncelemeye eklenen kullanıcı mesajı anlık görüntüsü (varsa), kırpıldığında işaretlenir.
- **Kaynak bağlantı** — Doğrudan [Görevler](/help?topic=tasks) veya [Sohbet](/help?topic=chat) içindeki kesin yürütme turuna atlamak için satırdaki görev veya konuşma bağlantısına tıklayın.

> [!NOTE]
> Bir operatör yanıt vermeden önce onay zaman aşımına uğrarsa, ARTEX kuralın yapılandırılmış zaman aşımı eylemini (`Auto-deny` veya `Auto-allow`) uygular ve denetim günlüğüne **Zaman aşımına uğradı** kaydeder.

## Sonraki adımlar

- Hangi komutların onay isteyeceğini [Yakalama Kuralları](/help?topic=interception-rules) içinde ayarlayın.
- Onay istemlerini [Bildirimler ve sohbet botu](/help?topic=notifications-chat-bridge) aracılığıyla uzaktan alın.
- Sandbox ve çıkış kapılarının onaylarla nasıl etkileştiğini [Sandbox ve çıkış kontrolü](/help?topic=sandbox-egress) kılavuzunda inceleyin.

<!-- en-sha: a3304183 -->
