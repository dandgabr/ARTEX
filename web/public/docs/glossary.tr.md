# Sözlük

Standart ARTEX terminolojisi. Arayüz etiketleri veya diğer belgeler farklılaştığında bu başvuru kaynağı esas alınır.

## Temel mimari ve ajanlar

| Terim | Tanım |
| --- | --- |
| **Görev** | Bir kapsamı, isteğe bağlı doğrulanabilir hedefleri, kısıtları ve bunu yürüten ajanları birleştiren yetkili tek bir sızma testi angajmanı. |
| **Planlayıcı** | Keşfedilen saldırı yüzeyini analiz eden, sırada neyin test edileceğine karar veren ve çalışanlar için **niyetleri** sıralayan ajan. |
| **Çalışan** | Bir sandbox konteyneri içinde çalışan ve aynı anda planlanmış bir niyeti yerine getiren yalıtılmış yürütme ajanı. |
| **Ana ajan (Mainagent)** | Bir görev içinde operatör sohbet mesajlarına aracılık eden ve yürütmeyi denetleyen eşgüdüm ajanı. |
| **Niyet** | Planlayıcı tarafından üretilen ve bir Çalışana atanan ayrı planlı iş birimi. |
| **Dreamer** | Tamamlanan yörüngeleri gözden geçiren ve çalıştırmalar genelinde yeniden kullanılabilir dersler ile metodoloji iyileştirmeleri çıkaran arka plan yansıtma ajanı. |
| **Beceri** | Belirli teknolojiler veya zafiyet sınıfları için test metodolojisini standartlaştırmak amacıyla ajanlar tarafından yüklenen yeniden kullanılabilir talimat rehberi (`skills/<name>/SKILL.md`). |
| **MCP** | Model Context Protocol — ARTEX tarafından hem harici araç sunucularını ajanlara bağlamak hem de `artex-mcp-server` aracılığıyla ARTEX yeteneklerini harici IDE'lere açmak için kullanılan açık protokol. |

## Korumalar, kapsam ve yönetişim

| Terim | Tanım |
| --- | --- |
| **Kapsam** | Ajanların bir görev için test edebileceği yetkili alan adları, ana bilgisayarlar, URL'ler ve CIDR ağları kümesi ile açık hariç tutmalar. |
| **Hedef Kapısı (Target Gate)** | Çalışanlar bir hedefle iletişime geçmeden veya önceden onaylı sınırların ötesine geçmeden önce uygulanan ve operatör onayı gerektirebilen yetkilendirme kontrol noktası. |
| **Yakalama Kuralı** | Yürütme öncesinde bir araç adını, `tool_input` JSON'unu, Go RE2 düzenli ifadesini veya Bash `argv` ön ekini eşleştiren önceliklendirilmiş politika kuralı (`İzin ver`, `Engelle` veya `Sor`). |
| **Onay Kaydı** | Bir Yakalama Kuralı, model yedek yargıcı veya Hedef Kapısı bir eylemi değerlendirdiğinde ya da duraklattığında oluşturulan denetlenebilir kuyruk girdisi ve karar günlüğü. |
| **Çıkış Proxy'si (Egress Proxy)** | Sandbox içindeki çalışanlar için kapsam izin listelerini zorunlu kılan ve isteğe bağlı olarak yapılandırılmış yukarı akış genel proxy'sine zincirlenen denetimli giden ağ aracısı. |
| **Sandbox** | Çalışan yürütmesini sınırlayan ve doğrudan aracısız ağ erişimini önleyen konteyner yalıtım zarfı (`ARTEX_SANDBOX=required`). |
| **Gürültü profili** | Otomatik tarama ve yoklamaların ne kadar agresif veya gizli olabileceğini denetleyen yapılandırma. |

## Kanıt, trafik ve raporlama

| Terim | Tanım |
| --- | --- |
| **Bulgu** | Bir görev sırasında kaydedilen, önem derecesine ve zafiyet sınıfına göre kategorize edilen doğrulanmış ve kanıta dayalı güvenlik zafiyeti veya zayıflığı. |
| **Kanıt** | Bir Bulguya veya olguya bağlı birebir, doğrulanabilir ispat — örneğin yakalanmış bir HTTP istek/yanıt alışverişi veya kayıtlı araç çıktısı. |
| **Köken (Provenance)** | Bir Bulguyu, olguyu veya hedef kanıtını tam olarak kaynak araç çalıştırmasına, yakalanan trafik kaydına ve ajan turuna bağlayan doğrulanabilir zincir. |
| **Yeniden test** | Taze kanıt toplamak ve gidermenin başarılı olup olmadığını doğrulamak için bir Bulgunun kanıtını hedefe karşı yeniden çalıştırma. |
| **HAR** | HTTP Archive (HAR 1.2) — Yakalanan HTTP isteklerini, yanıtlarını, üstbilgilerini ve zamanlamalarını içeren ve **Kanıt → Trafik** üzerinden dışa aktarılan standart JSON biçimi. |
| **Tamper Hook** | Kayıt proxy'sinden geçen istek veya yanıtları programlı olarak değiştiren, yalnızca operatöre özel canlı HTTP değiştirme hook'u (`ARTEX_TAMPER_HOOKS_ENABLED`). |
| **Rapor** | Doğrulanmış bulgulardan ve bağlı kanıtlarından oluşturulan teslimat; oluşturulduktan sonra temel kanıt değiştiğinde **Eskimiş** olarak işaretlenir. |

## İlgili konular

- İlk angajmanınızı [Hoş geldiniz ve ilk erişim](/help?topic=getting-started) ile başlatın.
- Görevlerin, kapsamın ve yaşam döngülerinin nasıl çalıştığını [Görevler](/help?topic=tasks) içinde öğrenin.
- Kanıt bağlamayı ve yeniden testleri [Bulgular](/help?topic=findings) içinde anlayın.

<!-- en-sha: 33ca22bb -->
