# Trafik, HAR, kimlik farkı ve proxy'ler

Yakalanan HTTP alışverişlerini incelemek, istekleri yeniden oynatmak, **HAR 1.2** dosyalarını içe/dışa aktarmak, `diff_identity` ile yetkilendirme oturumlarını karşılaştırmak ve isteğe bağlı olarak HTTP dışı yakalama dinleyicilerini etkinleştirmek için **Kanıt → Trafik**'i kullanın.

![Süzgeçler, zaman sınırları ve alışveriş inceleyicisi ile Trafik yakalama listesi](/docs/images/{{locale}}/traffic.webp)

## HTTP trafiğini inceleyin, süzün ve yeniden oynatın

MITM yakalama proxy'si tarafından kaydedilen her HTTP/HTTPS alışverişini incelemek için [Trafiği aç](/function/traffic "cta") sayfasına gidin.

- `host`, `method`, `path`, `status`, serbest metin sorgusu (`q`), gövde araması, yanıt boyutu (`resp_min` / `resp_max`), yeniden yazma durumu (**Tümü**, **Yeniden yazıldı**, **Özgün**) ve yerel saat yakalama sınırlarına (**Yakalanma başlangıcı** / **Yakalanma bitişi**) göre süzün.
- Zaman sınırları dâhil tüm koşulları sıfırlamak için **Süzgeçleri temizle**'ye tıklayın.
- Ham istek/yanıt üstbilgilerini ve gövdelerini görüntülemek, alışverişleri [Bulgular](/help?topic=findings) üzerinde kanıt olarak bağlamak veya isteği düzenleyip proxy üzerinden yeniden göndermek için **Yeniden oynat**'a tıklamak üzere herhangi bir satırı seçin (`?exchange=` inceleyiciyi tarayıcı geçmişinde izler).

