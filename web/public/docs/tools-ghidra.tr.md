# Araçlar ve Ghidra

**Yapay zekâ ve araçlar → Araçlar** altında yerleşik ve özel güvenlik araçlarını yönetin, Docker sandbox modunda betik hedef çıkarımının nasıl davrandığını anlayın ve statik ikili analiz için isteğe bağlı Ghidra sidecar'ını etkinleştirin.

![Araçlar yönetimi](/docs/images/{{locale}}/tools.webp)

[Araçları aç](/system/tools "cta")

## Sistem araçları ve özel araçlar

**Yapay zekâ ve araçlar → Araçlar** araçları iki gruba ayırır:

- **Yerleşik araçlar** — Temel ARTEX araçları (Bash, dosya işlemleri, HTTP, bulgu bildirimi, `ghidra_*` vb.). Açıklamaları, parametre varsayılanlarını ve ajan başına bağlamaları özelleştirebilirsiniz.
- **Özel araçlar** — Yeniden kullanılabilir `command`, `script` veya `http` işleyicileri tanımlamak ve bunları belirli ajanlara bağlamak için **Özel araç oluştur**'a tıklayın.

> [!NOTE]
> `ARTEX_SANDBOX=required` modunda Bash ile özel `command`/`script` araçları, `Dockerfile.worker` içinde kurulu paketleri (Bash, curl, DNS yardımcı programları, Git, jq, Nmap shim, Python) kullanan görev başına Docker çalışanı içinde yürütülür. Özel `http` araçları görev kapsamı zorlamasıyla panelde çalışır.

## Docker sandbox modunda betik hedef çıkarımı

`ARTEX_SANDBOX=required` modunda Bash ve işlenmiş özel `command`/`script` işleyicileri, zorunlu görev başına çıkış proxy'sinin arkasında çalışır:

- **Varsayılan kurulumlar (önceden tanımlı engelleme kuralları etkin)** — Önceden tanımlı dört genel engelleme kuralı etkin olduğu için ARTEX, Bash ve betik gövdelerinde klasik hedef çıkarım taramasını sürdürür. Yalnızca taramayı atlamak için genel engelleme kurallarını devre dışı bırakmak önerilmez.
- **Etkin genel/görev engelleme veya görev izin kuralı olmayan görevler** — Bir Bash/betik gövdesi içinde URL, heredoc veya IP yazdırmak artık tarama zamanında hedef kapısı onay istemlerini tetiklemez; gerçek ağ bağlantıları yine görev başına çıkış proxy'si tarafından onaylı görev kapsamına karşı zorlanır.
- **Her zaman denetime tabi** — Yerel HTTP araçları, özel `http` işleyicileri, ön kontrol parametre taramaları, yönetilmeyen uzak araçlar, bulgu yeniden testleri ve `ARTEX_SANDBOX=off` her zaman klasik hedef kapısını korur.

## Ghidra ile statik ikili analiz

ARTEX, isteğe bağlı ve kendi barındırdığınız bir `ghidra-headless-rest` sidecar'ı aracılığıyla yerel ikili dosyaları (ELF, PE, Mach-O, `.so`/`.dll`) analiz edebilir. Analiz tamamen statiktir — sidecar yüklenen ikili dosyayı asla çalıştırmaz. Onsuz ARTEX normal şekilde çalışır ve `ghidra_*` araçları `"Ghidra is not configured"` yanıtını döndürür.

### Ghidra sidecar'ını etkinleştirme

ARTEX'i paketlenmiş Ghidra katmanıyla başlatın:

```bash
docker compose -f docker-compose.yml -f docker-compose.ghidra.yml up -d
```

Sidecar yalnızca dahili `ghidra-internal` Docker ağında (`http://ghidra:9090`) dinler; **yayınlanmış ana makine portu yoktur** ve **giden internet çıkışı yoktur** (`internal: true`). `cap_drop: [ALL]`, `no-new-privileges:true`, `mem_limit: 4g`, `cpus: 2.0` ve `MAX_CONCURRENT_ANALYSES: 1` (en fazla 512 MiB yükleme) ile salt okunur çalışır.

Bunun yerine ARTEX'i kimlik doğrulamalı bir ters proxy arkasındaki harici bir sidecar'a yönlendirmek için `.env` içinde şu değişkenleri ayarlayın:

```bash
ARTEX_GHIDRA_URL=http://ghidra.internal:9090
ARTEX_GHIDRA_API_KEY=your-bearer-token
```

> [!WARNING]
> Paketlenmiş `biniamfd/ghidra-headless-rest` imajı yalnızca `linux/amd64` için yayınlanmıştır (arm64 üzerinde öykünme çalışır ancak çok daha yavaştır) ve yerleşik kimlik doğrulaması yoktur. Portunu asla doğrudan ana makineye yayınlamayın; uzak barındırma için kimlik doğrulamalı bir proxy ve `ARTEX_GHIDRA_API_KEY` kullanın. Bir angajman sona erdiğinde `ghidra-data` birimini silin.

### Yerleşik Ghidra araçları

Yedi aracın tümü çalışana yerleşiktir (MCP sunucusu gerekmez) ve okuma çıktılarını açık bir kırpma notuyla 96 KB'de keser:

| Araç | Amaç |
| --- | --- |
| `ghidra_status` | İlk kullanımdan önce sidecar sağlığını, sürümünü ve yeteneklerini kontrol eder |
| `ghidra_analyze` | Çalışanın kısıtlı çalıştırma dizininden bir ikili dosya yükler ve `analyzeHeadless` başlatır |
| `ghidra_job` | İş durumunu yoklar (`queued`, `running`, `done`, `failed`, `cancelled`, `interrupted`) |
| `ghidra_attack_surface` | İşlevleri deterministik risk puanına göre sıralar (`band`, `category`, `min_score`) |
| `ghidra_functions` | İşlevleri ada, görünen ada veya adrese göre listeler ve süzer |
| `ghidra_decompile` | Bir işlev giriş adresi için C benzeri sözde kod döndürür |
| `ghidra_strings` | Minimum uzunluğun üzerindeki yazdırılabilir dizeleri çıkarır |

Saldırı yüzeyi puanları kanıt değil, bir inceleme önceliğidir — bulguları her zaman `ghidra_decompile` içinde doğrulayın ve `job_id` ile işlev adresine atıfta bulunun. Araç çalıştırmalarını denetlemek için [Araç çalıştırma ve LLM kaydı](/help?topic=tool-execution-llm-records) sayfasına bakın.

## Çevrimdışı VEDAS imza kataloğu (CLI)

Gözden geçirilmiş yerel bir VEDAS imza deposu (Nuclei şablonları ve Suricata kuralları) tutuyorsanız ARTEX, sunucuyu başlatmadan veya kataloğu çalışanlara bağlamadan SHA-256 bildirimlerini doğrulamak ve üstverilere çevrimdışı göz atmak için tek seferlik bir operatör CLI'si içerir:

```bash
artex -vedas-catalog-root "$CATALOG_ROOT" -vedas-revision "$REVIEWED_SHA" \
  -vedas-query CVE-2026 -vedas-limit 20
```

Çalışanlar yalnızca kendi görev çalışma alanlarını aldıkları ve şablon başına onay kaydına sahip olmadıkları için katalog salt okunurdur ve içe aktarma ya da otomatik etkinleştirme eylemi yoktur. Anlık görüntü hazırlama ve bildirim doğrulama adımları için depodaki `docs/vedas-catalog.md` dosyasına bakın.

<!-- en-sha: f45ebbb2 -->
