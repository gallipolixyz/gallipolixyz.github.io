# Gobuster ve DIRB: Web İçerik Keşfinden HTTP Yanıt Analizine

![Gobuster ile web içerik keşfi — kapak görseli](/blogs/img/gobuster-dirb-web-icerik-kesfi/00-kapak.webp)

Bir web sitesini ziyaret ettiğimizde karşımıza çıkan sayfalar, o uygulamanın sunduğu bütün içerikleri temsil eder mi? Ana sayfada bağlantısı bulunmayan bir dizine erişilebilir mi? Bir web sunucusundan `403 Forbidden` yanıtı almak, gerçekten gizli bir kaynak keşfettiğimiz anlamına gelir mi?

Web güvenliği araştırmalarında bu soruların yanıtlarını bulmak için kullanılan yöntemlerden biri **Web Content Discovery (Web İçerik Keşfi)** olarak adlandırılır.

Web içerik keşfi, bir web sunucusunun veya uygulamasının sunduğu URL yollarını, dosyaları ve diğer kaynakları sistematik biçimde araştırma sürecidir. Bu işlemler için kullanılan araçlar arasında **Gobuster** ve **DIRB** önemli bir yere sahiptir.

Ancak bu araçları etkili kullanmak yalnızca terminalde birkaç komut çalıştırmaktan ibaret değildir. HTTP protokolünü, URL yapısını, wordlist mantığını ve sunucudan dönen yanıtların nasıl yorumlanacağını anlamak gerekir.

Örneğin Gobuster ile `/admin/` yolunu keşfetmek, uygulamada bir yönetici hesabına erişilebileceğini göstermez. Benzer şekilde bir URL'nin `200 OK` yanıtı döndürmesi, ilgili adreste ayrı bir kaynak bulunduğunu her zaman kanıtlamaz.

Bu yazıda önce web içerik keşfinin çalışma mantığını inceleyeceğiz. Ardından Gobuster ve DIRB'nin kullanımını, önemli parametrelerini, HTTP yanıtlarının analizini ve karşılaşılabilecek yanıltıcı sonuçları ele alacağız. Son bölümde ise **kendi bilgisayarımızda oluşturacağımız kontrollü bir web laboratuvarı** üzerinden öğrendiğimiz kavramları uygulayacağız.

> **Kapsam ve etik kullanım:** Gobuster ve DIRB, web sunucularına doğrudan HTTP istekleri gönderen aktif keşif araçlarıdır. Bu yazıdaki işlemler yalnızca kişisel sistemlerde, eğitim laboratuvarlarında ve açıkça test izni verilmiş ortamlarda uygulanmalıdır.

## İçindekiler