> [!NOTE]
> **Yeniden oynat**, varsayılan olarak yakalama yeniden yazma kurallarını atlar (`apply_rules: false`). [Yeniden yazma kuralları ve tamper hook'ları](/help?topic=traffic-rewrite-tamper) içindeki etkin kuralların yeniden oynatılan istek üzerinde çalışmasını istiyorsanız **Yeniden oynat** panelinde **Yakalama yeniden yazma kurallarını uygula** seçeneğini işaretleyin.

## HAR 1.2 içe ve dışa aktarma

ARTEX, hem Trafik sayfasında (**HAR içe aktar** / **HAR dışa aktar**) hem de yönetici API'sinde **HAR 1.2** biçimini destekler.

### HAR içe aktar (`POST /api/traffic/import/har`)

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @capture.har \
  http://127.0.0.1:8787/api/traffic/import/har
```

- Sınırlar: **32 MiB** ham HTTP gövdesi (aşılırsa `413`), HAR başına **2.000** girdi (aşılırsa `400`) ve toplam **32 MiB** kodu çözülmüş istek + yanıt gövdesi baytı (`"truncated": true` ile temiz biçimde durur).
- Bir ARTEX dışa aktarımını yeniden içe aktarmak `_artexExchangeId` değerini korur ve yinelemeleri atlar; harici HAR dosyaları içeriğe dayalı deterministik `har-<sha256>` kimlikleri alır.
- HAR içe aktarımı doğrudan depoya yazar: yakalama yeniden yazma kuralları içe aktarılan alışverişlere **asla** uygulanmaz (`rewritten: false`).

### HAR dışa aktar (`GET /api/traffic/export/har`)

```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://127.0.0.1:8787/api/traffic/export/har?host=api.example.com&since=2026-06-01T08:00:00Z" \
  -o artex-traffic.har
```

- Trafik listesiyle aynı süzgeçleri yeniden kullanır (`host`, `method`, `path`, `status`, `q`, `body`, `rewritten`, `resp_min`, `resp_max`, RFC 3339 UTC biçiminde `since`, `until`).
- Sınırlar: **1.000** girdi, **20 MiB** ham üstbilgi + gövde ve her dışa aktarımın 32 MiB sınırı içinde her zaman yeniden içe aktarılabilmesi için **31 MiB** JSON üst sınırı.
- Kırpma asla sessiz değildir: `X-ARTEX-HAR-Truncated`, `X-ARTEX-HAR-Truncated-Reason`, `X-ARTEX-HAR-Exported` ve `X-ARTEX-HAR-Matched` üstbilgilerini (ayrıca JSON `log` nesnesindeki `_truncated` alanlarını) kontrol edin.

## Yetkilendirme oturumlarını karşılaştırın (`diff_identity`)

`diff_identity`, hedefi yeniden getirmeden IDOR/BOLA ve işlev düzeyinde yetkilendirme kusurlarını araştırmak amacıyla farklı oturumlarla yakalanmış iki kayıtlı alışverişi karşılaştıran bir ajan trafik aracıdır (varsayılan olarak çalışanlara bağlıdır; [Araçlar](/system/tools) içinde yapılandırılabilir).

1. Kaynağa sahip bir hesapla bir temel (baseline) alışveriş ve aynı yöntem, URL ve gövdeyi kullanarak başka bir hesapla (veya kimlik doğrulamasız) bir karşılaştırma alışverişi yakalayın.
2. Her iki alışveriş kimliğini `traffic_search` veya Trafik arayüzü üzerinden bulun, ardından `diff_identity` aracını çağırın:

```json
{"baseline_id": "1700000000-0001", "comparison_id": "1700000000-0002"}
```

3. Yapılandırılmış sonucu inceleyin: `request_matches`, `credentials` (`same` | `different` | `not_observed` — üstbilgi değerleri asla döndürülmez), `body_equal` (gzip/deflate/Brotli kod çözme ile 1 MiB'ye kadar JSON için boşluk/anahtar sırasından bağımsız), en fazla 20 `changed_json_fields` adı ve `limitations`.

> [!IMPORTANT]
> `diff_identity` asla zafiyet hükmü vermez. Farklı kimlik bilgileri veya eşleşen `200 OK` yanıtları tek başına yetkisiz erişimi kanıtlamaz — tam alışverişi `traffic_get` / Trafik arayüzü ile inceleyin ve kanıtı [Bulgular](/help?topic=findings) üzerinden bağlayın.

## Arayüzle yönetilen HTTP MITM ve isteğe bağlı HTTP dışı proxy'ler

Tüm HTTP dışı dinleyiciler **varsayılan olarak kapalıdır**, trafik kaydedicinin etkin olmasını gerektirir, bağlantı kurmadan önce aynı hedef kapısını ve çıkış düzenleyicisini uygular ve HTTP `exchanges` satırları oluşturmadan kayıtları SQLite'ta ayrı olarak saklar (`raw_tcp_streams` / `raw_udp_datagrams`).

| Proxy / Dinleyici | Nerede yapılandırılır | Varsayılan | Protokol ve depolama | Temel kısıtlamalar |
| --- | --- | --- | --- | --- |
| **HTTP/HTTPS MITM** | Web arayüzü (**Trafik** / **Sistem Ayarları**) | Trafik kaydı açıkken etkin | HTTP/HTTPS → SQLite `exchanges` | Ajanlar için varsayılan proxy (`HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY`). |
| **SOCKS5 TCP (`CONNECT`)** | Ortam değişkenleri: `ARTEX_SOCKS5_ENABLED=1`, `ARTEX_SOCKS5_ADDR` | Kapalı (`127.0.0.1:1080`) | Ham TCP → SQLite `raw_tcp_streams` | Yalnızca loopback istemcileri; IPv4/alan adı/IPv6; ajanlar otomatik olarak SOCKS5'e geçirilmez. |
| **SOCKS5 UDP (`UDP ASSOCIATE`)** | Ortam değişkenleri: `ARTEX_SOCKS5_UDP_ENABLED=1` (+ `ARTEX_SOCKS5_ADDR`) | Kapalı (SOCKS5 etkin olmalıdır) | Ham IPv4 UDP → SQLite `raw_udp_datagrams` | Loopback denetim bağlantısı; yalnızca IPv4; `FRAG != 0` düşürülür; datagram başına hedef kapısı ve fail-closed düşürme. |
| **Şeffaf TCP (Linux)** | Ortam değişkenleri: `ARTEX_TRANSPARENT_TCP_ENABLED=1`, `ARTEX_TRANSPARENT_TCP_ADDR` | Kapalı (`127.0.0.1:1081`) | Ham IPv4 TCP (`SO_ORIGINAL_DST`) → SQLite `raw_tcp_streams` | Yalnızca Linux IPv4; operatör `iptables`/`nftables` `REDIRECT` kurallarını yönetir ve `artex` UID'sini hariç tutar; IP/CIDR kuralları uygulanır (DNS ana bilgisayar adı yok). |

### Linux şeffaf TCP yönlendirme örneği (`nftables`)

ARTEX hiçbir zaman ana bilgisayar güvenlik duvarı kuralları kurmaz veya değiştirmez. Yönlendirme döngülerini önlemek için `artex` UID'sini hariç tutun ve işiniz bittiğinde tabloyu temizleyin:

```bash
# Install redirect rule for lab subnet 198.51.100.0/24 (requires root or CAP_NET_ADMIN)
sudo nft -f - <<'NFT'
table ip artex_transparent {
  chain output {
    type nat hook output priority -100; policy accept;
    meta skuid "artex" return
    ip daddr 127.0.0.0/8 return
    ip daddr 198.51.100.0/24 tcp redirect to :1081
  }
}
NFT

# Clean up completely after testing
sudo nft delete table ip artex_transparent
```

<!-- en-sha: 904b9458 -->
