# Yeniden yazma kuralları ve tamper hook'ları

> [!NOTE]
> Yeniden yazma kurallarının ve tamper hook'larının oluşturulması, düzenlenmesi, açılıp kapatılması ve silinmesi şu anda yalnızca yönetici HTTP API'si (`/api/traffic/rewrite-rules*` ve `/api/traffic/hooks*`) üzerinden yönetilmektedir. Tamper hook'ları ayrıca sunucu kesme anahtarı `ARTEX_TAMPER_HOOKS_ENABLED=1` gerektirir. [Trafik](/function/traffic) sayfası **Yeniden yazıldı** rozetini, yeniden yazma süzgecini (**Tümü** / **Yeniden yazıldı** / **Özgün**) ve **Yeniden oynat** içindeki **Yakalama yeniden yazma kurallarını uygula** anahtarını gösterir.

Her iki mekanizma da canlı HTTP trafiğini `request` ve `response` aşamalarında değiştirmek için yakalama proxy'si içinde çalışır, hata durumunda fail-open davranır ve SQLite `exchange_rewrites` tablosunda alan düzeyinde köken kaydeder. Hiçbiri ajan aracı olarak sunulmaz.

## Yürütme sırası ve köken kaydı

Yakalama proxy'sinden geçen her HTTP alışverişi için:

1. **Bildirimsel yeniden yazma kuralları** etkin aşamada önce çalışır (`priority ASC, id ASC`).
2. **Kısıtlı Go tamper hook'ları** (`ARTEX_TAMPER_HOOKS_ENABLED=1` olduğunda) kural sonrası iletiyi görerek ikinci sırada çalışır (`priority ASC, id ASC`).
3. Alışveriş tablosu (`exchanges`) her zaman istemcinin gönderdiği **özgün** isteği ve hedefin döndürdüğü **özgün** yanıtı korur; `traffic_search` yalnızca özgün değerlerde arama yapar ve en az bir kural veya hook uygulandığında `traffic_get` çıktısı `=== REWRITTEN ===` yazdırır.

> [!WARNING]
> Kurallar ve hook'lar güvenlik denetimleri değil, operatör kolaylıklarıdır. Herhangi bir hata, zaman aşımı veya yasaklı değişiklik ilgili kuralı veya hook'u atomik olarak geri alır ve önceki iletiyi değiştirmeden iletir (fail open).

## Bildirimsel yeniden yazma kuralları (`/api/traffic/rewrite-rules`)

### Yönetici uç noktaları

Tüm rotalar `Authorization: Bearer <admin-token>` gerektirir. Kurallar her zaman **devre dışı** (`enabled: false`) oluşturulur ve PostgreSQL'de (`traffic_rewrite_rules`) durgun hâlde şifreli olarak saklanır.

| Uç nokta | Amaç |
| --- | --- |
| `GET /api/traffic/rewrite-rules` | Kuralları yürütme sırasıyla listeler (`load_error` ve bellek içi `last_error` dâhil). |
| `POST /api/traffic/rewrite-rules` | Devre dışı bir kural oluşturur. |
| `PUT /api/traffic/rewrite-rules/{id}` | Bir kuralı atomik olarak değiştirir. |
| `DELETE /api/traffic/rewrite-rules/{id}` | Bir kuralı siler. |
| `POST /api/traffic/rewrite-rules/{id}/toggle` | `{"enabled": true\|false}` ile etkinleştirir veya devre dışı bırakır. |

### Eşleştiriciler ve eylemler

Bir kuraldaki tüm eşleştiriciler sağlanmalıdır (eksik eşleştirici = tümüyle eşleş); düzenli ifadeler RE2 (`≤ 1 KiB`) kullanır.

- **Eşleştiriciler**: `methods`, `host` (tam veya `*.example.com`), `url_regex`, `headers` (`{name, value_regex}`), `body_regex` ve (yalnızca yanıt aşaması) `status` (`404`, `4xx`), `resp_headers`, `resp_body_regex`.
- **Eylemler**: `set_method`, `set_path_query`, `replace_url` (istek); `delete_header`, `set_header`, `replace_header`, `set_body`, `replace_body` (her ikisi); `set_status` (`204`/`304` hariç `200..599`, yanıt).
- **Yasaklı değişiklikler**: Şema, ana bilgisayar, port, `CONNECT` yöntemi ve atlamadan atlamaya/çerçeveleme üstbilgileri (`Host`, `Content-Length`, `Transfer-Encoding`, `Connection`, `Keep-Alive`, `TE`, `Trailer`, `Expect`, `Upgrade`, `Proxy-*`) reddedilir.
- **Hassas eylemler**: API okumalarından `value` alanını gizlemek (`"value_set": true`) ve `exchange_rewrites` içinde yalnızca anahtarlı HMAC'ler saklamak için `"sensitive": true` olarak işaretleyin.
- **Sınırlar**: Toplam `100` kural (`50` etkin), en fazla `1 MiB` değer/gövde; gövdeye dokunan kurallar ikili, sıkıştırılmış, akışlı, WebSocket veya `≥ 5 MiB` (`StreamLargeBodies`) yanıtları atlar.

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  http://127.0.0.1:8787/api/traffic/rewrite-rules \
  -d '{
    "name": "staging auth header",
    "phase": "request",
    "priority": 10,
    "matchers": {"host": "*.staging.example.com", "methods": ["GET", "POST"]},
    "actions": [
      {"type": "set_header", "name": "Authorization", "value": "Bearer secret", "sensitive": true},
      {"type": "replace_url", "regex": "^/v1/", "value": "/v2/"}
    ]
  }'