- **[I. Web İçerik Keşfinin Temelleri](#i-web-içerik-keşfinin-temelleri)**
  - [1. Web Content Discovery Nedir?](#1-web-content-discovery-nedir)
  - [2. Aktif ve Pasif Bilgi Toplama](#2-aktif-ve-pasif-bilgi-toplama)
  - [3. URL Yapısı ve Fiziksel Dizin Ayrımı](#3-url-yapısı-ve-fiziksel-dizin-ayrımı)
- **[II. Wordlist ve Keşif Mekanizması](#ii-wordlist-ve-keşif-mekanizması)**
  - [4. Wordlist Nedir?](#4-wordlist-nedir)
  - [5. Wordlist Seçimi Neden Önemlidir?](#5-wordlist-seçimi-neden-önemlidir)
- **[III. Gobuster ile Web İçerik Keşfi](#iii-gobuster-ile-web-içerik-keşfi)**
  - [6. Gobuster Nedir?](#6-gobuster-nedir)
  - [7. Temel Komut Yapısı ve Parametreler](#7-temel-komut-yapısı-ve-parametreler)
  - [8. Dosya Uzantıları ve Alt Dizin Keşfi](#8-dosya-uzantıları-ve-alt-dizin-keşfi)
  - [9. Tarama Yoğunluğu ve Sonuçların Kaydedilmesi](#9-tarama-yoğunluğu-ve-sonuçların-kaydedilmesi)
- **[IV. DIRB ve Araçların Karşılaştırılması](#iv-dirb-ve-araçların-karşılaştırılması)**
  - [10. DIRB Nedir ve Nasıl Kullanılır?](#10-dirb-nedir-ve-nasıl-kullanılır)
  - [11. Recursive Enumeration](#11-recursive-enumeration)
  - [12. Gobuster ve DIRB Arasındaki Farklar](#12-gobuster-ve-dirb-arasındaki-farklar)
- **[V. HTTP Yanıt Analizi](#v-http-yanıt-analizi)**
  - [13. HTTP Yanıtları Nasıl Okunur?](#13-http-yanıtları-nasıl-okunur)
  - [14. HTTP Durum Kodlarının Anlamları](#14-http-durum-kodlarının-anlamları)
  - [15. Redirect ve Location Başlığı](#15-redirect-ve-location-başlığı)
  - [16. Soft 404 ve Wildcard Davranışı](#16-soft-404-ve-wildcard-davranışı)
  - [17. Yanlış Pozitif ve Yanlış Negatif Sonuçlar](#17-yanlış-pozitif-ve-yanlış-negatif-sonuçlar)
- **[VI. Uygulamalı Web İçerik Keşfi Laboratuvarı](#vi-uygulamalı-web-içerik-keşfi-laboratuvarı)**
  - [18. Laboratuvar Ortamının Hazırlanması](#18-laboratuvar-ortamının-hazırlanması)
  - [19. Gobuster ile İlk Keşif](#19-gobuster-ile-ilk-keşif)
  - [20. HTTP Yanıtlarının Doğrulanması](#20-http-yanıtlarının-doğrulanması)
  - [21. DIRB ile Karşılaştırmalı Analiz](#21-dirb-ile-karşılaştırmalı-analiz)
- **[VII. Hata Analizi ve Savunma](#vii-hata-analizi-ve-savunma)**
  - [22. Sık Karşılaşılan Hatalar](#22-sık-karşılaşılan-hatalar)
  - [23. Web İçerik Keşfinin Güvenlik Açısından Değerlendirilmesi](#23-web-içerik-keşfinin-güvenlik-açısından-değerlendirilmesi)
- **[VIII. Sonuç ve Kaynaklar](#viii-sonuç-ve-kaynaklar)**
  - [24. Sonuç](#24-sonuç)
  - [Kaynaklar](#kaynaklar)

---

## I. Web İçerik Keşfinin Temelleri

### 1. Web Content Discovery Nedir?

Bir web sitesinin ana sayfasında genellikle kullanıcıların erişmesi istenen bağlantılar bulunur. Örneğin bir uygulamanın ana sayfasını ziyaret ettiğimizde aşağıdaki bağlantılarla karşılaşabiliriz:

```text
https://example.com/

Home
About
Contact
```

Ancak bu bağlantılar, uygulamanın sunduğu bütün kaynakları temsil etmek zorunda değildir. Sunucu aynı zamanda aşağıdaki URL yollarını da sunuyor olabilir:

```text
https://example.com/docs/
https://example.com/images/
https://example.com/downloads/
https://example.com/help/
```

Bu yollar kullanıcı arayüzünde gösterilmemelerine rağmen HTTP üzerinden erişilebilir durumda bulunabilir. **Web Content Discovery**, bu tür kaynakları araştırmak için kullanılan yöntemlerin genel adıdır.

Burada önemli bir ayrım vardır: Bir URL yolunun kullanıcı arayüzünde görünmemesi, onun güvenlik açığı olduğu anlamına gelmez. Örneğin `/docs/` adresi herkese açık olması amaçlanan bir dokümantasyon sayfası olabilir. Bununla birlikte erişim kontrolü gerektiren bir kaynağın yanlışlıkla herkese açık bırakılması güvenlik riski oluşturabilir. Bu iki durum birbirinden ayrılmalıdır.

#### 1.1. Content Discovery ve Vulnerability Discovery farkı

Web güvenliğinde içerik keşfi ile güvenlik açığı keşfi zaman zaman birbirine karıştırılmaktadır.

| Kavram | Amaç |
|---|---|
| Content Discovery | Web uygulamasındaki kaynakları belirlemek |
| Vulnerability Discovery | Potansiyel güvenlik zayıflıklarını araştırmak |
| Vulnerability Validation | Belirlenen zayıflığın gerçek etkisini doğrulamak |

Örneğin bir araç yardımıyla `/login/` sayfasını keşfettiğimizi düşünelim. Bu noktada yalnızca ilgili URL'nin bir HTTP yanıtı döndürdüğünü biliyoruz. Ancak giriş mekanizmasının güvenli olup olmadığı hakkında henüz yeterli bilgiye sahip değiliz. Dolayısıyla keşif sonucunu doğrudan doğrulanmış güvenlik açığı olarak değerlendiremeyiz.

### 2. Aktif ve Pasif Bilgi Toplama

Siber güvenlik araştırmalarında kullanılan bilgi toplama yöntemleri genel olarak **aktif ve pasif keşif** olmak üzere iki başlık altında incelenebilir.

**Pasif bilgi toplama (Passive Reconnaissance)**, araştırılan sisteme doğrudan keşif trafiği göndermeden mevcut kaynaklar üzerinden bilgi edinmeyi amaçlar. Arama motoru sonuçları, kamuya açık dokümantasyon, Certificate Transparency kayıtları ve internette yayımlanmış teknik bilgiler buna örnektir.

Daha önce ele aldığımız **[Google Dorking](https://gallipoli.xyz/blog/google-dorking-arama-motorlariyla-osint/)**, bu yaklaşımın örneklerinden biridir. Google Dorking sırasında arama motorunun sunduğu sonuçlar belirli operatörlerle incelenir.

**Aktif bilgi toplama (Active Reconnaissance)** ise araştırılan sisteme doğrudan ağ istekleri gönderilmesini içerir. Gobuster ve DIRB web sunucusuna belirli URL yolları için HTTP istekleri gönderdiğinden aktif keşif araçlarıdır.

| Özellik | Google Dorking | Gobuster ve DIRB |
|---|---|---|
| Temel çalışma alanı | Arama motoru sonuçları | Hedef web sunucusu |
| Yöntem | Arama operatörleri | Wordlist tabanlı HTTP istekleri |
| Hedefe doğrudan keşif isteği | Genellikle gönderilmez | Gönderilir |
| Araştırılan kaynaklar | Arama motorunun bildiği içerikler | Wordlist ile oluşturulan aday URL'ler |
| Önemli sınırlama | Arama motorunun sonuç kapsamı | Wordlist, sunucu davranışı ve yetkili test kapsamı |

Bu iki yöntem birbirinin doğrudan alternatifi değildir; farklı keşif aşamalarında birbirini tamamlayabilir. Ancak arama motorunda bir bilginin bulunması, o sistem üzerinde aktif güvenlik testi yapma yetkisi vermez.

### 3. URL Yapısı ve Fiziksel Dizin Ayrımı

Gobuster veya DIRB kullanmadan önce hedef URL'nin doğru belirlenmesi gerekir.

```text
https://lab.example:8443/docs/
```

| Bileşen | Değer | Açıklama |
|---|---|---|
| Scheme | `https` | Kullanılan protokol |
| Host | `lab.example` | Hedef alan adı |
| Port | `8443` | Bağlantı portu |
| Path | `/docs/` | İstenen kaynak yolu |

HTTP'nin varsayılan portu 80, HTTPS'nin varsayılan portu ise 443'tür; ancak farklı portlarda da web uygulamaları bulunabilir. Örneğin aşağıdaki temsili Nmap sonucunda iki HTTP servisi görünmektedir:

```text
PORT      STATE SERVICE
22/tcp    open  ssh
80/tcp    open  http
8080/tcp  open  http
```

80 ve 8080 numaralı portların aynı uygulamayı sunduğu varsayılamaz. Ayrıca aynı IP adresindeki farklı host adları, virtual host yapılandırmasına göre farklı içerikler döndürebilir.

#### 3.1. Her URL fiziksel bir dizin midir?

Hayır. Örneğin sunucudaki `/var/www/html/about.html` dosyası `/about.html` URL'sinden sunulabilir. Ancak modern uygulamalarda:

```text
https://example.com/products/123
```

adresi, aynı isimde fiziksel bir dizine değil uygulamanın yönlendirme mekanizmasına karşılık gelebilir.

```text
HTTP Request
     |
     v
Application Router
     |
     v
Controller / Handler
     |
     v
Database veya başka veri kaynağı
     |
     v
HTTP Response
```

Bu nedenle Gobuster çıktısında bir URL yolunun bulunması, sunucuda aynı isimde fiziksel klasör bulunduğunu kanıtlamaz.

---

## II. Wordlist ve Keşif Mekanizması

### 4. Wordlist Nedir?

Gobuster ve DIRB'nin temel çalışma mantığında **wordlist** bulunur. Wordlist, araştırılacak aday isimlerin satır satır yer aldığı metin dosyasıdır.

Örneğin bir web içerik keşfi listesinde şu değerler bulunabilir:

```text
docs
images
admin
backup
login
uploads
config
assets
robots.txt
sitemap.xml
```

Aşağıdaki fotoğraf, bu makale için Kali Linux terminalinde hazırlanan gerçek bir URL yolu aday listesini göstermektedir:

![Kali Linux terminalinde web-paths.txt içeriği — web URL yolu adaylarından oluşan wordlist](/blogs/img/gobuster-dirb-web-icerik-kesfi/01-web-paths-wordlist.webp)

*Şekil 2: Kali Linux terminalinde oluşturulmuş, Gobuster ve DIRB ile web içerik keşfinde kullanılabilecek URL yolu adaylarını içeren `web-paths.txt` dosyası.*

Araç, listeden okuduğu her adayı temel URL'ye ekleyerek HTTP isteği oluşturur. Temel adresin `http://127.0.0.1:8000/` olduğunu düşünelim:

```text
http://127.0.0.1:8000/docs
http://127.0.0.1:8000/images
http://127.0.0.1:8000/admin
http://127.0.0.1:8000/backup
```

Her URL için dönen HTTP yanıtları değerlendirilir. Örneğin:

```text
/docs      → 301
/images    → 403
/admin     → 200
/backup    → 404
```

Araç, yanıt filtrelerine göre bazı sonuçları listeler. Wordlist'te yer almayan bir URL'nin bu işlemle bulunması beklenmez; dolayısıyla **sonuç bulunmaması, sunucuda başka kaynak bulunmadığını göstermez**.

#### 4.1. Wordlist her zaman aynı amaçla mı kullanılır?

Hayır. Wordlist, farklı araç ve amaçlar için aday değerler içerebilir. Parola aday listeleri ile web URL yolu aday listeleri aynı şey değildir. Gobuster ve DIRB'de kullanılacak listenin `docs`, `images`, `admin`, `help` gibi olası URL parçaları veya dosya isimleri içermesi beklenir.

### 5. Wordlist Seçimi Neden Önemlidir?

Liste büyüdükçe araştırılabilecek aday sayısı artabilir; ancak daha fazla istek, daha uzun tarama ve sunucuda daha fazla yük anlamına gelir.

| Wordlist türü | Kullanım amacı |
|---|---|
| Küçük | Yaygın kaynakları az sayıda istekle araştırmak |
| Orta | Daha geniş aday kümesi |
| Büyük | Kapsamlı fakat daha yoğun keşif |
| Özel | Uygulamanın yapısıyla ilişkili adayları denemek |

Kali Linux üzerinde sık kullanılan listeler çoğunlukla `/usr/share/wordlists/` altında bulunur. Örneğin DIRB kurulumlarında sık görülen bir yol şudur:

```text
/usr/share/wordlists/dirb/common.txt
```

Dosyayı kontrol etmek için:

```bash
ls -lh /usr/share/wordlists/dirb/common.txt
head -n 10 /usr/share/wordlists/dirb/common.txt
wc -l /usr/share/wordlists/dirb/common.txt
```

Dosya adında `dirb` yazması, listenin yalnızca DIRB ile kullanılabileceği anlamına gelmez: Gobuster da bu tür düz metin listelerini kullanabilir. **Araç ile araçta kullanılan veri dosyası farklı şeylerdir.**

---

## III. Gobuster ile Web İçerik Keşfi

### 6. Gobuster Nedir?

Gobuster, Go programlama diliyle geliştirilmiş, farklı keşif modları olan bir araçtır. Web içerik keşfinin yanı sıra DNS ve virtual host araştırmaları gibi amaçlarla da kullanılabilir.

| Mod | Temel kullanım |
|---|---|
| `dir` | URL yolu ve dosya keşfi |
| `dns` | DNS isimlerinin araştırılması |
| `vhost` | Virtual host keşfi |
| `fuzz` | Belirlenen alanlara aday değerlerin uygulanması |

Bu yazıda **`dir` modu** üzerinde duracağız. Kali Linux üzerinde kurulum ve kontrol için:

```bash
sudo apt update
sudo apt install gobuster
command -v gobuster
gobuster version
gobuster dir --help
```

Bazı parametrelerin isimleri veya varsayılan davranışları sürüme göre değişebildiğinden, komutlar kullanılmadan önce kurulu sürümün yardım ekranı kontrol edilmelidir.

### 7. Temel Komut Yapısı ve Parametreler

Gobuster ile dizin ve dosya yolu keşfinin genel sözdizimi:

```bash
gobuster dir -u URL -w WORDLIST
```

| Parça | İşlev |
|---|---|
| `gobuster` | Aracı çalıştırır |
| `dir` | URL yolu keşfi modunu seçer |
| `-u` | Hedef URL'yi belirtir |
| `-w` | Wordlist dosyasını belirtir |

Yerel laboratuvar örneği:

```bash
gobuster dir \
  -u http://127.0.0.1:8000/ \
  -w paths.txt
```

Linux kabuğunda satır sonundaki `\` karakteri komutun sonraki satırda devam etmesini sağlar. Komut tek satırda da çalıştırılabilir:

```bash
gobuster dir -u http://127.0.0.1:8000/ -w paths.txt
```

#### 7.1. Gobuster çıktısı nasıl yorumlanır?

Aşağıdaki örnek çıktı temsilidir:

```text
/docs       (Status: 301) [Size: 182]
/about.html (Status: 200) [Size: 1480]
/images     (Status: 403) [Size: 153]
```

`Status`, HTTP yanıt kodunu; `Size`, aracın raporladığı yanıt boyutunu gösterir. `/docs` için `301` yanıtı, sunucunun isteği başka bir adrese yönlendirdiğine işaret edebilir. `/images` için `403` yanıtı, isteğin reddedildiğini belirtir. Bu sonuçlar henüz güvenlik açığı tespiti değildir.

#### 7.2. Önemli Gobuster parametreleri

| Parametre | Açıklama |
|---|---|
| `-u` | Hedef URL |
| `-w` | Wordlist |
| `-x` | Dosya uzantıları |
| `-t` | Eşzamanlı iş parçacığı sayısı |
| `-o` | Sonuç dosyası |
| `-q` | Daha sade çıktı |
| `-r` | HTTP yönlendirmelerini takip etme |
| `--timeout` | HTTP istek zaman aşımı |
| `--delay` | İstekler arasında bekleme |
| `--exclude-length` | Belirli yanıt uzunluklarını filtreleme |

Her parametre her komutta gerekli değildir. Özellikle yönlendirme ve filtreleme seçenekleri çıktının yorumunu değiştirebilir. Örneğin yanlış bir uzunluk filtresi anlamlı bir sonucu gizleyebilir.

### 8. Dosya Uzantıları ve Alt Dizin Keşfi

Web uygulamaları `/about.html`, `/documentation.txt` gibi uzantılı kaynaklar sunabilir. Gobuster'da `-x` ile adaylara uzantılar eklenebilir:

```bash
gobuster dir \
  -u http://127.0.0.1:8000/ \
  -w paths.txt \
  -x html,txt
```

Wordlist'te `about` bulunduğunda araç `/about`, `/about.html` ve `/about.txt` gibi adayları değerlendirebilir. 1.000 kelimelik bir listenin iki uzantıyla kullanılması yaklaşık 3.000 temel aday isteğe karşılık gelebilir; gerçek sayı ön kontroller ve yönlendirmeler nedeniyle değişebilir.

#### 8.1. Alt dizinleri araştırmak

Aşağıdaki yapıyı düşünelim:

```text
/
├── index.html
├── images/
└── docs/
    ├── guide.txt
    └── examples/
        └── sample.html
```

Kök dizinde yapılan bir tarama `/docs/` yolunu keşfedebilir; ancak bu, `/docs/` altındaki bütün kaynakların otomatik olarak araştırıldığı anlamına gelmez. Alt dizini başlangıç URL'si yaparak adaylar bu yol altında denenebilir:

```bash
gobuster dir \
  -u http://127.0.0.1:8000/docs/ \
  -w paths.txt \
  -x txt
```

Başlangıç URL'si değiştikçe oluşturulan aday adresler de değişir. Yeni bir alt dizini araştırmadan önce test kapsamının o yolu içerdiğinden emin olunmalıdır.

### 9. Tarama Yoğunluğu ve Sonuçların Kaydedilmesi

Gobuster'daki `-t` seçeneği eşzamanlı iş parçacığı sayısını belirler:

```bash
-t 2
```

Ancak iş parçacığı sayısı saniyedeki istek sayısıyla aynı şey değildir; sunucu yanıt süresi, ağ gecikmesi, bağlantı hataları, zaman aşımı ve bekleme ayarları gerçek hızı değiştirir. Yüksek eşzamanlılık gereksiz yük oluşturabileceği için yetki verilen hız sınırları gözetilmelidir.

Sonuçların dosyaya kaydedilmesi, manuel doğrulama ve karşılaştırmayı kolaylaştırır:

```bash
gobuster dir \
  -u http://127.0.0.1:8000/ \
  -w paths.txt \
  -t 2 \
  -o gobuster-results.txt
```

---

## IV. DIRB ve Araçların Karşılaştırılması

### 10. DIRB Nedir ve Nasıl Kullanılır?

DIRB, web sunucularında dosya ve URL yolu keşfi için kullanılan wordlist tabanlı araçlardan biridir. Gobuster ile amacı benzer olsa da komut yapısı, bazı seçenekleri ve recursive davranışı farklıdır.

Kali Linux'ta kurulumu ve kılavuz kontrolü:

```bash
sudo apt install dirb
command -v dirb
man dirb
```

DIRB'nin genel sözdizimi şöyledir:

```bash
dirb URL WORDLIST
```

Yerel laboratuvar örneği:

```bash
dirb http://127.0.0.1:8000/ paths.txt
```

Gobuster'da URL ve wordlist sırasıyla `-u` ve `-w` ile belirtilirken, DIRB'de doğrudan konumsal argümanlardır.

Aşağıdaki ekran görüntüsü Kali Linux üzerinde DIRB'nin bir test uygulaması için başlatılmasını göstermektedir:

![Kali Linux terminalinde DIRB komutunun çalıştırılması](/blogs/img/gobuster-dirb-web-icerik-kesfi/02-dirb-terminal.webp)

*Şekil 3: DIRB'nin laboratuvar hedefinde başlatılması. `URL_BASE` hedefi, `WORDLIST_FILES` ise kullanılan aday listesini gösterir. Görsel keşif sonuçlarını değil, taramanın başlangıcını göstermektedir.*

#### 10.1. Örnek DIRB çıktısı

Aşağıdaki çıktı temsilidir; makaledeki örnek `paths.txt` listesiyle uyumludur:

```text
URL_BASE: http://127.0.0.1:8000/
WORDLIST_FILES: paths.txt

---- Scanning URL ----

==> DIRECTORY: http://127.0.0.1:8000/docs/

+ http://127.0.0.1:8000/robots.txt
  (CODE:200|SIZE:33)
```

`DIRECTORY` ifadesi, aracın ilgili URL'yi dizin adayı olarak değerlendirdiğini gösterir; aynı isimde fiziksel klasör olduğunu tek başına kanıtlamaz. Farklı sürümler çıktıyı farklı biçimde gösterebilir.

### 11. Recursive Enumeration

**Recursive Enumeration**, keşfedilen dizinlerin altındaki URL adaylarının da araştırılmasıdır. Örneğin `/docs/` bulunduğunda bu yol altında `/examples/` gibi alt yollar denenebilir. Recursive çalışma istek sayısını artırabileceğinden kapsam ve yoğunluk dikkatli belirlenmelidir.

DIRB'de `-r` seçeneği recursive taramayı kapatır:

```bash
dirb http://127.0.0.1:8000/ paths.txt -r
```

Bu örnek özellikle iki aracın parametrelerinin karıştırılmaması gerektiğini gösterir.

### 12. Gobuster ve DIRB Arasındaki Farklar

| Özellik | Gobuster | DIRB |
|---|---|---|
| Temel kullanım | Web ve diğer keşif modları | Web içerik keşfi |
| URL belirtme | `-u` | Doğrudan |
| Wordlist belirtme | `-w` | Doğrudan |
| Uzantı belirtme | `-x` | `-X` |
| Sonuç kaydetme | `-o` | `-o` |
| Recursive araştırma | Alt URL'ler ayrıca araştırılabilir | Recursive tarama desteklenir |
| `-r` | Redirect takip etme | Recursive taramayı kapatma |

Gobuster, farklı keşif modları ve çıktı filtreleriyle esnek kullanım sağlar. DIRB ise klasik web içerik keşfi ve recursive araştırmayı incelemek için kullanılabilir. Her ikisinde de sonucun anlamlandırılması, aracın adından daha önemlidir.

---

## V. HTTP Yanıt Analizi

### 13. HTTP Yanıtları Nasıl Okunur?

Web içerik keşfi sırasında en önemli becerilerden biri sunucunun yanıtını yorumlamaktır. HTTP yanıtı yalnızca durum kodundan oluşmaz:

```http
HTTP/1.1 200 OK
Content-Type: text/html
Content-Length: 44

<html><body>Documentation page</body></html>
```

Bu örnek üç temel parçaya ayrılır: **Status Line** (yanıtın durumu), **Response Headers** (yanıtın başlıkları) ve **Response Body** (dönen içerik). `Content-Length` gövdenin bayt uzunluğudur; yukarıdaki örnekte 44 bayttır.

Yalnızca duruma bakmak yerine yanıt gövdesi, boyut ve yönlendirmeler de değerlendirilmelidir.

### 14. HTTP Durum Kodlarının Anlamları

| Kod | Anlamı | Değerlendirme |
|---|---|---|
| `200` | OK | Başarılı yanıt; içerik ayrıca incelenmeli |
| `301` | Moved Permanently | Kalıcı yönlendirme |
| `302` | Found | Geçici yönlendirme |
| `401` | Unauthorized | Kimlik doğrulama gereksinimi |
| `403` | Forbidden | İstek yerine getirilmiyor |
| `404` | Not Found | Kaynak bulunamadı veya varlığı açıklanmıyor |
| `429` | Too Many Requests | İstek sınırlaması |
| `500` | Internal Server Error | Sunucu tarafında hata |

Örneğin:

```text
/docs       → 301
/about.html → 200
/private    → 403
/notfound   → 404
```

Özellikle `403`, tek başına gizli bir klasörün bulunduğunu kanıtlamaz. Aynı şekilde `200`, uygulamanın beklenen içeriği döndürdüğünü garanti etmez. Bunlar **araştırma ipuçlarıdır**.

### 15. Redirect ve Location Başlığı

Bir HTTP yönlendirmesi örneği:

```http
HTTP/1.1 301 Moved Permanently
Location: /docs/
```

Burada `Location` başlığı, istemcinin yönlendirilmesi gereken adresi bildirir:

```text
/docs
   |
   | 301
   v
/docs/
   |
   | 200
   v
HTML Document
```

Yerel test sunucusunda ilk yanıtı incelemek için:

```bash
curl -i http://127.0.0.1:8000/docs
```

Yönlendirmeyi izlemek için:

```bash
curl -L http://127.0.0.1:8000/docs
```

kullanılabilir. Yönlendirme hedefi test kapsamı dışındaysa otomatik olarak araştırılmamalıdır.

### 16. Soft 404 ve Wildcard Davranışı

Web keşfi sırasında yanıltıcı sonuçlara yol açabilen bir durum **Soft 404** davranışıdır.

Normalde bulunmayan bir kaynak için:

```http
HTTP/1.1 404 Not Found

Page not found
```

beklenebilir. Ancak bazı uygulamalar aynı hata mesajıyla `200 OK` döndürür:

```http
HTTP/1.1 200 OK

Page not found
```

İkinci durumda HTTP düzeyinde istek başarılı görünse de gövde, sayfanın bulunamadığını söylemektedir. Çok sayıda adayın `200` dönmesi, aracın hepsini anlamlı kaynak gibi raporlamasına neden olabilir.

#### 16.1. Yanıltıcı sonuçları ayırt etmek

Böyle bir durumda yanıt gövdesini, sayfa başlığını, yönlendirmeyi ve yanıt uzunluğunu karşılaştırmak gerekir. Örneğin bilinçli olarak var olmayan bir URL isteği, genel yanıt davranışına ilişkin kontrol görevi görebilir.

#### 16.2. Wildcard ve Catch-all nedir?

Bazı uygulamalar çok sayıda URL'yi tek bir varsayılan sayfayla karşılar:

```text
/docs        → Documentation
/about       → About
Diğer yollar → Default Application Page
```

Özellikle Single Page Application (SPA) mimarisinde farklı URL'ler için aynı HTML başlangıç belgesi sunulabilir. Bu davranış her URL'nin ayrı dosya veya sayfa olduğunu göstermez. Gobuster'ın bazı sürümleri tarama öncesi rastgele URL'lerle bu tip yanıtları kontrol edebilir; çıkan uyarı görmezden gelinmemelidir.

#### 16.3. Yanıt uzunluğu neden önemlidir?

```text
/docs           (Status: 200) [Size: 1840]
/not-real-a     (Status: 200) [Size: 950]
/not-real-b     (Status: 200) [Size: 950]
```

Son iki yanıtın eşit boyutta olması, aynı varsayılan sayfanın döndürüldüğüne işaret edebilir. Ancak eşit uzunluk, eşit içerik anlamına gelmez. `--exclude-length` gibi filtreler dikkatli kullanılmalıdır; yanlış filtre gerçek kaynakları da gizleyebilir.

### 17. Yanlış Pozitif ve Yanlış Negatif Sonuçlar

**False Positive (Yanlış Pozitif):** Gerçekte anlamlı kaynak bulunmadığı hâlde URL'nin bulgu adayı görünmesidir. Örneğin olmayan iki yolun da aynı hata sayfasıyla `200` dönmesi.

**False Negative (Yanlış Negatif):** Var olan bir kaynağın araştırma sonucunda görünmemesidir. Yanlış URL veya port, uygun olmayan wordlist, filtreleme, bağlantı sorunları ya da beklenmeyen HTTP davranışı buna neden olabilir.

Bu nedenle otomatik çıktıların **manuel doğrulamayla** desteklenmesi gerekir.

---

## VI. Uygulamalı Web İçerik Keşfi Laboratuvarı

Artık kavramları kendi bilgisayarımızda çalışan kontrollü bir web uygulamasında gözlemleyelim. Amacımız yalnızca komut çalıştırmak değil, her sonucun neden oluştuğunu anlamaktır. Örnekler `127.0.0.1` adresini kullanır; üçüncü taraf sistemleri hedeflemez.

### 18. Laboratuvar Ortamının Hazırlanması

Linux terminalinde çalışma dizinlerini oluşturalım:

```bash
mkdir -p ~/web-discovery-lab/site/docs
mkdir -p ~/web-discovery-lab/site/images
mkdir -p ~/web-discovery-lab/results
```

#### 18.1. Örnek sayfaları oluşturalım

Ana sayfa:

```bash
printf '<h1>Local Web Discovery Lab</h1>\n' \
  > ~/web-discovery-lab/site/index.html
```

Dokümantasyon dosyası:

```bash
printf 'This is a test document.\n' \
  > ~/web-discovery-lab/site/docs/guide.txt
```

Başka bir HTML sayfası:

```bash
printf '<h1>About this test application</h1>\n' \
  > ~/web-discovery-lab/site/about.html
```

`robots.txt` dosyası:

```bash
printf 'User-agent: *\nDisallow: /images/\n' \
  > ~/web-discovery-lab/site/robots.txt
```

Artık yapımız şu şekildedir:

```text
web-discovery-lab/
├── site/
│   ├── index.html
│   ├── about.html
│   ├── robots.txt
│   ├── docs/
│   │   └── guide.txt
│   └── images/
└── results/
```

#### 18.2. Wordlist oluşturalım

Test ortamında aranacak adayları içeren `paths.txt` dosyasını hazırlayalım:

```bash
cd ~/web-discovery-lab
printf '%s\n' docs images about guide robots.txt nonexistent > paths.txt
cat paths.txt
```

Bu liste altı aday içermektedir. Makaledeki gerçek terminal fotoğrafında gösterilen `web-paths.txt` ise daha geniş bir örnek listedir; laboratuvarda sonuçları daha kolay yorumlamak için bu küçük `paths.txt` listesini kullanıyoruz.

#### 18.3. Python HTTP sunucusunu başlatalım

```bash
python3 -m http.server 8000 \
  --bind 127.0.0.1 \
  --directory "$HOME/web-discovery-lab/site"
```

| Parametre | Açıklama |
|---|---|
| `python3` | Python yorumlayıcısı |
| `-m http.server` | Basit HTTP sunucusu modülü |
| `8000` | Dinlenecek port |
| `--bind 127.0.0.1` | Yalnızca yerel bağlantılarda dinler |
| `--directory` | Sunulacak dosyaların klasörü |

Sunucu çalışırken **başka bir terminalde** şu kontrolü yapabiliriz:

```bash
curl -i http://127.0.0.1:8000/
```

Beklenen sonuç `200 OK` ve oluşturduğumuz ana sayfanın içeriğidir.

### 19. Gobuster ile İlk Keşif

İkinci terminalde:

```bash
cd ~/web-discovery-lab
gobuster dir \
  -u http://127.0.0.1:8000/ \
  -w paths.txt \
  -t 2
```

kullanalım. Sürüme göre biçimi değişebilmekle birlikte olası sonuçlar şunlardır:

```text
/docs       (Status: 301)
/images     (Status: 301)
/robots.txt (Status: 200)
```

#### 19.1. `/docs` neden 301 döndürdü?

Python'un basit HTTP sunucusu dizin adresini sonuna `/` ekleyerek yönlendirebilir:

```text
/docs  → 301 → /docs/
```

Bu yanıt `/docs` yolunun aynı isimde fiziksel bir klasöre karşılık geldiği bu **özel test ortamında** beklenir; her web uygulaması aynı şekilde çalışmak zorunda değildir.

#### 19.2. `/images` neden 301 döndürdü?

Laboratuvarda `images` adında boş bir dizin oluşturduk. Sunucu, içinde dosya olmasa da dizin yolunu sonuna `/` eklenmiş adrese yönlendirebilir. Bu sonuç, dizinde hassas dosyalar bulunduğunu göstermez.

#### 19.3. `/about.html` neden ilk taramada görünmedi?

Gerçek dosyamız `about.html` iken wordlist'te `about` bulunuyor. İlk taramada uzantı belirtmediğimiz için dosya adı denenmemiş olabilir. Şimdi uzantı ekleyelim:

```bash
gobuster dir \
  -u http://127.0.0.1:8000/ \
  -w paths.txt \
  -x html,txt \
  -t 2
```

Artık `/about.html` için `200` yanıtı beklenebilir. Bu fark, **wordlist içeriği ve uzantı seçeneklerinin** keşif sonucunu nasıl etkilediğini gösterir.

#### 19.4. Alt dizindeki dosyayı bulalım

Başlangıç URL'sini `/docs/` ile değiştirelim:

```bash
gobuster dir \
  -u http://127.0.0.1:8000/docs/ \
  -w paths.txt \
  -x txt \
  -t 2
```

Wordlist'te `guide` bulunduğu için `/guide.txt` adayının değerlendirilmesi beklenir. Tam adres:

```text
http://127.0.0.1:8000/docs/guide.txt
```

olacaktır. Böylece kök dizin taramasıyla alt yol taraması arasındaki farkı gözlemleriz.

### 20. HTTP Yanıtlarının Doğrulanması

#### 20.1. Yönlendirme davranışını inceleyelim

```bash
curl -i http://127.0.0.1:8000/docs
```

Yanıtta aşağıdakine benzer başlıklar görülebilir:

```http
HTTP/1.0 301 Moved Permanently
Location: /docs/
```

Böylece Gobuster'ın gördüğü `301` kodunun sebebini doğrulamış oluruz.

#### 20.2. Directory Listing davranışını inceleyelim

```bash
curl http://127.0.0.1:8000/docs/
```

`docs` altında `index.html` bulunmadığından Python'un basit sunucusu dizin listeleme sayfası gösterebilir. Örneğin `guide.txt` bağlantısı görünür. **Directory Listing**, kendi başına güvenlik açığı değildir; sunulan içeriğin niteliği ve erişim gereksinimi önemlidir.

#### 20.3. robots.txt dosyasını inceleyelim

```bash
curl http://127.0.0.1:8000/robots.txt
```

Beklenen içerik:

```text
User-agent: *
Disallow: /images/
```

Bu yönerge, kurallara uyan botlara `/images/` yolunun taranmaması gerektiğini bildirir. Ancak HTTP erişimini engelleyen bir yetkilendirme mekanizması değildir. Daha ayrıntılı açıklama için **[Google Dorking yazımızdaki robots.txt bölümüne](https://gallipoli.xyz/blog/google-dorking-arama-motorlariyla-osint/)** bakılabilir.

### 21. DIRB ile Karşılaştırmalı Analiz

Aynı test uygulamasını DIRB ile, recursive araştırmayı kapatarak inceleyelim:

```bash
dirb http://127.0.0.1:8000/ paths.txt -r
```

Çıktıdaki bulunan URL'leri, kodları, boyutları ve dizin gösterimini Gobuster ile karşılaştırabiliriz. Araçların varsayılan davranışları aynı olmayabileceği için farklı görünen sonuçlar otomatik olarak çelişki anlamına gelmez.

#### 21.1. Sonuçları dosyaya kaydetmek

Gobuster:

```bash
gobuster dir \
  -u http://127.0.0.1:8000/ \
  -w paths.txt \
  -t 2 \
  -o results/gobuster-root.txt
```

DIRB:

```bash
dirb http://127.0.0.1:8000/ paths.txt -r -o results/dirb-root.txt
```

Dosyaları kontrol edelim:

```bash
ls -lh results/
```

Sunucuyu çalıştıran terminalde `Ctrl+C` ile laboratuvarı durdurabiliriz.

#### 21.2. Bu laboratuvarda öğrendiklerimiz

Bu uygulama; wordlist seçiminin, uzantıların ve başlangıç URL'sinin sonuçları nasıl değiştirdiğini; `301` yönlendirmesinin nasıl ortaya çıktığını; Directory Listing'in nasıl görüntülendiğini; Gobuster ve DIRB çıktılarının nasıl karşılaştırılacağını ve yanıtların neden ayrıca doğrulanması gerektiğini göstermiş oldu.

---

## VII. Hata Analizi ve Savunma

### 22. Sık Karşılaşılan Hatalar

Araçların oluşturduğu problemler her zaman Gobuster veya DIRB'den kaynaklanmaz. Hedef adres, ağ bağlantısı, port ve dosya yolu gibi unsurlar da kontrol edilmelidir.

#### 22.1. Command Not Found

```text
gobuster: command not found
```

Aracın kurulu olmadığını veya PATH içinde bulunmadığını gösterebilir. Kontrol için:

```bash
command -v gobuster
```

#### 22.2. Wordlist Not Found

```text
No such file or directory
```

Dosya yanlış yerde olabilir. Çalışma dizinini ve dosya yolunu kontrol edin:

```bash
pwd
ls -lh
ls -lh /usr/share/wordlists/dirb/common.txt
```

#### 22.3. Connection Refused

Yanlış port, çalışmayan servis veya farklı bir dinleme adresinden kaynaklanabilir. Yerel sistemde dinleyen servisleri görmek için:

```bash
ss -ltnp
```

#### 22.4. Connection Timed Out

Bağlantının ya da yanıtın belirlenen süre içinde tamamlanamadığını gösterir. Ağ bağlantısı, VPN, güvenlik duvarı, doğru protokol ve sunucu yanıt süresi incelenmelidir. Zaman aşımı değerini rastgele artırmak yerine nedeni araştırmak gerekir.

#### 22.5. Wildcard uyarısı

Bulunmayan URL'ler beklenmedik biçimde `200` gibi sonuçlar dönüyorsa, sunucunun Soft 404 veya Catch-all davranışı gösterip göstermediği kontrol edilmelidir. Uyarıyı doğrudan kapatmak yerine yanıtlar karşılaştırılmalıdır.

#### 22.6. Tarama hiçbir sonuç vermiyorsa

Sistematik biçimde şu sorular değerlendirilmelidir: URL, port ve protokol doğru mu? Wordlist var mı? Başlangıç yolu doğru mu? Sonuç filtreleri geçerli yanıtları gizliyor olabilir mi? Sunucunun genel yanıt davranışı nasıl?

### 23. Web İçerik Keşfinin Güvenlik Açısından Değerlendirilmesi

Bir URL'nin `200 OK` döndürmesi tek başına güvenlik açığı değildir. Güvenlik etkisi değerlendirilirken kaynağın amacı, herkese açık olması gerekip gerekmediği, kimlik doğrulama ve yetkilendirme ihtiyacı, veri hassasiyeti ve doğrulanabilir erişim etkisi incelenmelidir.

Örneğin `/docs/` yolundaki herkese açık teknik belge normal olabilir. Ancak özel kalması gereken belgeler doğru yetkilendirme olmadan sunuluyorsa bu farklı değerlendirilir.

#### 23.1. Security Through Obscurity

Bir sayfanın adresini tahmin edilmesi zor bir isimle değiştirmek güvenliği tek başına sağlamaz:

```text
/very-unusual-private-page/
```

Kaynağa erişim yalnızca URL'nin bilinmemesine dayanıyorsa sunucu tarafında gerekli yetkilendirme kontrolleri eksik olabilir. **Gizlilik, erişim kontrolünün yerine geçmez.**

#### 23.2. Savunma açısından önlemler

- **Erişim kontrolü:** Hassas sayfalara yalnızca yetkili kullanıcılar ulaşabilmelidir.
- **Directory Listing:** Gerekli olmayan otomatik listeleme kapatılmalıdır.
- **Dosya yönetimi:** Yapılandırma, yedek ve özel belgeler gereksiz yere web üzerinden sunulmamalıdır.
- **Hata mesajları:** İç sistem ayrıntıları gereksiz yere açıklanmamalıdır.
- **İstek sınırlama:** Uygun rate limiting ve izleme mekanizmaları kullanılmalıdır.
- **Log analizi:** Beklenmeyen istek davranışları incelenmelidir.

Ancak çok sayıda URL isteği tek başına kötü niyet göstergesi değildir; yetkili güvenlik testleri ve normal tarayıcı botları da benzer trafik oluşturabilir. Bağlam gözetilmelidir.

---

## VIII. Sonuç ve Kaynaklar

### 24. Sonuç

Gobuster ve DIRB, web uygulamalarında URL yolu ve dosya keşfi gerçekleştirmek için kullanılan araçlardır. Ancak etkili bir web güvenliği araştırması yalnızca bu araçları çalıştırmaktan ibaret değildir.

Öncelikle doğru web servisinin belirlenmesi; ardından uygun wordlist seçimi, parametrelerin anlaşılması ve HTTP yanıtlarının yorumlanması gerekir. `200 OK`, `301 Moved Permanently` ve `403 Forbidden` gibi durum kodları, Soft 404, Catch-all Route veya yanlış filtreleme nedeniyle yanıltıcı olabilir. Bu nedenle otomatik sonuçların manuel olarak doğrulanması önemlidir.

Oluşturduğumuz yerel laboratuvarda temel URL'nin, wordlist'in ve uzantıların keşif sonuçlarını nasıl değiştirdiğini gözlemledik. Google Dorking ile arama motorlarının sunduğu sonuçları incelerken, Gobuster ve DIRB ile **izin verilmiş web uygulamalarına doğrudan HTTP istekleri göndererek** farklı bir keşif yaklaşımını ele aldık.

**Güvenilir bir teknik sonuca ulaşmak, yalnızca bilgi toplamayı değil; elde edilen bilgileri doğru yorumlamayı ve doğrulamayı gerektirir.**

Web güvenliğinde önemli olan yalnızca URL bulmak değil, URL'nin ne sunduğunu, nasıl çalıştığını ve güvenlik açısından ne anlama geldiğini anlayabilmektir.

## Kaynaklar

**Gobuster**

- [Gobuster — Resmî GitHub Deposu](https://github.com/OJ/gobuster)
- [Gobuster — Kali Linux Tools](https://www.kali.org/tools/gobuster/)

**DIRB**

- [DIRB — Kali Linux Tools](https://www.kali.org/tools/dirb/)

**HTTP ve Web Temelleri**

- [RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN — HTTP Response Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)

**Web Güvenliği**

- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [RFC 9309 — Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html)

**Diğer Teknik Kaynaklar**

- [curl — Resmî Dokümantasyon](https://curl.se/docs/manpage.html)
- [Python — http.server](https://docs.python.org/3/library/http.server.html)

---

**Yazar:** Yusuf Sercan İşci  
**Konu:** Web Security · Content Discovery · Gobuster · DIRB  
**Kapsam:** Web içerik keşfi, HTTP yanıt analizi, manuel doğrulama ve kontrollü laboratuvar uygulamaları.
