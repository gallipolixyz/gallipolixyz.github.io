# Google Dorking: Googlebot'tan İndekslemeye, Arama Operatörlerinden OSINT'e

Bir arama motorunda `site:owasp.org filetype:pdf "access control"` yazdığımızda tam olarak ne olur? Google, OWASP sitesini o anda baştan sona mı tarar, yoksa önceden topladığı ve işlediği kayıtlar arasında mı arama yapar? Bir dokümanın arama sonuçlarında görünmesi, o dokümanın istemeden açığa çıktığı anlamına gelir mi?

**Google Dorking**, arama operatörleriyle sonuçları belirli alan adları, ifadeler, sayfa başlıkları, URL parçaları ve dosya türleri açısından daraltmaya dayanan bir araştırma tekniğidir. Fakat bir sorgunun teknik olarak çalışması, çıkan sonucun doğru veya bir güvenlik açığı olduğu anlamına gelmez. Arama sonuçlarının nasıl oluştuğunu ve hangi sınırlara sahip olduğunu da bilmek gerekir.

Bu yazıda önce arama motorlarının çalışma mantığını, Googlebot'un HTTP üzerinden nasıl içerik keşfettiğini ve crawling–indexing ayrımını ele alacağız. Ardından `robots.txt`, sitemap, arama operatörleri, Google Hacking Database (GHDB), bilgi ifşası ve savunma uygulamaları üzerinden **bir arama sonucunu güvenilir teknik bulguya dönüştürmenin sınırlarını** inceleyeceğiz.

![Google Dorking: Google logosu üzerinde gözlük görseli](/blogs/img/google-dorking-arama-motorlariyla-osint/00-kapak.png)

> **Kapsam ve etik sınır:** Buradaki sorgular kamuya açık teknik kaynakları veya örnek alan adlarını temel alır. Arama motorunda bir URL'nin görünmesi; özel dosyaları indirme, yetkisiz erişim denemesi ya da zafiyet testi yapma izni vermez. Doğrudan hedef sisteme gönderilen istekler ve güvenlik testleri yalnızca sahip olunan veya açıkça yetki verilmiş sistemlerde yapılmalıdır.

## İçindekiler

