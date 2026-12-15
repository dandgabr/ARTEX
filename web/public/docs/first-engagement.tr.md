# İlk görevinizi çalıştırın

Sağlıklı bir LLM profili etkinken; yetkili bir angajman başlatmaya, planlayıcı ile çalışanların işleyişini izlemeye, denetime tabi eylemleri onaylamaya ve rapor dışa aktarmaya hazırsınız.

![Görevler listesi ve yaşam döngüsü görünümü](/docs/images/{{locale}}/tasks.webp)

## 1. Kapsamlı bir görev oluşturun

1. **Angajmanlar → Görevler** ([Görevleri aç](/function/tasks "cta")) sayfasını açın.
2. **Yeni görev**'e tıklayın ve angajmana net bir ad verin.
3. **Test kapsamı** alanını yalnızca kesin olarak yetkilendirilmiş hedeflerle (alan adları, ana bilgisayarlar veya CIDR'ler) tanımlayın; örneğin:

```text
app.staging.example.test
api.staging.example.test
10.20.30.0/24
```

4. Özlü **nihai doğrulanabilir hedefler** ekleyin (örneğin, "`/api/v1` üzerindeki kimlik doğrulama sınırlarını doğrula ve açıkta kalan yönetici rotalarını kontrol et").
5. Görevi oluşturun ve başlatın.

> [!TIP]
> Dar bir kapsamla başlayın. Sıkı kapsamlar çalışanları odakta tutar, token kullanımını azaltır ve engellenen çıkış (egress) isteklerini en aza indirir.

## 2. Yürütmeyi takip edin ve onayları yönetin

İlerlemeyi gerçek zamanlı izlemek için görev ayrıntı sayfasını açın:

1. **Planlayıcı**'nın hedeflerinizi niyetlere bölüşünü ve yalıtılmış **Çalışanlar**'ı sevk edişini izleyin.
2. Taramalar çalışırken canlı oturumları, keşfedilen varlıkları ve yakalanan HTTP trafiğini inceleyin.
3. Bir eylem bir korumayı tetiklerse veya kapsam dışı bir ana bilgisayar isterse, görev görünümünde veya **Korumalar → Onay Kayıtları** ([Onay Kayıtlarını aç](/system/intercept/approvals "cta")) altında bunu inceleyip **Onayla** veya reddet işlemini yapın.

> [!NOTE]
> Bekleyen bir onay yalnızca etkilenen niyeti duraklatır. Diğer bağımsız niyetler çalışmaya devam eder.

## 3. Bulguları inceleyin ve raporu dışa aktarın

1. Doğrulanmış sorunları ve bunlara bağlı HTTP kanıtlarını incelemek için **Angajmanlar → Bulgular** ([Bulguları aç](/function/findings "cta")) sayfasını veya görevin **Bulgular** sekmesini açın.
2. Önem derecesini ayarlayın veya teslimatta yer almasını istemediğiniz bulguları reddedin.
3. Nihai raporu oluşturmak ve dışa aktarmak için **Angajmanlar → Çalışma Alanı** ([Çalışma Alanını aç](/function/workspace "cta")) sayfasını veya görevin **Rapor** sekmesini açın.

## Sonraki adımlar

- Görev durumlarını, `network_access` isteklerini ve tarayıcı User-Agent'larını [Görevler](/help?topic=tasks) kılavuzunda öğrenin.
- Kanıt bağlama, yeniden testler ve CVE/GHSA önceliklendirmesini [Bulgular](/help?topic=findings) kılavuzunda anlayın.
- Teslimatları [Çalışma alanı ve raporlar](/help?topic=workspace-reports) kılavuzunda özelleştirin ve dışa aktarın.

<!-- en-sha: 3fb4eeab -->
