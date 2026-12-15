# Sandbox ve çıkış kontrolü

ARTEX, görev başına Docker çalışanları, DNS sabitlemeli kapsamlı bir çıkış (egress) proxy'si ve operatör onaylı kapsam ile ajan tarafından keşfedilen kapsama arasında sıkı bir ayrım kullanarak görev yürütmesini ayrıcalıklı denetim düzleminden yalıtır.

[Yakalama Kurallarını aç](/system/intercept "cta")

## Mimari ve güven sınırları

`ARTEX_SANDBOX=required` (varsayılan) etkinken ARTEX sorumlulukları dört bileşene ayırır:

```text
artex (panel: API, UI, DB, LLM keys, no docker.sock)
   │  Bearer ARTEX_RUNNER_TOKEN (internal runner-net)
   ▼
artex-runner (:8789, sole holder of /var/run/docker.sock)
   ├── artex-worker-<id>   (uid 10001, read-only rootfs, /workspace:rw only)
   │      │  per-task internal:true network (artex-task-<id>)
   │      ▼
   └── artex-egress-<id>   (HTTP CONNECT :3128, SOCKS5 :1080, DNS pinning)
          │  egress-net (and capture-net when traffic capture is on)
          ▼
       approved target  +  /app/data/egress-audit/<id>/egress.jsonl
```

1. **Panel (`artex`)** — API, arayüz, zamanlayıcı, LLM döngüsü ve yalnızca veritabanı araçlarını çalıştırır. Asla `/var/run/docker.sock` bağlamaz ve `artex-runner` kullanılamadığında yerel yürütmeye geri dönmeyi reddeder.
2. **Çalıştırıcı (`artex-runner`)** — Her uç noktada `ARTEX_RUNNER_TOKEN` ile kimlik doğrulaması yapılan ve Docker/Podman soketini bağlayan tek servistir. Görev başına bir çalışan ve bir çıkış proxy'si oluşturup temizler.
3. **Çalışan (`artex-worker-<id>`)** — `10001:10001` olarak `--read-only`, `--cap-drop ALL`, `--security-opt no-new-privileges:true`, `--pids-limit 512`, `--cpus 2`, varsayılan `--memory 2g` (`ARTEX_WORKER_MEMORY_MIB` ile `512`–`32768` arasında yapılandırılabilir), `/tmp` ve `/home/exec` üzerinde sınırlı `tmpfs` ile çalışır ve yalnızca `/app/data/tasks/<id>:/workspace:rw` yolunu bağlar. **Yalnızca** `artex-task-<id>` dahili ağına bağlanır (varsayılan rota yoktur).
4. **Çıkış proxy'si (`artex-egress-<id>`)** — Tüm çalışan HTTP/HTTPS CONNECT (`:3128`) ve SOCKS5 (`:1080`) bağlantılarına aracılık eder, DNS'i sabitleyerek kendisi çözümler (DNS rebinding pencerelerini ortadan kaldırır) ve çalışanın okuyamadığı veya değiştiremediği `/app/data/egress-audit/<id>/egress.jsonl` dosyasına kurcalamaya dayanıklı JSONL günlükleri yazar.

> [!IMPORTANT]
> Yalıtım mantıksal çalışan veya komut başına değil, **görev başına** yapılır. Aynı görev içindeki eşzamanlı Bash çağrıları tek bir konteyneri ve `/workspace` dizinini paylaşır. Bir komut zaman aşımı veya kopan akış, çalışan konteynerini kaldırır (o görevdeki tüm eşzamanlı komutları ve ayrılmış alt işlemleri sonlandırır) ancak yeniden oluşturulan çalışan için `/workspace` dizinini korur.

## Varsayılan ret çıkışı ve asla-listeleri

Operatör onaylı kapsamı olmayan bir görevin **sıfır** giden ağ erişimi vardır. Çıkış proxy'si kuralları sırayla değerlendirir:

1. **Koşulsuz asla-listesi (`ARTEX_NEVER_CIDRS`)** — Hiçbir kapsam loopback, belirtilmemiş adresler, link-local (`169.254.0.0/16`, `fe80::/10`), bulut üstveri uç noktaları (`169.254.169.254`, `168.63.129.16`, `100.100.100.200`, `fd00:ec2::254`, `fd20:ce::254`), yönetim katmanı aralıkları (`100.64.0.0/10`, `fd7a:115c:a1e0::/48`), Docker köprü ağ geçitleri veya `egress-net`, `capture-net` ve görev alt ağlarını (eşlenmiş/NAT64 biçimleri dâhil) açamaz.
2. **Açık ret kuralları** — Genel varlık engellemeleri ve görev düzeyindeki `action=block` kuralları (`exact_domain`, `domain_suffix`, `fuzzy_domain`, `exact_ip`, `cidr`) izin listelerinden **önce** ve çözümlenen IP'lere karşı denetlenir. Hatalı biçimlendirilmiş kurallar fail-closed davranır.
3. **İzin listesi** — Operatör onaylı alan adı son ekleri ve açık CIDR'ler. Özel RFC1918 ve genel olmayan IPv6 aralıkları, bir operatör CIDR izniyle açıkça yetkilendirilmedikçe reddedilmeye devam eder.