- **[I. Arama motorlarının temelleri ve Googlebot](#i-arama-motorlarının-temelleri-ve-googlebot)**
  - [1. Web Tarayıcısı, Arama Motoru ve Crawler Farkı](#1-web-tarayıcısı-arama-motoru-ve-crawler-farkı)
  - [2. Googlebot Nedir?](#2-googlebot-nedir)
  - [3. Crawling, Indexing ve Serving Nedir?](#3-crawling-indexing-ve-serving-nedir)
  - [4. Bir URL'nin durumu nasıl değerlendirilir?](#4-bir-urlnin-durumu-nasıl-değerlendirilir)
- **[II. SEO, PageSpeed Insights ve keşfedilebilirlik](#ii-seo-pagespeed-insights-ve-keşfedilebilirlik)**
  - [5. SEO ve Google Dorking arasındaki fark](#5-seo-ve-google-dorking-arasındaki-fark)
  - [6. PageSpeed Insights neden bir güvenlik veya OSINT aracı değildir?](#6-pagespeed-insights-neden-bir-güvenlik-veya-osint-aracı-değildir)
- **[III. `robots.txt`: Tarama kurallarının teknik anatomisi](#iii-robotstxt-tarama-kurallarının-teknik-anatomisi)**
  - [7. `robots.txt` Nedir?](#7-robotstxt-nedir)
  - [8. `Disallow` ve Alt Yol Mantığı](#8-disallow-ve-alt-yol-mantığı)
  - [9. `robots.txt` Bir Güvenlik Duvarı Değildir](#9-robotstxt-bir-güvenlik-duvarı-değildir)
- **[IV. `sitemap.xml`: URL keşfi ve XML yapısı](#iv-sitemapxml-url-keşfi-ve-xml-yapısı)**
  - [10. Sitemap Nedir?](#10-sitemap-nedir)
  - [11. XML Yapısı ve Etiketler](#11-xml-yapısı-ve-etiketler)
  - [12. `robots.txt` ve Sitemap'in Birlikte Kullanımı](#12-robotstxt-ve-sitemapin-birlikte-kullanımı)
- **[V. Google Dorking ile hedefli OSINT](#v-google-dorking-ile-hedefli-osint)**
  - [13. Google Dorking Nedir ve OSINT'te Neden Kullanılır?](#13-google-dorking-nedir-ve-osintte-neden-kullanılır)
  - [14. Google Dork Sorgusu Nasıl Okunur?](#14-google-dork-sorgusu-nasıl-okunur)
- **[VI. Google arama operatörleri: Kapsamlı rehber](#vi-google-arama-operatörleri-kapsamlı-rehber)**
  - [15. Temel Operatörler — Hızlı Tablo](#15-temel-operatörler--hızlı-tablo)
  - [16. `site:` — Belirli Sitede Arama](#16-site--belirli-sitede-arama)
  - [17. `filetype:` ve `ext:` — Dosya Türü](#17-filetype-ve-ext--dosya-türü)
  - [18. `"..."` — Tam İfade Arama](#18---tam-i̇fade-arama)
  - [19. `-` ve `OR` — Hariç Tutma ve Alternatif Arama](#19---ve-or--hariç-tutma-ve-alternatif-arama)
  - [20. `intitle:`, `inurl:`, `intext:` — Alan Odaklı Arama](#20-intitle-inurl-intext--alan-odaklı-arama)
  - [21. `before:` ve `after:` — Tarih Kısıtlama](#21-before-ve-after--tarih-kısıtlama)
  - [22. Diğerleri ve Tarihsel Operatörler](#22-diğerleri-ve-tarihsel-operatörler)
- **[VII. Bileşik sorgular ve kaynak doğrulama](#vii-bileşik-sorgular-ve-kaynak-doğrulama)**
  - [23. Araştırma sorusundan sorguya](#23-araştırma-sorusundan-sorguya)
  - [24. Arama sorgularının uygulamalı analizi](#24-arama-sorgularının-uygulamalı-analizi)
  - [Örnek olay: Bir PDF sonucunu bilgi sızıntısı sanmak](#örnek-olay-bir-pdf-sonucunu-bilgi-sızıntısı-sanmak)
  - [25. Arama sonuçlarından hangi çıkarımlar yapılabilir?](#25-arama-sonuçlarından-hangi-çıkarımlar-yapılabilir)
- **[VIII. GHDB, dizin listeleme ve bilgi ifşası](#viii-ghdb-dizin-listeleme-ve-bilgi-ifşası)**
  - [26. Google Hacking Database (GHDB) Nedir?](#26-google-hacking-database-ghdb-nedir)
  - [27. Directory Listing (Dizin Listeleme) Nedir?](#27-directory-listing-dizin-listeleme-nedir)
  - [28. Bilgi ifşası riskinin değerlendirilmesi](#28-bilgi-ifşası-riskinin-değerlendirilmesi)
- **[IX. Etik OSINT iş akışı ve savunma](#ix-etik-osint-iş-akışı-ve-savunma)**
  - [29. OSINT araştırmasında izlenecek yol](#29-osint-araştırmasında-izlenecek-yol)
  - [30. Sık yapılan yorumlama hataları](#30-sık-yapılan-yorumlama-hataları)
  - [31. Site yöneticileri için savunma kontrol listesi](#31-site-yöneticileri-için-savunma-kontrol-listesi)
- **[X. Sonuç ve kaynaklar](#x-sonuç-ve-kaynaklar)**
  - [32. Sonuç: Arama sorgusu değil, kanıt zinciri](#32-sonuç-arama-sorgusu-değil-kanıt-zinciri)
  - [33. Kaynaklar ve güncellik](#33-kaynaklar-ve-güncellik)

---

## I. Arama motorlarının temelleri ve Googlebot

### 1. Web Tarayıcısı, Arama Motoru ve Crawler Farkı

**Web tarayıcısı (browser)**, adresini bildiğimiz bir web sayfasını kullanıcıya görüntüleyen programdır: Firefox, Chrome gibi. **Arama motoru (search engine)**, web hakkında derlenmiş bilgileri kullanarak sorgulara yanıt veren sistemdir: Google, Bing gibi. **Crawler (web örümceği / tarayıcı botu)** ise URL'leri otomatik ziyaret edip içerik ve bağlantı keşfeden yazılımdır.

| Terim | Örnek | Sorumluluğu |
|---|---|---|
| Browser | Firefox | Web sayfasını görüntülemek ve kullanıcıyla etkileşmek |
| Search engine | Google Search | Sorguya uygun arama sonuçlarını göstermek |
| Crawler | Googlebot | URL'leri otomatik keşfetmek ve taramak |
| Index | Google'ın arama indeksi | İşlenen içerik ve URL bilgilerinin aranabilir dizini |
| SERP | Search Engine Results Page | Arama sonuçlarının görüntülendiği sayfa |

**Kısaca:** *Crawler bilgi toplar; indeks bu bilgilerin düzenlendiği kataloğa benzer; arama sistemi katalogdan uygun sonuçları bulur.*

Google'a `linux güvenliği` yazıldığında Googlebot'un o anda bütün interneti yeniden gezerek sonuç getirdiğini düşünmek yanlıştır. Google, önceden oluşturulmuş indeksi ve arama/sıralama sistemlerini kullanır. Crawler'lar ise yeni sayfaları keşfetmek veya bilinen sayfaları güncellemek amacıyla ayrı bir süreçte çalışmaya devam edebilir.

### 2. Googlebot Nedir?

**Googlebot**, Google'ın web sayfalarını almak ve taramak için kullandığı crawler'larından biridir. Bütün crawler'lar Googlebot değildir; Bingbot gibi farklı arama sistemlerine ait botlar da vardır. Ayrıca Google'ın farklı içerik ve hizmet amaçlarıyla kullandığı çeşitli crawler'ları bulunur.

Googlebot'un basitleştirilmiş iş akışı:

1. Tarama kuyruğundan bir URL seçilir.
2. URL'nin taranmasına ilişkin kurallar değerlendirilir (ör. uygun `robots.txt` kuralları).
3. Web sunucusuna HTTP(S) isteği gönderilir.
4. Durum kodu, yönlendirme ve yanıt gövdesi işlenir.
5. Sayfa bağlantıları, metin, HTML öğeleri ve uygun olduğunda işlenmiş JavaScript gibi içerikler değerlendirilir.
6. Bilgiler sonraki işleme ve indeksleme aşamalarına aktarılabilir.

#### 2.1. HTTP ile ilişkisi

Bir crawler da web sunucularıyla HTTP(S) üzerinden konuşabilir:

```http
GET /blog/linux/ HTTP/1.1
Host: example.com
User-Agent: Googlebot
```

Bu, kavramı anlatan **basitleştirilmiş bir HTTP örneğidir**; gerçek Googlebot istekleri bundan daha fazla başlık içerebilir. Sunucu örneğin şu yanıtı verebilir:

```http
HTTP/1.1 200 OK
Content-Type: text/html

<!doctype html>
<html><head><title>Linux Güvenliği</title></head>
<body><h1>Linux Güvenliği</h1><a href="/blog/ag/">Ağ makalesi</a></body></html>
```

Bot bu sayfada `/blog/ag/` bağlantısını keşfedebilir. Bu URL'nin de taranması **olasıdır**, ancak garanti değildir.

#### 2.2. Crawler yeni sayfaları nasıl bulur?

- Bilinen sayfaların içindeki `<a href="...">` bağlantıları.
- Site haritası dosyaları (sitemaps).
- Daha önce keşfedilmiş adreslerin yeniden taranması.
- Arama motorunun kullandığı diğer URL keşif mekanizmaları.

```text
https://example.com/
        |
        +---- /blog/
        |        +---- /blog/linux/
        |        +---- /blog/ag-guvenligi/
        +---- /about/
```

Bir bağlantının HTML içinde bulunması, hedef sayfanın erişilebilir, taranmış veya indekslenmiş olduğu anlamına gelmez.

#### 2.3. Crawler ile `curl` arasındaki ayrım

```bash
curl -i https://example.com/
```

`curl`, verilen URL'ye HTTP isteği gönderip yanıtını görüntülemeye yarar. `-i`, yanıtın HTTP başlıklarını da gösterir. Ancak bu komut tek başına bağlantıları keşfedip takip eden, içerikleri indeksleyen bir arama motoru oluşturmaz. Otomatik bir crawler geliştirirken HTTP istemcilerinden yararlanılabilir, fakat **curl ≠ Googlebot**.

> **HTTP istemcisi notu**
> `curl -I URL` çoğu durumda yalnızca HTTP başlıklarını istemek için HEAD yöntemi kullanır. `curl -i URL` ise normal GET isteğiyle **başlıkları ve gövdeyi** birlikte gösterebilir. Bazı sunucular HEAD ve GET'e farklı davranabilir.

### 3. Crawling, Indexing ve Serving Nedir?

![Crawling ve Indexing aşamalarını açıklayan akış şeması](/blogs/img/google-dorking-arama-motorlariyla-osint/01-crawling-indexing.png)

| Aşama | Ne yapar? | Temel soru |
|---|---|---|
| **Crawling** | Sayfayı keşfedip içeriğine erişmeye çalışır | Hangi URL'ler var, sayfa ne döndürüyor? |
| **Indexing** | Taranmış içeriği analiz eder, uygun bulduklarını arama indeksine ekler | Bu içerik ne hakkında, nasıl kaydedilmeli? |
| **Serving / Ranking** | Kullanıcı sorgusuna uygun sonuçları seçip sıralar | Bu arama için hangi sonuçlar daha ilişkili? |

```text
WEB SİTESİ
   |  (yeni URL veya bilinen bağlantı)
   v
CRAWLER / GOOGLEBOT
   |  (HTTP isteği, yanıt, içerik ve bağlantılar)
   v
CRAWLING
   |
   v
İÇERİK İŞLEME / INDEXING
   |  (uygun bulunursa)
   v
ARAMA İNDEKSİ
   |
   | Kullanıcı: "linux güvenliği"
   v
ARAMA ve SIRALAMA SİSTEMİ
   |
   v
ARAMA SONUÇLARI (SERP)
```

#### 3.1. Kütüphane benzetmesi

- **Crawler**: Yeni kitapları inceleyen görevli.
- **Crawling**: Kitapları dolaşıp içeriğine bakma süreci.
- **Indexing**: Kitabın adını, konusunu ve konumunu kataloğa alma.
- **Searching**: Kullanıcının katalogda belirli kitabı araması.

Bu yalnızca öğretici bir benzetmedir; arama motorları sadece bir anahtar kelime listesi tutmaz. Sayfa içeriği, başlıklar, bağlantılar, görseller ve başka sinyallerle çalışır.

#### 3.2. Keşif, tarama, indeksleme ve sonuçlarda gösterim

- **Discovered (keşfedilmiş):** Google bir URL'nin varlığını biliyor olabilir.
- **Crawled (taranmış):** Googlebot URL'den içerik almaya çalışmıştır.
- **Indexed (indekslenmiş):** İçerik Google'ın arama indeksine eklenmiştir.
- **Ranked / Served:** İçerik belirli bir sorguda sonuç olarak sunulabilir.

Bunlar birbirinin eş anlamlısı değildir. Örneğin bir sayfa taranmış ama indekslenmemiş olabilir. İndekslenmiş bir sayfa da her aramada görünmez.

#### 3.3. Neden bir web sitesi Google'da görünmeyebilir?

- Site çok yeni olduğu için henüz keşfedilmemiştir.
- Bot, `robots.txt` veya erişim kısıtı nedeniyle içeriği alamamıştır.
- Sunucu hata veya yönlendirme döndürüyordur.
- Sayfada `noindex` yönergesi vardır.
- İçerik başka bir sayfayla büyük ölçüde benzerdir veya farklı kanonik URL seçilmiştir.
- Google indekslemeye uygun bulmamıştır.
- Sayfa indeksli olsa bile aranan ifade için görünür sırada değildir.

**Kritik çıkarım:** *Google aramasında görünmüyor* demek *internetten erişilemez veya güvenlidir* demek değildir. Doğrudan URL'yi bilen bir kişi web sunucusunun izin verdiği ölçüde sayfaya erişebilir.

### 4. Bir URL'nin durumu nasıl değerlendirilir?

HTTP yanıtı ile arama motorundaki görünürlük farklı veri katmanlarından gelir. Örneğin Google sonucu görünen bir doküman daha sonra sunucudan kaldırılmış olabilir; arama sonucu yokken doğrudan URL çalışıyor olabilir. Bu nedenle **arama indeksi, canlı HTTP yanıtı ve yetkilendirme politikası** ayrı ayrı değerlendirilir.

Birkaç farklı kanıt düzeyi vardır:

| Gözlem | Söylenebilecek şey | Söylenemeyecek şey |
|---|---|---|
| Google'da sonuç var | Arama motoru bu sonuca ait bilgi gösteriyor | Kaynak hâlâ çalışıyor veya zafiyet kesin var |
| Google'da sonuç yok | Bu sorguda sonuç bulamadım | URL kesinlikle yok |
| HTTP `200` | Sunucu isteğe başarılı yanıt verdi | İçerik herkese açık olmalı veya güvenlidir |
| HTTP `301` / `302` | Yönlendirme var | Nihai hedefte içerik aynı biçimde bulunur |
| HTTP `403` | Bu istek için erişim reddedildi | Başka hiçbir yetkili erişim yöntemi yok |
| HTTP `404` | Bu istekte kaynak bulunamadı | Benzer isimli başka kaynak yok |

Kendi sitelerimizde Google Search Console'un **URL Inspection (URL Denetleme)** özelliği, Google'ın belirli bir URL için bildiği indeksleme ve tarama durumunu yorumlamaya yardımcı olur. Bu özelliği kullanmak için ilgili alan adında doğrulanmış yetki gerekir.

---

## II. SEO, PageSpeed Insights ve keşfedilebilirlik

### 5. SEO ve Google Dorking arasındaki fark

**SEO (Search Engine Optimization)**, sayfaların arama motorları tarafından keşfedilmesini, anlaşılmasını ve ilgili sorgular için bulunabilirliğini iyileştirmeye yönelik çalışmalardır. Okunabilir URL'ler, açıklayıcı başlıklar, anlamlı bağlantılar, mobil uyumluluk ve yararlı içerik bu çalışmaların parçalarıdır.

Google Dorking ise siteyi daha görünür kılmayı değil, **arama motorunun mevcut sonuçları içerisinde belli bir araştırma sorusuna uygun kayıtları bulmayı** amaçlar. Bu nedenle aynı arama altyapısı iki farklı bakış açısından değerlendirilir:

| SEO | Google Dorking |
|---|---|
| Site sahibi veya içerik üreticisi bakış açısı | Araştırmacı ve OSINT analisti bakış açısı |
| Keşfedilebilirlik, içerik ve kullanıcı deneyimi üzerinde çalışır | İndekslenmiş sonuçları operatörlerle daraltır |
| Arama görünürlüğünü artırmayı hedefleyebilir | Bulunan sonuçları teknik bağlamıyla doğrulamayı gerektirir |

SEO çalışması ilk sırada görünmeyi garanti etmediği gibi, bir sayfanın Google'da görünmemesi de sayfanın erişime kapalı olduğunu göstermez.

### 6. PageSpeed Insights neden bir güvenlik veya OSINT aracı değildir?

[PageSpeed Insights](https://pagespeed.web.dev/), web sayfalarının performansını ve kullanıcı deneyimiyle ilgili bazı teknik ölçütlerini inceleyen Google hizmetidir. Lighthouse'un laboratuvar testlerini ve uygun durumlarda gerçek kullanıcı verilerini gösterebilir. LCP, INP ve CLS gibi ölçümler yükleme, etkileşim ve görsel kararlılıkla ilgilidir.

Bu ölçümler SEO'nun teknik tarafıyla ilişkilidir; **Google Dorking sorgusu üretmez, hassas dosya bulmaz ve bir sistemin SQL injection veya erişim kontrolü açığı taşımadığını kanıtlamaz.** Dolayısıyla PageSpeed raporunu güvenlik testi veya arama indeksi envanteriyle karıştırmamak gerekir.

---

## III. `robots.txt`: Tarama kurallarının teknik anatomisi

### 7. `robots.txt` Nedir?

**`robots.txt`**, web sitesi sahiplerinin uyumlu crawler'lara hangi URL yollarını tarayıp taramamaları gerektiğini bildirdiği, belirli sözdizimine sahip bir metin dosyasıdır. Bir site için yaygın konumu:

```text
https://example.com/robots.txt
```

Bu dosya web sunucusunun kökünde yayımlanır. Kurallar URL'nin ilgili host, protokol ve port kapsamına göre değerlendirilir; aynı kurumun farklı alt alan adları farklı kurallara sahip olabilir.

#### 7.1. Temel direktifler

| Direktif | Görevi |
|---|---|
| `User-agent:` | Kuralların hangi crawler grubuna yönelik olduğunu tanımlar |
| `Allow:` | Belirli bir yolun taranmasına izin verir |
| `Disallow:` | Belirli bir yolun taranmamasını ister |
| `Sitemap:` | Sitemap dosyasının URL'sini bildirir |

Örnek:

```text
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
```

- `User-agent: *`: Genel bot grubunu belirtir. Bunun bütün crawler'ların kesinlikle bu yönergelere uyacağını söylemediğini unutma.
- `Allow: /`: Kökten itibaren taramaya izin veren kuraldır.
- `Sitemap:`: Site haritasının adresini bildirir.

**İzin verilmesi**, sayfanın kesin taranacağı veya indeksleneceği anlamına gelmez.

### 8. `Disallow` ve Alt Yol Mantığı

```text
User-agent: *
Disallow: /private/
Disallow: /old-admin/
```

Uyumlu crawler'lardan bu iki URL yolu altındaki içerikleri taramamaları istenir.

| URL yolu | Bu kuralla eşleşme |
|---|---|
| `/blog/` | Hayır |
| `/private/` | Evet |
| `/private/report/` | Evet |
| `/old-admin/` | Evet |

Örneğin `Disallow: /not-a-secret/but-this-is/` ifadesi yalnızca `/not-a-secret/` üst dizinini bütünüyle engellemez; alt yolun eşleşmesi önemlidir.

#### 8.1. Bot grupları

```text
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Disallow: /
```

Bu örnekte Googlebot'a tarama izni verilirken Bingbot'a kök yolundan itibaren taramaması söyleniyor. Gerçek davranış botun yönergeleri yorumlama ve uygulama biçimine bağlıdır. **Kurallara uymayan otomasyonlar bu dosyayı yok sayabilir.**

#### 8.2. `*` ve `$` karakterleri

Google'ın robots.txt yorumlamasında:

- `*`: Sıfır veya daha fazla karakterle eşleşebilen jokerdir.
- `$`: Yolun sonuyla eşleştirme amacıyla kullanılabilir.

```text
User-agent: *
Disallow: /*.ini$
```

Bu kuralın eşleşme mantığı:

| Yol | Eşleşir mi? |
|---|---|
| `/config.ini` | Evet |
| `/configs/app.ini` | Evet |
| `/image.png` | Hayır |
| `/config.ini.backup` | Hayır |

Diğer crawler'ların özel karakterleri birebir aynı yorumladığını varsayma. Birden fazla çelişkili kural varsa Google'ın **en özgül eşleşen kuralı** değerlendirdiği ayrıntılı davranışları vardır; tahmine göre değil dokümantasyona göre kontrol et.

### 9. `robots.txt` Bir Güvenlik Duvarı Değildir

**En kritik güvenlik ilkesi:** `Disallow` gerçek erişim kontrolü değildir.

```text
User-agent: *
Disallow: /private-documents/
```

Bu kural:

- Kullanıcıya giriş ekranı göstermez.
- Dosyanın izinlerini değiştirmez.
- HTTP isteğini sunucu düzeyinde engellemez.
- Gizli içerik için kimlik doğrulama sağlamaz.
- URL'nin hiçbir zaman arama sonuçlarında görünmeyeceğini garanti etmez.

URL'yi bilen kişi, web sunucusu erişime izin veriyorsa doğrudan giderek sayfayı görüntüleyebilir. Ayrıca `robots.txt` dosyasının kendisi erişilebilir olduğundan, burada sayılan yolların isimleri ifşa edilebilir. Yolların yazılması **varlıklarını veya zafiyet içerdiklerini kanıtlamaz**.

#### 9.1. `robots.txt` ile `noindex` farkı

| İhtiyaç | Doğru kavram |
|---|---|
| Crawler'ın belirli yolu taramamasını istemek | `Disallow:` |
| Arama indeksinde görünmemesi talimatı vermek | `noindex` (uygun meta etiketi veya HTTP başlığı) |
| Kullanıcıların dosyaya erişimini engellemek | Kimlik doğrulama ve sunucu tarafında yetkilendirme |
| Bir sırrı korumak | Gizli veriyi kamuya açık web kökünün dışında tutmak; erişim kontrolü |

`noindex` için HTML örneği:

```html
<meta name="robots" content="noindex">
```

HTTP yanıt başlığı üzerinden örnek:

```http
X-Robots-Tag: noindex
```

**Önemli çelişki:** Bir sayfayı `robots.txt` ile taramaya kapatırsan Google, sayfa içindeki `noindex` talimatını okuyamayabilir. İndeksten çıkarma ve erişim güvenliği ayrı planlanmalıdır. `noindex` de doğrudan erişimi engellemez.

---

## IV. `sitemap.xml`: URL keşfi ve XML yapısı

### 10. Sitemap Nedir?

**Sitemap (site haritası)**, site sahibi tarafından önemli görülen URL'leri arama motorlarının keşfetmesini kolaylaştırmak için sunulan dosya veya dosyalar kümesidir. Fiziksel şehir haritası benzetmesi işlevini anlamaya yardımcı olabilir; XML sitemap, kullanıcı arayüzündeki görsel navigasyon diyagramıyla aynı şey değildir.

Yaygın konum:

```text
https://example.com/sitemap.xml
```

Bu adres **zorunlu değildir**. Dosya farklı isimde veya konumda olabilir; birden fazla sitemap veya sitemap index bulunabilir. `robots.txt` içindeki `Sitemap:` satırı konumu bildirebilir.

Örnek web sitesi hiyerarşisi:

```text
example.com
  ├── /
  ├── /products/
  │    └── /products/books/
  ├── /about/
  └── /blog/
       ├── /blog/linux/
       └── /blog/network/
```

Bir XML sitemap bu URL'lerden bazılarını içerebilir. **Sitemap'in bütün URL'leri içermesi zorunlu değildir.**

### 11. XML Yapısı ve Etiketler

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2026-11-20</lastmod>
  </url>
  <url>
    <loc>https://example.com/blog/</loc>
    <lastmod>2026-11-25</lastmod>
  </url>
</urlset>
```

| XML etiketi | Anlamı |
|---|---|
| `<urlset>` | URL kayıtlarını içeren kök yapı |
| `<url>` | Bir adres kaydı |
| `<loc>` | Sayfanın mutlak URL konumu |
| `<lastmod>` | Sayfanın bildirilen son anlamlı değiştirilme zamanı |

`<lastmod>` değerinin doğru ve tutarlı olması beklenir; her indirme veya küçük tasarım değişikliğinde keyfî tarih koymak yararlı değildir.

#### 11.1. Sitemap index

Büyük siteler birden fazla sitemap dosyasını şu tür bir indeksle listeleyebilir:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://example.com/sitemap-blog.xml</loc>
  </sitemap>
  <sitemap>
    <loc>https://example.com/sitemap-products.xml</loc>
  </sitemap>
</sitemapindex>
```

Sitemap **tarama ve indeksleme garantisi vermez**; arama motoruna yardımcı bir keşif işaretidir. İlgili sayfa `noindex` içeriyorsa veya erişim engeli varsa sitemap'te bulunması bu koşulları ortadan kaldırmaz.

### 12. `robots.txt` ve Sitemap'in Birlikte Kullanımı

![sitemap.xml ile robots.txt yapılarının karşılaştırıldığı diyagram](/blogs/img/google-dorking-arama-motorlariyla-osint/02-robots-sitemap.png)

| Konu | `robots.txt` | `sitemap.xml` |
|---|---|---|
| Temel işlev | Tarama kurallarını duyurmak | Keşfedilebilecek önemli URL'leri bildirmek |
| Dosya biçimi | Belirli sözdizimli düz metin | Genellikle XML |
| Örnek | `Disallow: /admin/` | `<loc>https://example.com/blog/</loc>` |
| Erişim koruması | Hayır | Hayır |
| İndekslemeyi garanti eder | Hayır | Hayır |
| OSINT faydası | Site yolları hakkında ipucu | Sitenin URL yapısı hakkında ipucu |

#### 12.1. Tarayıcı ve terminalden kontrol

Kendi siten ya da izinli laboratuvarda tarayıcıdan:

```text
https://example.com/robots.txt
https://example.com/sitemap.xml
```

Terminalden:

```bash
curl -i https://example.com/robots.txt
curl -i https://example.com/sitemap.xml
```

Yalnızca içerik için:

```bash
curl -sS https://example.com/robots.txt
```

`-sS`, ilerleme çubuğunu bastırırken hataları göstermeyi sürdürür. Sayfa kaynağı indirmeden önce alan adının izinli kapsamda olduğundan emin ol.

**Yanıt yorumlama:** `200` dosyanın sunulduğunu; `404` istenen yolun bulunamadığını; `403` bu istek için erişimin reddedildiğini; `301/302` ise yönlendirme olduğunu gösterir. `/sitemap.xml` üzerindeki `404`, sitede başka konumda sitemap olmadığı sonucunu vermez.

---

## V. Google Dorking ile hedefli OSINT

### 13. Google Dorking Nedir ve OSINT'te Neden Kullanılır?

**Google Dorking**, gelişmiş arama operatörleriyle arama motorunun görüntülediği sonuçları belirli alan adı, ifade, başlık, URL parçası veya dosya türüne göre daraltma tekniğidir.

Normal arama:

```text
network security
```

Daha hedefli arama:

```text
site:owasp.org "access control"
```

Daha da hedefli:

```text
site:owasp.org filetype:pdf "access control"
```

Burada **arama yaptığımız an Googlebot'u yeniden çalıştırmış olmayız**; Google Search'in arama sistemi üzerinde belirli koşullar kullanırız.

#### 13.1. OSINT ile ilişkisi

**OSINT (Open Source Intelligence / Açık Kaynak İstihbaratı)**, kamuya açık ve hukuka uygun kaynaklardan veri toplayıp değerlendirerek anlamlı bilgi üretmeyi kapsar. Google Dorking bu yaklaşımın araçlarından biridir. DNS, WHOIS, Shodan, sertifika şeffaflık kayıtları, belgeler, kaynak kod depoları, sosyal medya ve haber arşivleri OSINT araştırmasında kullanılabilecek diğer kaynaklardır.

**Pasif araştırma** ile **doğrudan sistem testini** ayır:

- Arama motorundaki sonuç başlıklarını ve açıklamalarını incelemek pasif kaynak araştırmasına örnektir.
- Bir hedefin kendi URL'sini açmak artık o sunucuya doğrudan HTTP isteğidir.
- Giriş denemesi, dizin brute-force, dosya indirme veya zafiyet testi ayrı yetki gerektirir.

### 14. Google Dork Sorgusu Nasıl Okunur?

```text
site:example.com filetype:pdf "security policy"
```

**Parçalama:**

1. `site:example.com` — Sonuçları ilgili alan adı kapsamına daraltmayı amaçlar.
2. `filetype:pdf` — PDF olarak tanınan sonuçları hedefler.
3. `"security policy"` — Bu tam ifadeyi aramaya çalışır.

**Birden fazla koşul eklemek sonucu daraltabilir, ancak arama motorunun davranışı deterministik bir veritabanı filtresi değildir.** Alakasız sonuçlar, farklı sıralamalar veya eksik sonuçlar görülebilir.

#### 14.1. Yazım kuralları

```text
Doğru:  site:example.com
Yanlış: site: example.com

Doğru:  filetype:pdf
Yanlış: filetype: pdf
```

Operatör ile değer arasına boşluk ekleme. Birden çok kelimelik sabit ifade arıyorsan tırnak işareti kullan.

---

## VI. Google arama operatörleri: Kapsamlı rehber

### 15. Temel Operatörler — Hızlı Tablo

| Operatör | Ne yapmak için? | Güvenli örnek |
|---|---|---|
| `site:` | Alan adı veya site kapsamına odaklanmak | `site:owasp.org security` |
| `filetype:` | Dosya türünü sınırlandırmak | `site:owasp.org filetype:pdf` |
| `"..."` | Tam ifadeyi aramak | `"network security"` |
| `-` | Bir terimi/sayfayı dışlamaya çalışmak | `linux -windows` |
| `OR` | Alternatif konuları bir arada aramak | `linux OR unix` |
| `before:` | Tarih öncesine göre aramak | `nmap before:2025-01-01` |
| `after:` | Tarih sonrasına göre aramak | `nmap after:2025-01-01` |
| `intitle:` | Başlıkta kelime aramak | `intitle:tutorial` |
| `inurl:` | URL içinde kelime aramak | `inurl:documentation` |
| `intext:` | Sayfa metninde kelime aramak | `intext:"privacy policy"` |
| `allintitle:` | Başlıkta birden çok terime odaklanmak | `allintitle:linux tutorial` |
| `allinurl:` | URL'de birden çok terim hedeflemek | `allinurl:docs api` |
| `allintext:` | Metinde birden çok terim hedeflemek | `allintext:network security` |
| `ext:` | Bazı eski/yaygın rehberlerde dosya uzantısı aramak | `ext:pdf` |
| `define:` | Tanım bulmak | `define:phishing` |

> **Operatörlerin güncel desteğine ilişkin not**
> Google'ın resmi yardımında `site:`, `filetype:`, tırnak içinde tam eşleşme ve `-` gibi operatörler açıklanır. `intitle:`, `inurl:`, `intext:`, `all...` ve `ext:` gibi ifadeler yaygın eski ve topluluk rehberlerinde kullanılır; bunlar aynı kapsamda resmî garantiye sahip değildir. Sonuçları **güncel Google aramasında doğrula**. İleri operatörler zaman içinde değişebilir veya tutarsız sonuç verebilir.

### 16. `site:` — Belirli Sitede Arama

```text
site:tryhackme.com nmap
```

TryHackMe ile ilişkili Nmap konulu sonuçları arar.

```text
site:owasp.org "authorization"
```

OWASP'ın indekslenmiş sonuçları arasında yetkilendirme konusuna odaklanır.

**Ne zaman?** Bir kurumun yayınlarını veya bir eğitim sitesinin teknik yazılarını ararken.

**Hata:** `site:` sorgusu sitenin Google tarafından bilinen bütün URL'lerinin kesin listesi değildir. Sıfır sonuç çıkması, o sayfaların yokluğunu kanıtlamaz.

### 17. `filetype:` ve `ext:` — Dosya Türü

```text
filetype:pdf linux security
site:owasp.org filetype:pdf
```

Bu sorgular PDF olarak tanınan sonuçlara odaklanır. Dosya türü tanıma bazen içerik ve uzantıya göre yapılabilir; yalnızca URL'nin `.pdf` ile bitmesini garanti etmez.

![Google arama çubuğunda filetype:pdf Google Dorking sorgusu örneği](/blogs/img/google-dorking-arama-motorlariyla-osint/03-google-dorking-sorgu.png)

Diğer örnekler:

```text
site:example.com filetype:docx "annual report"
site:example.com filetype:txt "documentation"
```

`ext:pdf`, Google Dorking kaynaklarında yaygın bir kısayoldur; güncel ve resmî belgelenmiş yöntem olarak **`filetype:pdf` tercih et**.

**Önemli:** Arama sonuçlarında bir dosyanın görünmesi, o dosyayı indirme veya özel içeriğini kullanma yetkisi sağlamaz.

### 18. `"..."` — Tam İfade Arama

```text
"network security fundamentals"
site:developer.mozilla.org "HTTP request"
```

Tırnak işaretleri, kelimeleri tek tek dağınık aramak yerine belirli bir ifadeyi eşleştirmek için kullanılır. Hata mesajı, başlık veya teknik terim araştırırken faydalıdır.

**Not:** Arama motoru yine dil, eşleştirme ve sonuç gösterimiyle ilgili kendi kurallarına sahiptir; mutlak veritabanı eşitliği gibi düşünme.

### 19. `-` ve `OR` — Hariç Tutma ve Alternatif Arama

```text
linux -windows
site:owasp.org authentication OR authorization
```

- `-windows`: Windows terimiyle eşleşen sonuçları hariç tutmaya çalışır.
- `OR`: İki alternatif terim için sonuçları genişletmeye yarayabilir; büyük harf biçimi tercih edilir.

Dışlama örneği:

```text
site:example.com "user guide" -archive
```

Belirli bir alan adında eski arşiv içeriğini azaltmaya yardımcı olabilir. Sonuçların gerçekten arşiv dışı olup olmadığını kontrol et.

### 20. `intitle:`, `inurl:`, `intext:` — Alan Odaklı Arama

**`intitle:`** sayfa başlığındaki terime odaklanır:

```text
intitle:"installation guide"
site:owasp.org intitle:cheat
```

**`inurl:`** URL yolunda geçen terime odaklanır:

```text
site:developer.mozilla.org inurl:docs
```

**`intext:`** sayfa metnindeki terime odaklanır:

```text
site:owasp.org intext:"access control"
```

Bunların kullanımı değişebilir; **operatörle bulduğun sonuçları başlık, URL ve gerçek sayfa içeriği üzerinden doğrula**.

#### 20.1. `allintitle:`, `allinurl:`, `allintext:`

Bu biçimler birden fazla kelimeyi aynı alanla ilişkilendirmeyi amaçlar:

```text
allintitle:network security basics
allinurl:docs api
allintext:security awareness training
```

Yanlış kullanım: `allintitle:` ile birden çok alan kısıtlamasını aynı satırda karıştırdığında arama motorunun niyetini farklı yorumlayabileceğini göz önünde bulundur. Daha okunabilir sorgular için çoğu zaman `site:` + tek terim + tırnak daha uygundur.

### 21. `before:` ve `after:` — Tarih Kısıtlama

```text
site:owasp.org "access control" after:2025-01-01
site:developer.mozilla.org HTTP before:2025-01-01
```

Tarih odaklı arama yapmaya yardımcı olabilir. **Bulunan tarihlerin içerik yayımlanma tarihiyle birebir aynı olduğunu varsayma**. Eski içerik yeni tarihli görünebilir; güncelleme ve yayın tarihi ayrışabilir.

### 22. Diğerleri ve Tarihsel Operatörler

#### 22.1. `*` yıldız işareti

Tırnak içindeki bazı aramalarda belirsiz bir kelime için yer tutucu olarak kullanılabilir:

```text
"how to * a network"
```

Google'ın bu kullanımı güncel arayüzlerde farklı davranabilir. Bu işaretin `robots.txt` içindeki `*` ile aynı uygulama olduğu düşünülmemeli; biri arama sorgusu, diğeri bot kuralı eşleşmesidir.

#### 22.2. `define:`

```text
define:phishing
```

Tanım aramada yardımcı olabilir; doğrudan kesin güvenlik bilgisi kabul etmek yerine dokümantasyonla karşılaştır.

#### 22.3. Artık kullanılmayan `cache:`

Eski kaynaklarda şu operatörü görebilirsin:

```text
cache:example.com
```

**Güncel bilgi:** Google `cache:` arama operatörünü kullanımdan kaldırdı; Eylül 2024'te resmî operatör dokümantasyonundan çıkarıldığını açıkladı. Güncel Google Dorking rehberinde bunu çalışan bir yöntem gibi öğretme.

#### 22.4. Eski `info:`, `link:` ve `related:` örnekleri

Eski rehberlerde görülebilirler. Destek ve davranışları değişmiş veya sınırlanmış olabilir. Yeni çalışma akışlarında bu operatörlere güvenme; aynı ihtiyacı karşılayacak güncel ve resmî kaynakları seç.

---

## VII. Bileşik sorgular ve kaynak doğrulama

### 23. Araştırma sorusundan sorguya

Önce araştırma sorusunu sadeleştir, sonra operatör ekle:

1. **Ne arıyorum?** (ör. güvenlik rehberi)
2. **Nerede arıyorum?** (ör. OWASP)
3. **Hangi biçimde?** (ör. PDF)
4. **Özel bir ifade var mı?** (ör. `access control`)
5. **Sonucu nasıl doğrulayacağım?** (başlık, kaynak, tarih, içerik)

```text
site:owasp.org filetype:pdf "access control"
```

Sorgunun her parçasına açık bir gerekçe bulunmalı. Rastgele çok sayıda filtre eklemek çoğu zaman gereksiz daralmaya yol açar.

### 24. Arama sorgularının uygulamalı analizi

#### 24.1. Bir güvenlik standardının resmî dokümanını bulmak

```text
site:owasp.org "OWASP Top 10"
```

**Yorum:** Resmî OWASP alanındaki ilgili belgeleri ararım. Arama sonucunun güncel sürüm olduğundan emin olmak için yayın tarihini ve ilgili proje sayfasını kontrol ederim.

#### 24.2. PDF kılavuzları bulmak

```text
site:developer.mozilla.org filetype:pdf
```

**Yorum:** Burada sonuç çıkmaması MDN'de doküman olmadığı anlamına gelmez; belgeler HTML biçiminde yayımlanıyor olabilir.

#### 24.3. Belirli bir kavramın yazıldığı sayfaları aramak

```text
site:owasp.org "broken access control"
```

**Yorum:** Tam ifadeyi hedefler; benzer bir terimle yazılmış diğer içerikleri kaçırabilir. Gerekirse tırnaksız sorguyla karşılaştırırım.

#### 24.4. Farklı terimlerle araştırma

```text
site:owasp.org authentication OR authorization
```

**Yorum:** Aynı konu ailesindeki alternatif terimleri bir arada taramak için kullanışlıdır. İki kavramın aynı anlama gelmediğini unutmamalıyım.

#### 24.5. Belgelerin güncelliğini incelemek

```text
site:developers.google.com/search after:2025-01-01 indexing
```

**Yorum:** Arama filtresinin gösterdiği tarih ile kaynak belgenin gerçek yayın/güncelleme tarihi ayrışabilir. Resmî dokümanın güncelleme geçmişini açıp doğrularım.

### Örnek olay: Bir PDF sonucunu bilgi sızıntısı sanmak

Diyelim ki bir kuruluşun **kamuya açık dokümanlarını inceleme yetkimiz** var ve aşağıdaki sorguyu hazırladık:

```text
site:example.com filetype:pdf "security policy"
```

Sonuçlarda bir PDF kaydının görünmesi, arama motorunun bu dosyayı bir sonuçla ilişkilendirdiğini gösterir. **Bundan hareketle doğrudan bilgi sızıntısı yaşandığını ileri süremeyiz.** PDF, herkesin indirmesi için yayımlanmış bir politika belgesi olabilir. Üstelik açıklama metni güncel olmayabilir; kaynağın yayımlandığı tarih ile arama motorunun gördüğü tarih aynı olmak zorunda değildir.

Savunma amaçlı, izinli bir incelemede yaklaşımımız şu olmalıdır:

1. **Kapsam:** `example.com` gibi örnek bir alan adı veya gerçekten yönettiğimiz sistem belirlenir.
2. **Hipotez:** Bu kuruluşun dışarıdan görülen teknik dokümanları politikayla uyumlu mu?
3. **Sorgu:** Önce `site:` filtresi, gerekirse `filetype:` ve tam ifade eklenir.
4. **Kanıt:** Sonuç başlığı, alan adı, bağlantı ve arama tarihi kaydedilir. Gizli içerik kopyalanmaz.
5. **Doğrulama:** Yetki varsa yayımlama envanteri, dosya sınıflandırması, erişim kontrolü ve Search Console kayıtları incelenir.
6. **Sonuç:** "Arama sonucunda bir PDF görüldü" gözlemi ile "kamuya açık olmaması gereken belge yayımlandı" güvenlik bulgusu birbirinden ayrı yazılır.

Bu örnek varsayımsaldır; gerçek bir kuruma ait test çıktısı veya doğrulanmış zafiyet değildir. Bir OSINT değerlendirmesinde sorgu kadar **kanıtın sınırlarını** açıklamak da önemlidir.

### 25. Arama sonuçlarından hangi çıkarımlar yapılabilir?

Bir sonuç gördüğümde şu ayrımı yaparım:

| Gözlem | Mantıklı değerlendirme |
|---|---|
| Arama sonucunda PDF çıktı | Google bu dosyayla ilişkili bir sonuç gösteriyor; gizli olduğu kanıtlanmaz |
| Sonuçta `Index of /...` yazıyor | Bir dizin listeleme sayfası olabilir; erişim durumu ve içerik ayrıca doğrulanmalı |
| Sonuç açıklamasında eski sürüm adı var | Sayfa veya snippet eski olabilir; güncelliği kontrol edilmeli |
| `site:` sorgusu az sonuç döndü | İndeks eksik, filtre sınırlayıcı veya sonuçlar seçilmiş olabilir |
| Anahtar kelime metinde geçiyor | Konuyla ilişkili olabileceğine işaret eder; bağlamı okumak gerekir |

**Dört kontrol:** Kaynak güvenilir mi? Tarih ne? Sonuç hangi URL'ye ait? Bulgunun savunma açısından somut anlamı ne?

---

## VIII. GHDB, dizin listeleme ve bilgi ifşası

### 26. Google Hacking Database (GHDB) Nedir?

**Google Hacking Database**, OffSec'in Exploit Database kapsamında barındırdığı, internet arama sorgularını belirli araştırma kategorilerine göre sınıflandıran bir koleksiyondur.

Resmî kaynak: https://www.exploit-db.com/google-hacking-database

Bazı tarihsel sorgular yanlış yapılandırmalar, beklenmeyen indekslenmiş içerikler veya hassas materyallere işaret edebilir. Ancak bir dork sonucunun çıkması, hedef sistemin ele geçirilebileceğini veya hukuken test edilebileceğini kanıtlamaz.

**GHDB'den öğrenme yaklaşımı:** Sorguyu kopyalayıp gerçek hedeflere yöneltmek yerine operatörlerin niçin bir araya getirildiğini analiz et; izinli örnek laboratuvar ya da kendi deneme içeriğinde aynı düşünce yöntemini uygula.

### 27. Directory Listing (Dizin Listeleme) Nedir?

Bazı web sunucuları, bir dizin için indeks sayfası bulunmadığında dizindeki dosyaların listesini gösterecek şekilde yapılandırılmış olabilir.

Örneğin tarayıcıda:

```text
Index of /downloads/
Name              Last modified       Size
manual.pdf        ...                 ...
readme.txt        ...                 ...
```

Bu durumda kullanıcıya dosya isimleri ve başka metaveriler gösterilebilir. **Dizin listeleme her zaman zafiyet değildir**: herkese açık indirme arşivi için kasıtlı olabilir. Fakat yanlış yapılandırma nedeniyle özel dosyaların listelenmesi bilgi ifşası riski doğurabilir.

#### 27.1. Google Dorking ile Gobuster arasındaki fark

| Yöntem | Çalışma şekli |
|---|---|
| Google Dorking | Arama motorunda görüntülenen indeksli sonuçları araştırır |
| Gobuster | Yetkili hedef sunucuya sözcük listesindeki yollar için doğrudan HTTP istekleri gönderir |
| `robots.txt` | Botlara gösterilen tarama kuralı dosyasıdır |
| Sitemap | URL keşfine yardımcı listedir |

**Güvenlik ayrımı:** Google üzerinden görülen bir dizin adı veya `robots.txt` girdisi, o yolu izinsiz taramak için yetki değildir.

### 28. Bilgi ifşası riskinin değerlendirilmesi

Burada önemli ayrım, **görülebilirlik** ile **etki** arasındadır. Bir dosyanın adının arama sonucunda görünmesi düşük önem taşıyabilir; aynı dosya sır veya kişisel veri içeriyorsa durum değişir. Riskin değerlendirilmesi için verinin sınıfı, kimlerin erişebildiği, gerçekten yayında olup olmadığı ve olası zarar birlikte ele alınmalıdır.

İndekslenmiş bilgi türleri farklı risk seviyeleri taşıyabilir:

| Bilgi türü | Bağlama göre risk |
|---|---|
| Resmî dokümantasyon | Genellikle beklenen kamuya açık içerik |
| Yayınlanmış etkinlik PDF'si | Normal içerik olabilir |
| İç prosedür başlığı | Kurum politikasına bağlı olarak dikkat gerektirebilir |
| Hassas yapılandırma veya sır | Yetkisiz yayımlanmışsa ciddi risk |
| Kişisel veri, erişim belirteci | Gizlilik ve güvenlik olayı olabilir |

**Sorumlu bildirim:** Bir sonuç hassas görünüyorsa içeriği toplamak veya yayımlamak yerine ilgili kurumun güvenlik iletişim kanalına URL düzeyinde ve asgari bilgiyle bildirmek uygundur. Bilginin gerçekten hassas olup olmadığı kanıt ve bağlam gerektirir.

---

## IX. Etik OSINT iş akışı ve savunma

### 29. OSINT araştırmasında izlenecek yol

**Adım 1 — Kapsamı belirle.** Araştırma konusu, izinli alan adı veya laboratuvar hedefi net olmalı.

**Adım 2 — Normal aramayla başla.** İlk sorguyu sade tut; arama motorunun önerdiği bağlamı gözlemle.

**Adım 3 — `site:` ekle.** Gerekliyse alan adıyla sınırlandır.

**Adım 4 — Dosya türü ya da tam ifade ekle.** `filetype:pdf`, `"..."` gibi filtrelerle araştırma sorusuna odaklan.

**Adım 5 — Sonuçları değerlendir.** Başlık, alan adı, URL, yayın tarihi, resmî kaynak ve eksik olabilecek sonuçları incele.

**Adım 6 — Başka kaynakla doğrula.** Gerekirse kurumun resmî duyurusu, güncel ürün dokümantasyonu veya kendi Google Search Console kayıtlarınla karşılaştır.

**Adım 7 — Sadece asgari bulguyu not et.** Sorgu, tarih, kapsam, gözlem ve belirsizlik; parola, token veya özel kişisel içerik değil.

**Adım 8 — Bulguyu raporla.** Güvenlik riski söz konusuysa yetkili kişiye savunmacı öneri sun.

### 30. Sık yapılan yorumlama hataları

| Hatalı düşünce | Doğrusu |
|---|---|
| `site:` crawler'ı yeniden başlatır | `site:` arama sonuçlarını sınırlandırır; crawler farklı süreçtir |
| Crawling ve indexing aynı şeydir | Tarama ayrı, indeksleme ayrı süreçtir |
| `robots.txt` gizli klasörleri korur | Sadece uyumlu botlara tarama kuralı bildirir |
| Sitemap'te her URL yazmalıdır | Sitemap önemli URL'lerden bir seçki içerebilir |
| Sitemap'teki her URL indekslenir | İndeksleme garantisi yoktur |
| Google sonucu varsa açık kesin var | Sonuç bilgi göstergesidir, zafiyet kanıtı değildir |
| Google sonucu yoksa URL yoktur | Arama sonuçları eksiksiz envanter değildir |
| SEO puanı yüksekse güvenli | Performans/SEO ve güvenlik farklı şeylerdir |
| `filetype:pdf` tüm PDF'leri bulur | Google'ın bildiği/gösterdiği sonuçlarla sınırlıdır |
| `cache:` hâlâ güncel bir operatördür | Google artık desteklemiyor |
| Google'da görülen özel belgeyi kullanabilirim | Herkese görünmesi kullanma yetkisi vermez |

### 31. Site yöneticileri için savunma kontrol listesi

Bir sitenin arama sonuçlarında hangi bilgileri açığa çıkardığını değerlendirirken şu kontroller faydalıdır:

- Herkese açık belgelerin ve erişim kapsamlarının envanterini tutmak.
- İçeriklerin yanlışlıkla arama sonuçlarında görünüp görünmediğini kontrol etmek.
- Yedekleri, yapılandırma dosyalarını, günlükleri ve gizli bilgileri kamuya açık web kökünden uzak tutmak.
- Özel dosyalar için sunucu tarafında kimlik doğrulama ve yetkilendirme uygulamak.
- Gereksiz dizin listelemeyi devre dışı bırakmak.
- `robots.txt` dosyasını gizlilik veya erişim kontrolü mekanizması olarak kullanmamak.
- İndekslenmemesi gereken kamuya açık sayfalarda uygun `noindex` stratejisi uygulamak.
- `noindex` talimatını crawler açısından erişilemez hâle getirecek tarama engellerinden kaçınmak.
- Sitemap dosyasında yayımlanması hedeflenen URL adreslerini listelemek.
- Yetkili olunan alan adlarında Search Console üzerinden indeksleme durumunu incelemek.
- Yanlışlıkla yayımlanan parola ve erişim belirteçlerini gecikmeden iptal edip yenilemek.
- Hassas içeriği kaynağında korumak veya kaldırmak; yalnızca arama sonucunu gizlemekle yetinmemek.
- Güvenlik olayı ve sorumlu bildirim süreçlerini önceden tanımlamak.

#### 31.1. Yanlışlıkla indekslenen hassas içeriğe müdahale

1. Önce dosya kaynak sunucudan kaldırılır veya erişimi sunucu tarafında yetkilendirmeyle sınırlandırılır.
2. Sır ifşa edildiyse ilgili anahtar, token veya parola iptal edilir ve yenilenir.
3. İlgili site için doğrulanmış Search Console hesabından URL denetleme ve kaldırma seçenekleri değerlendirilir.
4. Arama indeksinin güncellenmesi zaman alabileceğinden süreç izlenir.
5. Aynı verinin başka kopyalarının bulunup bulunmadığı yetkili kapsamda araştırılır.

Arama sonucundan kaldırma talebi **sunucu üzerindeki gerçek erişim açığını kapatmaz**.

---

## X. Sonuç ve kaynaklar

### 32. Sonuç: Arama sorgusu değil, kanıt zinciri

Google Dorking'in temelinde yalnızca çeşitli operatörleri ezberlemek değil, **arama motorunun bilgi toplama biçimini, sorgunun hangi sonuçları elemiş olabileceğini ve elde edilen gözlemin kanıt gücünü** anlamak bulunur. Googlebot'un gördüğü URL ile Google indeksindeki kayıt, arama sonuçlarında gösterilen açıklama ile kaynak sunucunun gerçek yanıtı ve bir dosyanın yayımlanması ile yetkili erişim arasında fark vardır.

Bu yüzden araştırma boyunca üç soruyu korumak gerekir: **Tam olarak ne gördüm? Bundan hangi sonuca güvenle ulaşabilirim? Hangi noktada ek doğrulama ve açık yetki gerekir?** Yalnızca kendi sistemlerimizde veya izinli laboratuvarlarda yaptığımız testlerde bu ayrımı gözetmek, daha güvenilir bir OSINT raporuna ve daha doğru bir güvenlik değerlendirmesine dönüşür.

### 33. Kaynaklar ve güncellik

Yazıda ele alınan crawler davranışları, indeksleme kuralları ve arama operatörleri için öncelikle resmî dokümantasyon kullanılmıştır. Özellikle tarihsel operatörlerin desteği zaman içinde değişebilir.

**Google Search Central**

- [Aramanın işleyişi](https://developers.google.com/search/docs/fundamentals/how-search-works)
- [Crawling ve indexing](https://developers.google.com/search/docs/crawling-indexing)
- [robots.txt giriş](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
- [robots.txt kurallarının yorumlanması](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec)
- [Sitemap oluşturma](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [noindex ve robots meta](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)
- [Site içeriklerini kontrol etme](https://developers.google.com/search/docs/crawling-indexing/control-what-you-share)
- [Search Central güncellemeleri / `cache:` kaldırılması](https://developers.google.com/search/updates)

**Google Search Help ve analiz araçları**

- [Google aramasını operatörlerle daraltma](https://support.google.com/websearch/answer/2466433)
- [PageSpeed Insights](https://pagespeed.web.dev/)
- [PSI hakkında](https://developers.google.com/speed/docs/insights/v5/about)
- [Search Console URL Inspection](https://support.google.com/webmasters/answer/9012289)
- [Search Console kaldırma araçları](https://support.google.com/webmasters/answer/9689846)

**OSINT / Siber Güvenlik**

- [Exploit Database — Google Hacking Database](https://www.exploit-db.com/google-hacking-database)
- [Exploit Database GHDB açıklaması](https://www.exploit-db.com/faq)
- [OWASP](https://owasp.org/)

**Son gözden geçirme:** 2 Aralık 2026. Google arama operatörlerinin destek ve davranışları değişebileceğinden, kritik kullanım öncesinde güncel resmî belgelere başvurulmalıdır.
