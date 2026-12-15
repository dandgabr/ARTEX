# MCP sunucuları ve entegrasyonlar

ARTEX, Model Context Protocol (MCP) protokolüne iki yönde katılır: **Yapay zekâ ve araçlar → MCP** üzerinden ARTEX ajanları içinde **harici MCP sunucularını tüketmek** ve `artex-mcp-server` üzerinden **ARTEX'in kendisini harici IDE'lere ve MCP istemcilerine açmak**.

![MCP sunucu yapılandırması](/docs/images/{{locale}}/mcp.webp)

[MCP'yi aç](/system/mcp "cta")

## 1. ARTEX ajanlarında MCP sunucularını tüketme (`/system/mcp`)

Harici araç sunucularını kaydetmek ve ajan başına görünürlük vermek için **Yapay zekâ ve araçlar → MCP**'yi kullanın.

### Uzak HTTP / SSE sunucuları

1. **Yapay zekâ ve araçlar → MCP**'yi açın ve **MCP sunucusu ekle**'ye tıklayın.
2. HTTP/SSE aktarımını seçin, sunucunun özel Streamable HTTP uç noktasını girin ve varsa Bearer belirtecini ARTEX'in gizli alanları üzerinden yapılandırın.
3. Araçları keşfetmek için **Yenile**'ye tıklayın, ardından sunucuyu hedef ajanlara bağlayın (veya araçlarının yalnızca ilgili beceri yüklendiğinde açılması için bir [Beceri](/help?topic=skills) ile ilişkilendirin).

> [!WARNING]
> Loopback MCP hedefleri varsayılan olarak engellenir. `ARTEX_MCP_ALLOW_LOCAL=1` ayarlamak **tüm** panel MCP bağlantıları için loopback erişimini etkinleştirir — yalnızca bilinçli olarak etkinleştirin.

### Görev kapsamlı stdio MCP konteynerleri (`ARTEX_SANDBOX=required`)

`ARTEX_SANDBOX=required` etkinken ARTEX panel üzerinde yerel stdio MCP sunucuları çalıştırmaz. Bunun yerine her stdio MCP sunucusu, `artex-runner` içine salt okunur bağlanan yöneticiye ait `mcp-profiles.json` tarafından yönetilen **görev ve MCP adı başına ayrılmış bir Docker konteyneri** içinde çalışır.

1. MCP imajını çalıştırıcının Docker motorunda derleyin veya çekin (çalıştırıcı isteğe bağlı olarak rastgele imaj çekmez).
2. Tüm görev çalışma alanlarının dışında yöneticiye ait bir profil dosyası oluşturun; örneğin `/srv/artex/mcp-profiles.json`:

```json
{
  "rea": {
    "image": "artex-mcp-rea:local",
    "command": "/usr/local/bin/rea-task",
    "args": ["mcp"],
    "env": {
      "REA_JADX_HEAP_MIB": "2048"
    },
    "memory_mib": 4096
  }
}
```

3. Dosyayı `artex-runner` üzerine salt okunur bağlayın ve `ARTEX_MCP_PROFILES_FILE=/etc/artex/mcp-profiles.json` ayarlayın, ardından çalıştırıcıyı yeniden oluşturun.
4. **Yapay zekâ ve araçlar → MCP** altında **aynı adla** (`rea`) bir stdio sunucusu kaydedin ve istenen ajanlara bağlayın.

stdio MCP konteynerleri için temel çalışma zamanı kuralları:

- **Yetkili çalıştırıcı profili** — Sandbox modunda çalıştırıcı profilinin `image`, `command`, `args`, `env` ve `memory_mib` değerleri arayüz formunda saklanan değerleri geçersiz kılar; görevler ve LLM'ler Docker seçenekleri veya imajları enjekte edemez.
- **Paylaşılan görev çalışma alanı, yalıtılmış ağ** — Hem Bash hem de MCP konteynerleri görev dizinini `/workspace` konumunda görür (salt okunur rootfs, uid/gid `10001`, 2 CPU / 256 PID sınırı) ve yalnızca kapsamlı çıkış proxy'sinin arkasındaki görevin dahili ağına katılır.
- **Gizli ortam değişkeni yok** — Profil `env` alanı kimlik bilgisi biçimindeki adları (`*_KEY`, `*_TOKEN`, `*_PASSWORD`, `*_SECRET`) reddeder.
- **Göreve bağlı keşif** — Genel **Yenile** bir görev olmadan araçları keşfedemez; araçlar ilk görev çalıştırmasında keşfedilir. Bir görevi duraklatmak veya silmek tüm MCP konteynerlerini kaldırır.

## 2. ARTEX'i IDE'lere açma (`artex-mcp-server`)

`artex-mcp-server` ikili dosyası, çalışan bir ARTEX örneğini MCP JSON-RPC 2.0 `stdio` üzerinden sunar; böylece harici IDE'ler ve MCP istemcileri ARTEX'in kimliği doğrulanmış HTTP API'si aracılığıyla görevleri, kapsamayı, bulguları, çıkış durumunu ve raporları inceleyebilir veya görevler ve bulgu yeniden testleri başlatabilir.

### Derleme ve yapılandırma

```bash
go build -trimpath -o artex-mcp-server ./cmd/artex-mcp-server
```

MCP istemcinizi iki ortam değişkeniyle yapılandırın:

| Değişken | Zorunlu | Açıklama |
| --- | --- | --- |
| `ARTEX_URL` | Evet | ARTEX'in temel `http://` veya `https://` URL'si (ör. `http://127.0.0.1:8787`). Gömülü URL kimlik bilgileri reddedilir. |
| `ARTEX_TOKEN` | Önerilen | `Authorization: Bearer <token>` içinde gönderilen operatör Bearer JWT'si. Asla günlüğe yazılmaz veya hatalarda yankılanmaz. |

Örnek MCP istemci yapılandırması:

```json
{
  "mcpServers": {
    "artex": {
      "command": "/usr/local/bin/artex-mcp-server",
      "env": {
        "ARTEX_URL": "http://127.0.0.1:8787",
        "ARTEX_TOKEN": "<operator-jwt>"
      }
    }
  }
}
```

### Sunulan araçlar ve güvenlik sınırları

- **Salt okunur araçlar** — `artex_health`, `artex_list_tasks`, `artex_get_task`, `artex_list_findings`, `artex_get_task_coverage`, `artex_get_task_frontier`, `artex_get_task_egress`, `artex_get_task_report`.
- **Operatör eylemleri** — `artex_create_task`, `artex_start_finding_retest`.
- **Kesin korumalar** — Hedef kapısı ve komut yakalama onayları **asla** MCP üzerinden sunulmaz (Web arayüzünde yalnızca insan onayına tabi kalır). Bearer belirteçlerinin sızmaması için HTTP yönlendirmeleri reddedilir, `task_id`/`finding_id` pozitif tamsayı olmalıdır ve yükler sınırlıdır (1 MiB JSON-RPC girişi, 512 KiB HTTP yanıtı).

MCP konteynerlerinin görev çıkış politikalarını nasıl devraldığını görmek için [Sandbox ve çıkış kontrolü](/help?topic=sandbox-egress) kılavuzuna bakın.

<!-- en-sha: e48cef8f -->