### Kapsam kaymasını önleme (`approved_by_operator`)

Yalnızca operatör kontrolündeki eylemler `approved_by_operator = true` ayarlar ve çalışan çıkışı verir:

| Kaynak | Çalışan çıkışı verir mi? |
| --- | --- |
| Görev oluşturmada operatörün seçtiği şirketler, Görev Kapsamı arayüzü/API'si (`POST /api/tasks/{id}/scope`), operatör yeniden hedeflemesi veya görev izin kuralları | **Evet** |
| Ajan tarafından eklenen kapsam (`add_task_scope`) veya otomatik keşfedilen varlıklar (`insert_assets`) | **Hayır** (yalnızca kapsama) |
| Bir hedef kapısı istemini onaylama (elle veya Turbo modu ile) | **Hayır** (yalnızca araç çağrısı kapısını açar) |

> [!WARNING]
> [Onay Kayıtları](/help?topic=approval-records) içinde bekleyen bir hedef kapısı isteğini onaylamak yalnızca araç çağrısı kapısını açar. Çalışanın yeni bir ana bilgisayara ulaşmasına izin vermek için bunu görev sayfasındaki **Görev Kapsamı** bölümüne ekleyip onaylayın. Her proxy `HTTP 403` reddi bunu açıkça belirtir.

## Panel araçları, trafik kaydı ve Nmap

- **Panel tarafı `WebFetch`, yerel HTTP ve paylaşılan tarayıcı** — Bunlar çalışan konteynerinin dışında çalışır ve her URL, yönlendirme adımı ve sabitlenmiş bağlantıda aynı görev `EgressPolicy` politikasını uygular. Trafik kaydı açıkken `WebFetch` ve kayıt proxy'si HTTP çağrıları, DNS rebinding'in atlatamaması için yukarı akış bağlantılarını görev politikası üzerinden sabitler.
- **Çalışan trafik kaydı** — `traffic_capture` etkinken `artex-egress-<id>`, izin verilen HTTP(S) isteklerini başlangıç başına yakalama belirteciyle panelin kayıt proxy'sinden (`capture-net` üzerinden `artex:8788`) geçirir ve kayıt proxy'si yukarı akış bağlantısını çıkış proxy'sinin doğrudan bacağına (`:3129`) geri devreder. Kayıt proxy'sine ulaşılamıyorsa istekler yakalamayı atlamak yerine `502` ile başarısız olur. SOCKS5 trafiği proxy tarafından zorlanır ancak kaydedilmez.
- **Nmap shim** — Çalışanların varsayılan rotası olmadığı için `/usr/local/bin/nmap`, `artex-egress-<id>` üzerinden SOCKS5 kullanan bir TCP-connect shim'idir. Ham SYN, UDP, ICMP, `-sV`, `-sC` ve `-O` reddedilir; proxy reddi ile kapalı portlar ayırt edilemediği için açık olmayan portlar `inconclusive` olarak bildirilir.
- **Bulgu yeniden testleri** — Her yeniden test, kaynak görevin geçerli operatör onaylı kapsamını devralan geçici bir çalışan, proxy ve çalışma alanı (`tasks/retest-<conversation-id>`) alır ve bittiğinde konteynerleri temizler.

## Uygulanan çıkışı ve bilinen sınırları inceleme

Etkin sandbox modunu, `artex-egress-<id>` örneğine iletilen kesin `domains` ve `cidrs` değerlerini ve `egress.jsonl` dosyasındaki son girdileri incelemek için görevin **Genel bakış** sekmesini açın ve **Görev çıkışı** kartını (`GET /api/tasks/{id}/egress` ile desteklenir) kontrol edin.

Bir angajmanı denetlerken şu mimari sınırları aklınızda tutun:

- **Opak tüneller ve URL dizinleme** — `egress.jsonl` bağlantı üstverilerini (`task`, `time`, `host`, `port`, çözümlenen IP, protokol, karar, bayt) günlüğe kaydeder. CONNECT ve SOCKS5 girdileri tam URL'leri dizinlemez; tam HTTP istek/yanıt kanıtına ihtiyacınız olduğunda [Trafik kaydı](/help?topic=traffic-proxy) özelliğini etkinleştirin.
- **İkincil uzak atlamalar** — Ne Docker ne de çıkış proxy'si uzak bir hedefin giden ağını kontrol eder (örneğin izin verilen A hedefi B'ye bir SSRF isteği yaparsa).
- **Düşürülmüş mod (`ARTEX_SANDBOX=off`)** — Yalnızca yerel geliştirme için isteğe bağlıdır. Başlangıç uyarı başlığı günlüğe yazar ve görev olay günlüklerine `sandbox=off` damgalar. Paylaşılan veya güvenilmeyen ortamlarda asla kullanmayın.

Kapsam ve engelleme listelerini yapılandırmak için [Görevler](/help?topic=tasks) ve [Varlık Yakalama](/help?topic=asset-interception) kılavuzlarına bakın.

<!-- en-sha: 45b1d677 -->
