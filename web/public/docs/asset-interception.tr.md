# Varlık yakalama

Varlık yakalama, herhangi bir görevin kapsam yapılandırmasından bağımsız olarak ARTEX'in asla dokunmaması gereken alan adları, IP adresleri, URL'ler ve CIDR ağlarından oluşan **genel bir engelleme listesi** tutar.

![Varlık yakalama konsolu](/docs/images/{{locale}}/intercept-assets.webp)

[Varlık Yakalamayı aç](/system/intercept/assets "cta") [Yakalama Kurallarını aç](/system/intercept "cta")

## Varlık yakalama görev kapsamından nasıl ayrılır?

- **Görev kapsamı**, tek bir görev için angajmanın neyi test etmeye yetkili olduğunu tanımlar.
- **Varlık yakalama**, **tüm görevler** genelinde zorunlu tutulan ve bir ajan veya geniş izinli bir görev kapsamı tarafından atlatılamayan genel bir ret katmanıdır.
- **Yakalama kuralları** araçların ve komutların *nasıl* yürütüleceğini (izin ver, engelle veya sor) yönetirken, varlık yakalama işlemlerin *nerede* yasaklandığını yönetir.

> [!IMPORTANT]
> ARTEX, devlet (`.gov`, `.gov.cn`) ve eğitim (`.edu`, `.edu.cn`) alan adlarını engelleyen **Yerleşik** bulanık kurallarla birlikte gelir. Bu ortamlar için açık yazılı yetkiniz yoksa bunları etkin bırakın.

## Desteklenen eşleşme türleri

| Grup | Eşleşme türü | Örnek desen | Davranış |
| --- | --- | --- | --- |
| Tam eşleşme | **Alan adı (tam)** | `prod.example.com` | Yalnızca tam ana bilgisayar adını engeller. |
| Tam eşleşme | **IP (tam)** | `203.0.113.10` | Tek bir IPv4 veya IPv6 adresini engeller. |
| Tam eşleşme | **URL (tam)** | `https://example.com/billing` | Yalnızca o tam URL'yi engeller. |
| Tam eşleşme | **Alan adı (son ek)** | `payments.example.com` | Alan adını ve tüm alt alan adlarını engeller. |
| Bulanık eşleşme | **Alan adı (bulanık)** | `.gov.cn` | Alt dizeyi içeren tüm alan adlarını engeller. |
| Bulanık eşleşme | **IP (bulanık)** | `203.0.113.` | Alt dizeyle eşleşen tüm IP'leri engeller. |
| Bulanık eşleşme | **URL (bulanık)** | `/admin` | Yolu veya alt dizeyi içeren tüm URL'leri engeller. |
| CIDR | **CIDR ağı** | `10.0.0.0/8` | CIDR aralığındaki her IP'yi engeller. |

## Varlık yakalama kuralı oluşturun

1. **Korumalar → Varlık Yakalama**'yı açın ve **Kural oluştur**'a tıklayın.
2. **Eşleşme türü**'nü seçin (tam, son ek, bulanık veya CIDR).
3. **Eşleşme içeriği**'ni girin (CIDR kuralları için `192.168.0.0/16` gibi standart ön ek gösterimini kullanın).
4. Varlığın neden korunduğunu açıklayan bir **Not** ekleyin (örneğin `Üretim ödeme ağ geçidi — kapsam dışı`).
5. Kuralın **Etkin** olduğundan emin olun ve kaydedin.

Dahili yönetim aralıklarını ve üretim uç noktalarını korumak için örnek girdiler:

```text
CIDR network:    10.20.0.0/16
Domain (suffix): prod.corp.example
URL (fuzzy):     /internal/billing
```

## Mevcut kuralları yönetin

- **Aç/Kapat**: Bir kuralı silmeden geçici olarak devre dışı bırakmak veya yeniden etkinleştirmek için satır anahtarını kullanın.
- **Düzenle**: Deseni, eşleşme türünü veya notu değiştirmek için kalem simgesine tıklayın.
- **Sil**: Bir kuralı kalıcı olarak kaldırmak için çöp kutusu simgesine tıklayın.

> [!TIP]
> Üretim ortamlarını korurken ilgisiz hazırlık (staging) hedeflerini yanlışlıkla engellememek için geniş bulanık kurallar yerine **Alan adı (son ek)** ve **CIDR ağı** tercih edin.

## Sonraki adımlar

- Varlık engellemelerini [Yakalama Kuralları](/help?topic=interception-rules) içindeki komut politikalarıyla birleştirin.
- Keşfedilen ana bilgisayarları ve envanteri [Varlıklar ve eşitleme](/help?topic=assets) altında inceleyin.
- Angajman başına sınırları [Görevler](/help?topic=tasks) içinde yapılandırın.

<!-- en-sha: d649739a -->
