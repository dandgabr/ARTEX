# Hoş geldiniz ve ilk erişim

ARTEX, sıkı kapsam ve çıkış (egress) kontrolleri altında yalıtılmış çalışan sandbox'ları yürüten, otonom ve LLM tabanlı bir sızma testi konsoludur. Bu eğitim sizi ilk oturum açma sürecinden geçirir ve konsolun nasıl düzenlendiğini gösterir.

![ARTEX Pano genel görünümü](/docs/images/{{locale}}/dashboard.webp)

## 1. Tek kullanımlık kurulum token'ını alın

Yeni bir kurulumda ARTEX, başlangıçta tek kullanımlık bir **Kurulum token'ı** oluşturur.

1. Tarayıcınızda ARTEX URL'sini açın (yerel bir kurulum için `http://localhost:8787`).
2. Sunucu günlüklerinden kurulum token'ını okuyun:

```bash
docker compose logs artex | grep "Setup token"
```

3. Kurulum ekranında **kullanıcı adınızı**, **parolanızı** ve **Kurulum token'ını** girin, ardından oturum açın.

> [!NOTE]
> Kurulum token'ı yalnızca ilk operatör hesabını oluşturmak için bir kez gereklidir. Sonraki oturum açmalarda kullanıcı adınız ve parolanız kullanılır.

## 2. Altı konsol alanını tanıyın

Sol kenar çubuğu ARTEX'i altı operasyonel alana ayırır:

- **Genel bakış** — Canlı sistem durumu için [Pano](/dashboard) ve etkileşimli ajan yönlendirmesi için [Sohbet](/chat).
- **Angajmanlar** — [Görevler](/function/tasks), [Bulgular](/function/findings), [Varlıklar](/function/assets), [Varlık Eşitleme](/function/sync) ve [Çalışma Alanı](/function/workspace).
- **Kanıt** — [Trafik](/function/traffic), [Tarayıcı](/function/browser), [Araç Çalıştırma](/function/commands) ve [LLM Kayıtları](/function/llm-records).
- **Yapay zekâ ve araçlar** — [LLM](/system/llm), [Ajan](/system/agents), [Beceri](/system/skills), [Araçlar](/system/tools) ve [MCP](/system/mcp).
- **Korumalar** — [Yakalama Kuralları](/system/intercept), [Varlık Yakalama](/system/intercept/assets) ve [Onay Kayıtları](/system/intercept/approvals).
- **Yönetim** — [Bildirimler](/system/notify), [Sohbet botu](/system/chat-bridge), [Günlükler](/system/logs) ve [Sistem Ayarları](/system/settings).

## 3. Güvenlik sınırını anlayın

Her görev, sınırsız internet erişimi olmayan yalıtılmış bir çalışan konteyneri içinde yürütülür. Giden istekler, yalnızca görevin onaylı kapsamındaki ana bilgisayarlara izin veren denetimli bir çıkış (egress) proxy'sinden geçer. Yalıtım ve kapsam kapılarının nasıl çalıştığını görmek için [Sandbox ve çıkış kontrolü](/help?topic=sandbox-egress) kılavuzuna bakın.

> [!WARNING]
> Görevleri yalnızca test etmek için açıkça yetkilendirildiğiniz sistemlere karşı çalıştırın. Her görev kapsamını onaylı alan adları, ana bilgisayarlar ve ağlarla sınırlı tutun.

## Sonraki adımlar

1. [İlk LLM'nizi yapılandırın](/help?topic=quick-setup-llm) kılavuzunda bir model sağlayıcısı bağlayın.
2. [İlk görevinizi çalıştırın](/help?topic=first-engagement) kılavuzunda bir angajman başlatın ve tamamlayın.

[Panoyu aç](/dashboard "cta")

<!-- en-sha: cff0b0f4 -->
