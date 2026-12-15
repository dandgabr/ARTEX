# Yakalama kuralları

Yakalama kuralları, yüksek etkili komutlarda otomatik olarak **izin vermek**, **engellemek** veya insan onayı **sormak** için araç çağrılarını yürütmeden önce değerlendirir. Yakalama kapsamı içindeki eşleşmeyen çağrılar isteğe bağlı olarak bir LLM yargıcına devredilebilir.

![Yakalama kuralları konsolu](/docs/images/{{locale}}/intercept.webp)

[Yakalama Kurallarını aç](/system/intercept "cta") [Onay Kayıtlarını aç](/system/intercept/approvals "cta")

## Yakalama kapsamını yapılandırın

Kurallar ve model yedeği **yalnızca** **Korumalar → Yakalama Kuralları** üst kısmındaki **Yakalama kapsamı** çubuğunda etkinleştirilen araçlara uygulanır. Bu listenin dışındaki her araç yakalanmadan çalışır.

1. Üst şeritte **Kapsamı ayarla**'ya tıklayın.
2. Dört grup genelinde denetlenecek araçları seçin:
   - **Yürütme**: `Bash`, `WebFetch`, `web_search`, `shell_open`, `shell_send`, `shell_read`, `shell_close`, `shell_list`
   - **Yazma/Düzenleme**: `Write`, `Edit`, `MultiEdit`
   - ARTEX'te kayıtlı **Sistem araçları** ve **Özel araçlar**
3. Kapsamı kaydedin. Değişiklikler hemen geçerli olur.

> [!WARNING]
> **Yakalama kapsamı** içinde hiçbir araç etkin değilse ne yakalama kuralları ne de model yedeği çalışır. Kabuk komutu yönetişimi için en azından `Bash` aracını etkinleştirin.

## Yakalama kuralı oluşturun

Kurallar **en yüksek öncelik numarasından en düşüğüne** doğru değerlendirilir; eşleşen ilk kural kazanır ve kalan kurallar atlanır.

1. **Yakalama kuralları** sekmesini açın ve **Kural oluştur**'a tıklayın.
2. Açıklayıcı bir **Ad** ve sayısal **Öncelik** girin (örneğin kesin engellemeler için `100`, onay kapıları için `50`, açık izinler için `10`).
3. **Eşleşme hedefi**'ni seçin:
   - **Araç adı (`tool_name`)** — Araç tanımlayıcısını (`Bash` veya `Write` gibi) eşleştirir.
   - **Giriş içeriği (`tool_input` JSON)** — Serileştirilmiş araç argümanlarını eşleştirir.
4. **Eşleşme türü**'nü seçin ve **Desen**'i girin:
   - **Dize içerir** — Büyük/küçük harfe duyarlı alt dize eşleşmesi (örneğin `rm -rf`).
   - **Düzenli ifade** — Go RE2 düzenli ifade sözdizimi (`(?i)` gibi satır içi bayraklar sunucu tarafından doğrulanır).
   - **Argv ön eki (yalnızca Bash)** — Bayrakları kısıtlamadan programı ve alt komutları eşleştiren 1 ila 8 komut belirtecinden oluşan JSON dizisi.
5. **Yakalama politikası**'nı ayarlayın:
   - **İzin ver** — Hemen yürütür ve daha düşük öncelikli kuralları atlar.
   - **Engelle** — Yürütmeyi durdurur ve **Ret mesajı** metninizi ajana döndürür.
   - **Sor** — Yürütmeyi duraklatır ve [Onay Kayıtları](/help?topic=approval-records) içinde bekleyen bir kayıt oluşturur.
6. **Sor** kuralları için isteğe bağlı olarak **Onay zaman aşımını etkinleştir** seçeneğini açın, **Zaman aşımı (saniye)** değerini belirleyin ve **Otomatik reddet** (önerilen) veya **Otomatik izin ver** seçimini yapın.
7. **Bu kuralı etkinleştir** seçeneğini açık bırakın ve kaydedin.

### Örnek desenler

Yıkıcı veritabanı komutlarını bir Go RE2 düzenli ifadesiyle engelleyin (`Eşleşme hedefi: Giriş içeriği`, `Eşleşme türü: Düzenli ifade`, `Politika: Engelle`):

```regex
(?i)\b(drop\s+table|truncate\s+table|mysqldump)\b
```

Git'e gönderme (push) veya sistem paketlerini değiştirme öncesinde insan onayı isteyin (`Eşleşme türü: Argv ön eki (yalnızca Bash)`, `Politika: Sor`):

```json
["git", "push"]
```

> [!TIP]
> `["git", "push"]` gibi bir argv ön ek kuralı; bayraklar ve sondaki argümanlar kısıtlanmadığı için `git push`, `git push --force` ve `git push origin main` komutlarının tümüyle eşleşir.

## Model yedek onayını yapılandırın

Bir araç çağrısı yakalama kapsamı içindeyse ve hiçbir statik kuralla eşleşmiyorsa, **Model yapılandırması** sekmesi bir yargıç modelin izin verip vermeyeceğine, insan onayına yükseltip yükseltmeyeceğine veya engelleyip engellemeyeceğine karar vermesini sağlar.

1. **Model yapılandırması** sekmesine geçin ve **Model yedek onayı**'nı açın.
2. Özel bir LLM profili seçin (veya etkin varsayılan profili izleyin) ve **Yargıç modu**'nu seçin:
   - **Kapalı sorular** — Nihai kararı sunucu kodunun verdiği ve hataların insana yükseltildiği yapılandırılmış politika değerlendirmesi.
   - **Serbest biçimli istem** — Yargıç model doğrudan özel politika isteminizden karar verir.
3. **Model yargıç zaman aşımı (saniye)** ve **Model başarısız olduğunda** ayarlarını yapın (önerilen: **İnsan onayına yükselt** veya **Engelle**).
4. Yükseltilen kararlar için **Onay bekleme zaman aşımı (saniye)** ve **Zaman aşımı sonrası varsayılan eylem** ayarlarını yapılandırın, ardından **Yapılandırmayı kaydet**'e tıklayın.

## Sonraki adımlar

- Hassas alan adlarını ve ağları genel olarak [Varlık Yakalama](/help?topic=asset-interception) ile koruyun.
- Yükseltilen çağrıları ve model kararlarını [Onay Kayıtları](/help?topic=approval-records) içinde inceleyin.
- Yakalamanın konteyner yalıtımıyla nasıl katmanlandığını [Sandbox ve çıkış kontrolü](/help?topic=sandbox-egress) kılavuzunda anlayın.

<!-- en-sha: 497f5434 -->
