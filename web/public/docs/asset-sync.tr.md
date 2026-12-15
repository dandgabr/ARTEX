# Varlık senkronizasyonu

Ajanların bilinen şeylerden başlaması için varlıkları MCP üzerinden harici bir envanterden engajmana aktarın.

## Veri kaynağı

- **MCP URL** — ARTEX'in veri çektiği harici envanter uç noktası.
- **API anahtarı** — `X-API-Key` olarak gönderilir. Alan yalnızca yazilirdir: saklanan değeri korumak için boş bırakın.

Bağlantıyı yenile düğmesiyle test edin; durum kartı kaynağın erişilebilir olup olmadığını gösterir.

## Neyi senkronize etme

Senkronizasyonun hangi varlık türlerini ve alanları içe aktardığını seçin (kök alan adları, alt alan adları, IP'ler, servisler, uç noktalar). Yalnızca seçilen boyutlar içe aktarılır; geri kalanına dokunulmaz.

## Senkronizasyonu çalıştırma

1. İçe aktarılacak veriyi seçin.
2. **Sync selected** düğmesine tıklayın.
3. İçe aktarılan sayısını kontrol edin — senkronize edilen varlıklar engajman envanterine katılır ve sonrasında keşfedilmiş gibi işlenir: yeniden test edilebilir, bulgulara bağlanabilir ve kapsama dahil edilebilir.

Senkronizasyon kasıtlı olarak manuel ve açıktır: harici envanter gerçekten değiştiğinde çalıştırın, böylece keşif grafiği eski harici durumu canlı keşifle asla karıştırmaz.

> **Kapsam önemlidir.** Senkronize edilen varlıklar engajmanın kapsam kurallarını devralır: onaylanan kapsam içindeki ajanlar için erişilebilirdir, keşfedilenlerle aynı şekilde.

<!-- en-sha: 56c6cb94 -->