```

## Kısıtlı Go tamper hook'ları (`/api/traffic/hooks`)

Tamper hook'ları, **Python veya harici çalışma zamanı olmadan** işlem içi bir VM içinde Go'nun deterministik bir alt kümesini (`package hook`) çalıştırır.

### Etkinleştirme ve yönetici uç noktaları

Sunucu ortamında `ARTEX_TAMPER_HOOKS_ENABLED=1` ayarlayın ve ARTEX'i yeniden başlatın. Ayarlanmadığında veya false olduğunda proxy'ye sıfır hook yüklenir.

| Uç nokta | Amaç |
| --- | --- |
| `GET /api/traffic/hooks` | Hook'ları yürütme sırasıyla listeler (`version`, `load_error`, `last_error`, `enabled_by_env`). |
| `POST /api/traffic/hooks` | AST + eşleştiricileri doğrular ve devre dışı bir hook oluşturur (`version: 1`). |
| `PUT /api/traffic/hooks/{id}` | Hook'u doğrular ve günceller (`version` değerini artırır, sürüm geçmişini kaydeder). |
| `DELETE /api/traffic/hooks/{id}` | Hook'u ve kayıtlı sürümlerini siler. |
| `POST /api/traffic/hooks/{id}/toggle` | `{"enabled": true\|false}` ile etkinleştirir veya devre dışı bırakır. |
| `GET /api/traffic/hooks/{id}/versions` | En fazla 20 kayıtlı sürümü listeler (en yeniden eskiye). |
| `POST /api/traffic/hooks/{id}/rollback` | `{"version": N}` ile önceki bir sürümü geri yükler. |
| `POST /api/traffic/hooks/dry-run` | Kayıtlı (`hook_id`) veya satır içi bir hook'u sentetik bir istek/yanıt üzerinde test eder. |

### Giriş noktaları ve kaynak sınırları

- **İstek hook'u**: `func OnRequest(req *Request) error` (`Method`, `Path`, `RawQuery`, `Headers`, `Body` yazılabilir; `Scheme`, `Host`, `Port` salt okunur).
- **Yanıt hook'u**: `func OnResponse(req *Request, resp *Response) error` (`req` salt okunur; `resp.Status`, `resp.Headers`, `resp.Body` yazılabilir).
- **İzin verilen sanal stdlib**: `strings`, `bytes`, `encoding/json`, `encoding/base64`, `encoding/hex`, `net/url`, `regexp`, `crypto/sha256`, `crypto/hmac`, `strconv`, `errors`. G/Ç, ağ, `os`, `time`, `unsafe`, goroutine'ler ve `defer` HTTP 400 ile reddedilir.
- **Sınırlar**: Hook başına `25 ms`, aşama başına toplam `100 ms`, `100.000` CPU adımı, `4 MiB` bellek, `64 KiB` kaynak kod, `1 MiB` gövde, toplam `50` hook (`20` etkin).

```go
package hook

import (
	"crypto/hmac"
	"encoding/json"
)

func OnRequest(req *Request) error {
	sig := hmac.SHA256Hex([]byte("staging-key"), req.Body)
	req.SetHeader("X-Signature", sig)
	return nil
}
```

Hook'u etkinleştirmeden önce güvenle test edin:

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  http://127.0.0.1:8787/api/traffic/hooks/dry-run \
  -d '{
    "hook_id": 1,
    "request": {"method": "POST", "url": "https://api.staging.example.com/v1/orders", "body": "{\"id\":42}"}
  }'
```

Yeniden yazılmış alışverişleri ve yeniden oynatma davranışını incelemek için [Trafik, HAR, kimlik farkı ve proxy'ler](/help?topic=traffic-proxy) kılavuzuna bakın.

<!-- en-sha: 7c410011 -->
