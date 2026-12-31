# ARTEX: Yapay Zekâ Ajanları Siber Saldırıları Nasıl Değiştiriyor?

> “Bir gelişme var mı?”

Saldırıyı yöneten operatör genellikle akşamları bir alan adı (domain) listesi veriyor, amacını yazıp işi Ai ajanlarına bırakıyordu. Ertesi sabah bu kısa soruyla geri dönüyordu. Gelen yanıta göre yeni bilgiler paylaşıyor, ajanlara yön veriyordu.

CrowdStrike’a göre Çin bağlantılı VAPOR PANDA tehdit grubunun bu operasyonunu tek bir kişi yönetmiş olabilir. Kayıtlarda operatörün yaklaşık **200 kısa talimatı** vardı. Ajanlar ise 9.068 oturumda dil modellerine en az **357.953 kez** başvurmuştu.

Gece boyunca çalışan yazılımın adı **ARTEX**. Güvenlik ekiplerinin izinli sızma testleri için geliştirilen bu açık kaynaklı sistemde birden fazla ajan aynı anda çalışabiliyor. Her ajan kendisine verilen iş için gereken araçları çalıştıran, sonuçları bir dil modeli yardımıyla yorumlayan bir yazılım.

MITRE bu tür sistemleri *Agentic Offensive Framework* (AOF) adıyla sınıflandırıyor. Operatör neye ulaşmak istediğini söylüyor. Hangi işlerin yapılacağına ve sonuçlara göre planın nasıl değişeceğine büyük ölçüde ajanlar karar veriyor.

![ARTEX panelinde tamamlanan, duraklatılan ve süren görevler](/blogs/img/artex/yayin-media/image1.png)

Kaynak: Check Point Research

Panelde her satır bir görevi gösteriyor. Bir satır, farklı ajanların yürüttüğü çok sayıda küçük işi kapsayabiliyor. VAPOR PANDA’nın kullandığı sistemde bir ajan payına düşen işi genellikle **12 dakikada** bitiriyordu. Aynı kuruma yönelik operasyon ise günlerce sürebiliyordu.

## ARTEX’in mimarisi

On iki dakikalık bir işi günler süren bir operasyona bağlayan şey, ajanların ortak hafızası. Bir ajan oturumunu kapattığında buldukları onunla birlikte kaybolmuyor.

Google ve Mandiant, ARTEX’te altı uzmanlaşmış alt ajan tanımlıyor. Aşağıdaki şema Microsoft’un anlattığı dört temel işlevi gösteriyor. Operatörün talimatı ana ajan üzerinden iletiliyor. **Hedef modeli** istenen sonucu ayrı ayrı doğrulanabilecek hedeflere bölüyor. **Planlayıcı ajan** bunları kısa iş emirlerine dönüştürüyor. ARTEX her birine *intent (niyet)* adını veriyor.

![Planlayıcı, görev ajanları ve ortak bilgi grafiği arasındaki bilgi akışı](/blogs/img/artex/yayin-media/image2.png)

Bir **görev ajanı** iş emrini alıp araçları çalıştırıyor. Örneğin bir uygulamada güvenlik açığı bulduğunda, açığın hangi uygulamada görüldüğünü ve uygulamanın hangi sunucuda çalıştığını kaydediyor. Sunucu, uygulama ve bulgu arasındaki bu bağlantı ortak *bilgi grafiğinin* bir parçası.

Yeni bir kayıt geldiğinde planlayıcı öncelikleri tekrar belirliyor. Bu sırada başka bir ajan aynı uygulamayı ele alırsa önceki çalışmayı görebiliyor. CrowdStrike, VAPOR PANDA vakasında yeni ajanların önceki oturumlardaki işlem geçmişine başvurduğunu gördü.

Hedefe ulaşıldığında, süre bittiğinde ya da adım sınırı dolduğunda **raporlama ajanı** bulguları ve bunları destekleyen kanıtları bir araya getiriyor.

### Panelin arkasında ne var?

Operatör, görevleri Next.js ile hazırlanmış web panelinden izliyor. Go dilinde yazılmış bir servis işleri ajanlar arasında dağıtıyor. PostgreSQL veri tabanı ise operatörün talimatlarından ajanların raporlarına kadar çalışma boyunca oluşan kayıtları saklıyor.

## ARTEX hangi araçları kullanıyor?

ARTEX bir web sayfasını incelerken görev ajanı tarayıcıyı yönetiyor, dil modeli de sayfadan gelen bilgileri yorumluyor. Microsoft’un 25 Kasım tarihli incelemesine göre ARTEX ile birlikte gelen araçlar ve işlevleri şöyle.

| **Araç** | **Ne işe yarıyor?** |
|----|----|
| **Playwright ve Chromium** | Chromium web sayfasını açar. Playwright tarayıcıdaki işlemleri otomatikleştirir. |
| **curl ve wget** | curl bir web hizmetine istek gönderir ve yanıtı gösterir. wget dosya indirir. |
| **whois ve dig** | whois alan adı kayıtlarını gösterir. dig, bir alan adının hangi IP adresine karşılık geldiği gibi DNS bilgilerini sorgular. |
| **Nmap, nc ve telnet** | Nmap ağdaki sistem ve hizmetleri tanımlar. Netcat (nc) ve telnet ağ bağlantısı kuran araçlardır. |
| **Git ve ripgrep** | Git bir yazılım projesinin değişiklik geçmişini gösterir. ripgrep dosyalar içinde metin arar. |
| **jq** | Uygulamaların veri alışverişinde kullandığı JSON biçimindeki yanıtları işler. |
| **Node.js ve Python 3** | JavaScript ve Python ile yazılmış programları çalıştırır. |

ARTEX ile birlikte gelen araçlar ve işlevleri

### Ajanlar kendi programlarını da yazıyor

Microsoft’un sonradan eklenen araçlara verdiği örnekler arasında güvenlik açıklarını incelemek için kullanılan sqlmap ve Nuclei de var. CrowdStrike’ın incelediği bazı VAPOR PANDA oturumlarında ise bu iki araca neredeyse hiç rastlanmadı.

Aynı kayıtlarda ajanların yazdığı **yaklaşık 5.900 Python betiği** vardı. Sadece tanıdık program adlarını arayan bir güvenlik ekibi bu küçük programları gözden kaçırabilir. Sunucuda hangi dosyaların oluşturulduğu ve hangi işlemlerin çalıştığı da bu yüzden önemli.

### Bir görevde birden fazla dil modeli

VAPOR PANDA’nın görev ajanları DeepSeek kullanıyordu. Planlayıcılar ayrıca abonelikle erişilen ikinci bir modelden yararlanıyordu. Otomatik geçiş açıksa bir sağlayıcının kotası dolduğunda ARTEX başka bir modelle devam edebiliyor. Böyle bir görevin izleri birden fazla sağlayıcının kayıtlarına dağılabiliyor.

## ARTEX’in yetenekleri ve sınırları

Bir kurumda **1.300’ü aşkın kullanıcıya** deneme e-postası gitti. Gönderen, kurumun zaten kullandığı bir uygulamaydı. Google ve Mandiant’ın incelediği olayda ARTEX, uygulamanın kendi bildirim işlevini kullanmıştı. Ajanlar bir çalışanın kaydını da değiştirmiş, veri tabanına notlar ekleyip silmişti.

### Bir web uygulamasında neler yapabiliyor?

Ekrandaki bir düğmeye bastığınızda uygulama başka bir yazılımdan bilgi isteyebilir ya da ona bir işlem yaptırabilir. Bu iletişimi sağlayan arayüze **API** deniyor. ARTEX, tarayıcıda açtığı sayfanın hangi hizmetlerle konuştuğunu ve hangi yanıtları aldığını inceleyebiliyor.

Microsoft’a göre ARTEX özellikle web uygulamalarındaki dosya yükleme hatalarını, kimlik doğrulama sorunlarını ve kayıt düzeyindeki yetki açıklarını araştırıyor. Örneğin bir müşteri kendi hesabına giriş yaptıktan sonra başka bir müşterinin başvurusunu da görebiliyorsa burada bir yetkilendirme sorunu var.

### Paralel çalışan ajanlar

Ajanlar aynı anda farklı kuruluşlar üzerinde çalışabiliyor. Bir işlem hata verdiğinde ilgili ajan yanıtı değerlendirip yeniden deneyebiliyor. Bu sırada diğerleri çalışmayı sürdürüyor.

Bazen iki ajan birbirinin işini de bozabiliyor. Mandiant’ın incelediği bir web sunucusunda tek bir işlem dizisi **240 kayıt** bıraktı. Araştırmacılar bazı hataların, aynı hedefle uğraşan ajanların birbirlerinin değişikliklerinin üzerine yazmasından kaynaklandığını düşünüyor.

### Kurum ağında ve bulutta

Google ve Mandiant’ın incelediği bazı olaylarda operatörler ajanlara geçerli bir hesap vermişti. Ajanlar ağdaki diğer sistemlere erişebildi ve yetkilerini genişletebildi. Örneğin Windows ağlarında kullanıcıları, bilgisayarları ve grupları yöneten Active Directory’de hangi hesapların ayrıcalıklı gruplara üye olduğunu belirleyebiliyorlardı.

Bulutta ise ajanlar uygulamaların hangi verilere erişebildiğini ve kullanıcı hesaplarına hangi izinlerin verildiğini inceleyebiliyor. Microsoft, Storm-0940 grubunun uygulamalara verilen izinleri kullanarak e-postalara eriştiğini ve verileri kurum dışına çıkardığını gördü.

Bir ajanın raporunda “başarılı” yazması bazen yanıltıcı olabiliyor. Check Point araştırmacıları, kripto para ödemelerini hedef alan bir operasyonda raporu cüzdanın işlem geçmişiyle karşılaştırdı.

## Cüzdana hiç gelmeyen para

**Dört gün, 400.791 mesaj, 230 bulgu.** Operatörün cüzdanında ise tek bir işlem bile yoktu. Ajanlar kripto para ödemelerinde kullanılan 292 alan adı üzerinde çalışmış, bazıları para çekmeye imkân veren açıklar bulduğunu bildirmişti.

Ajanlar, API’den gelen “başarılı” yanıtını paranın hesaba geçtiği şeklinde yorumlamıştı. Oysa cüzdanın bakiyesi sıfırdı. Aynı dört günde veri tabanlarının içeriği ve kişisel bilgiler açığa çıkmış, bir kripto para hizmetinin iOS uygulamalarını dağıtırken kullandığı bir dosya değiştirilmişti. Dosyanın sahipleri daha sonra özgün sürümü geri yükledi.

Microsoft’un 23 Aralık’ta aktardığı ayrı bir olayda ise ajan, operatörün ne demek istediğini yanlış anlamıştı. Operatör başka bir AOF olan CyberStrikeAI’dan para çekebileceğine “yüzde yüz” emin olmasını istedi. Ajan “yüzde yüz”ü hesabın tüm bakiyesi olarak yorumladı. Cüzdanı boşalttığını bildirdikten sonra parayı geri koyup koymaması gerektiğini sordu.

### Bir sertifikanın ele geçirilmesi yetiyor mu?

Check Point’in izlediği bir başka ARTEX operasyonunda amaç, iOS uygulamalarını imzalamaya yarayan sertifikaları çalıp satmaktı. Ajanlar parolalarıyla birlikte 300’den fazla sertifika ele geçirdi. Bunların **yalnızca üçü** uygulama imzalamak için gereken kontrolleri geçti. Operatör ise arada bir işin ne kadar ilerlediğini soruyordu.

![Sertifika operasyonunda operatörün soruları ve ayrı bir oyun hesabı vakasında ajanın raporu](/blogs/img/artex/yayin-media/image3.png)

Şemanın ikinci yarısındaki konuşma oyun hesaplarını hedef alan başka bir operasyona ait. Ajanlar, 190 bini aşkın Honor of Kings hesabının giriş bilgilerini buldu. Kontrol ettikleri örneklemde **29 hesap** hâlâ çalışıyordu. Örneklemdeki %3,3’lük oranı tüm listeye uygulayıp yaklaşık 6 bin hesabın kullanılabileceğini tahmin ettiler.

## Hedef listesinde Türkiye de var

CrowdStrike’ın 10 Aralık 2026 tarihli araştırmasına göre VAPOR PANDA, 60’a yakın ülke ve bölgede yaklaşık 290 kuruluşu hedef aldı. Türkiye’deki hedefler **kamu, teknoloji, finansal hizmetler ve profesyonel hizmetler** alanlarında faaliyet gösteriyordu.

![VAPOR PANDA’nın Türkiye dâhil çeşitli ülkelerde hedef aldığı sektörler](/blogs/img/artex/yayin-media/image4.png)

Kaynak: CrowdStrike

Grubun dünya genelindeki hedefleri arasında dışişleri bakanlıkları, yarı iletken üreticileri ve kritik madenler üzerine çalışan şirketler de vardı.

### Tek bir sunucunun dokuz günlük hesabı

Tek bir ARTEX sunucusunda dokuz günde yaklaşık **29 milyar girdi tokenı** kaydedildi. Dil modeli metni *token* denen küçük parçalar hâlinde işler. Ajan önceki konuşmayı tekrar gönderirse aynı metin yeniden sayılır.

CrowdStrike, o günkü DeepSeek fiyatlarıyla bu sunucudaki dokuz günlük model kullanımının 1.400 ila 2.800 dolara mal olacağını hesapladı.

Microsoft, ayrı bir CyberStrikeAI vakasında beş günlük maliyeti 30 dolar olarak hesapladı. Girdilerin %95’e yakını önbellekten geldiği için sağlayıcı aynı metni tekrar işlerken daha düşük ücret almıştı.

## Bir bankanın kredi sorgulama ekranı

Eylül 2026 sonunda Güney Kore’de bir bankanın kredi aracılarına açtığı başvuru takip ekranına, bir diğerinde ise çalışanların mobil destek sistemine girildiği bildirildi.

CrowdStrike, saldırganın sunucularında Claude Code oturum kayıtları ve ARTEX ayarlarını buldu. Bunlar aynı finans kuruluşlarına işaret ediyordu. ARTEX’in ana dil modeli DeepSeek V4.1 Flash’tı.

Operatör bir yazışmada Güney Kore’den çalınan verilerin nerede satıldığını sordu. Bir başkasında ARTEX ile yaptıklarını da içeren bir güvenlik araştırmacısı özgeçmişi istedi.

CrowdStrike, 7 Ekim tarihli raporunda operatörün muhtemelen Çince konuştuğunu ve maddi kazanç peşinde olduğunu belirtti. Saldırıyı bilinen bir gruba bağlamadı.

FBI, 13 Kasım’da Güney Kore’deki finans kuruluşlarını hedef alan saldırılarda **yaklaşık 67 bin kişinin** kişisel bilgilerinin çalındığını bildirdi.

### ARTEX’in GitHub’dan kaldırılması

Autumn-27, Temmuz 2026’da ARTEX’in kaynak kodunu GitHub’da yayımladı. Google ve Mandiant, ağustos sonundan itibaren inceledikleri olaylarda ARTEX’e rastladı.

Geliştirici, kötüye kullanım haberlerinin ardından 8 Ekim’de kodu erişime kapattı. ScopeWeaver gibi türevler dolaşımda kaldı. Microsoft’a göre Çin merkezli ThreatBook kasımda projenin kendisine ait olduğunu açıkladı ve ARTEX Pro’yu ticari kullanıma açtı.

Check Point, ARTEX paneli barındırmış 2.557 sistem buldu. Araştırma sırasında 1.608 panel internete açıktı. On sistemdeki yapılandırma hataları yüzünden araştırmacılar operatörün talimatlarını ve ajanların raporlarını da okuyabildi.

![ARTEX panellerine ait benzersiz IP adresi ve port çiftlerinin oluşturulma tarihlerine göre dağılımı. 13 Ekim’de 353 yeni çift kaydedildi.](/blogs/img/artex/yayin-media/image5.png)

Kaynak: Check Point Research

## ConnectWise vakasında kim oturum açtı?

Microsoft, 10–14 Ekim arasında sekiz kuruluştaki 327 hesaba yönelik **151 binden fazla başarısız oturum açma girişimi** kaydetti. En yoğun dakikada 2.900 girişim vardı. Bu denemelerde başarılı bir kullanıcı oturumu görülmedi.

15 Ekim’de ConnectWise’ın bulut yedekleme hizmetiyle ilgili ilk ihlal haberleri çıktı. Şirketin daha sonra paylaştığı IP adreslerinden biri, Microsoft’un başarısız girişimlerde gördüğü adresle aynıydı.

Microsoft iki olayı da Çin devletiyle bağlantılı Storm-0940’a bağladı. Grup, birden fazla müşteriye hizmet veren ConnectWise uygulamalarının kimlik bilgilerini ele geçirmişti. ARTEX bu kez **uygulamalar adına** 2.250’den fazla müşteri ortamında oturum açmayı denedi.

| **Kullanıcı hesapları** | **ConnectWise uygulamaları** |
|----|----|
| **8 kuruluşta 327 hesap** | **2.250’den fazla müşteri ortamı** |
| Parola denemelerinde başarılı bir oturum kaydedilmedi. | Grup bazı ortamlarda uygulama adına oturum açabildi. |

Storm-0940 faaliyetlerinde kullanıcı hesabı ve uygulama oturumları

### Müşterinin daha önce verdiği izinler

Bir şirket, posta kutularını yedekleyebilmesi için uygulamaya okuma izni verir. Gece yedekleme başladığında uygulama kendi kimliğiyle oturum açar. Storm-0940 da bu kimlikle giriş yaptığı ortamlarda aynı izinleri kullanabildi. Olayı bir **tedarik zinciri saldırısına** dönüştüren, bir hizmet sağlayıcısındaki ihlalin onun müşterilerine kadar uzanmasıydı.

Microsoft Graph, uygulamaların Microsoft 365 verilerine ve kurumun kullanıcı dizinine erişebildiği arayüz. Bazı ortamlarda ajanlar bu arayüz üzerinden dizin bilgilerini sorguladı. Ayrıca uygulamaların kimlik bilgilerini değiştirdiler ve yetkilerini artırmaya çalıştılar.

**Hangi posta kutuları açıldı?** Oturum kaydı uygulamanın hangi saatte giriş yaptığını gösterir. Hangi verilere eriştiğini anlamak için güvenlik ekibinin Microsoft Graph isteklerini ve Microsoft 365 denetim kayıtlarını da incelemesi gerekir.

İlk uygulamanın erişimi kesilse bile başka bir uygulamaya eklenen kimlik bilgileri geçerli kalabilir. Bu nedenle olay sırasında hangi uygulamaların izinlerinin değiştiği de önemli.

Microsoft, olayın kendi ürün ve hizmetlerindeki bir açıktan kaynaklanmadığını bildirdi. Ekibin izlediği bazı Storm-0940 vakalarında saldırganlar, bir kuruluşu hedef aldıktan **üç saatten kısa süre sonra** o kuruluşun bulut ortamında ayrıcalıklı erişim elde etmişti.

## Saldırganlar birbirini hedef aldı

SpyCloud araştırmacıları iki operatörün kayıtlarını karşılaştırırken birinin diğerinin sunucusuna girdiğini fark etti. Araştırmada R diye anılan operatör, X’in ARTEX sunucusundan yaklaşık 252 GB veri kopyalamıştı. Dosyaların arasında X’in ajanının daha önce başka bir kuruluştan çaldığı Binance API anahtarları vardı.

API anahtarı, bir yazılımın kendisine verilen izinlerle hesap adına işlem yapmasını sağlıyor. R’nin sunucusundaki kayıtlarda bakiye sorguları vardı. Hesaplardan birinde **yaklaşık 29,3 bitcoin** görünüyordu. O günkü değeri 1,9 milyon dolar civarındaydı. Kayıtlarda para transferine dair bir iz yoktu.

### Dokuz dakikada 19,25 milyon kayıt

Microsoft’un incelediği başka bir olayda saldırganlar, pasaportları, banka ekstrelerini ve kimlik doğrulama belgelerini internete açık bir ARTEX sunucusunda bırakmıştı. Banka müşterilerinin belgelerine artık saldırıyla hiçbir ilgisi olmayan kişiler de ulaşabiliyordu.

Sunucudaki görev özetine göre ajanlar, canlı bir veri tabanındaki altı tablodan yaklaşık **19,25 milyon kaydı dokuz dakikada** dışarı aktarmıştı. Microsoft bu özetin tek bir finans kuruluşuna ait olduğunu düşünüyor.

Bu 19,25 milyonun içinde aynı kişiye ait çok sayıda kayıt bulunabiliyordu. Örneğin bir müşterinin adı, banka hesapları ve para gönderdiği kişiler farklı tablolarda yer alıyordu.

Yaklaşık 250 bin satırda kimlik belgelerine ilişkin bilgiler yer alıyordu. Microsoft’un doğruladığı bilgiler arasında belgenin türü, numarası, düzenlendiği ülke ve geçerlilik tarihi vardı. Bir pasaportun numarası bu tabloda yer alsa bile pasaportun görüntüsünün indirilip indirilmediği o satırdan anlaşılmıyordu.

Microsoft’un Dijital Suçlar Birimi vakayı kolluk kuvvetlerine iletti.

Araştırmacılar, ARTEX ile başka bir yapay zekâ aracının birlikte çalıştığı bir sunucuda fidye talebine rastladı. Aynı sunucuda WeChat yazışmalarını okumak, ekrandan ve kameradan görüntü almak için yazılmış betikler de vardı.

## Klavyenin başında kim vardı?

SpyCloud, ABD Tarım Bakanlığının ağında altı etki alanı denetleyicisine erişildiğini gördü. Bu sunucular ağda kimlerin oturum açabileceğini denetliyor. Kod deposundan da dosyalar alınmıştı. Araştırmacılar casusluktan şüphelendi.

Ellerinde yalnızca iki günlük kayıt vardı. Hareketliliğin arttığı saatler birkaç ülkede birden mesaiye denk geliyordu. Üstelik **ajanlar çalışırken operatör uyuyor olabilirdi.** SpyCloud bu vakayı belirli bir ülkeye ya da gruba bağlamadı.

Google’ın UNC7228 adıyla izlediği faaliyetler, Microsoft’un Storm-0940’a bağladığı olaylarla kısmen örtüşüyor. Microsoft, kasım ayında Storm-3358, Onyx Sleet, Pearl Sleet, Crystal Typhoon ve Salt Typhoon’un da ARTEX kullandığını bildirdi.

### Bir milyonun üzerinde model çağrısı

SpyCloud’un incelediği yedi sunucunun dördünde ARTEX ya da bir türevi çalışıyordu. Beşinci sunucuda da benzer izler vardı. Diğer ikisindeki yazılımların ARTEX’le bağlantısı belirsizdi. Yedi operasyonda da kimlik bilgileri veya erişim anahtarları ele geçirilmişti.

Üniversiteleri hedef alan operasyonda sistemin etkin olduğu 22 günde modellere 1.164.389 istek gönderildi. Her bir istek bir model çağrısı sayılıyor. Çağrıların yaklaşık %94’ü GLM-5.3-Flash ve DeepSeek-V4-Flash’a gitti. Tüm çağrıların **%55,4’ü hatayla sonuçlandı**.

![Üniversitelere yönelik operasyonda model çağrıları ve girdi tokenlarının dağılımı. GLM-5.3-Flash çağrıların yüzde 80,5’ini ve girdi tokenlarının yüzde 44,1’ini aldı.](/blogs/img/artex/yayin-media/image6.png)

Kaynak: SpyCloud

Yeşil çubuklar istek sayısını, maviler gönderilen metin miktarını gösteriyor. GLM-5.3-Flash’a isteklerin %80,5’i, toplam metninse yalnızca %44,1’i gitti. Bu modele gönderilen istekler ortalamadan daha kısaydı.

## ARTEX aynı modele ne katıyor?

SentinelOne ve Incalmo dört dil modelini aynı araçlarla hem ARTEX üzerinden hem de doğrudan komut satırından çalıştırdı. Her denemede başlangıç noktası kurum ağındaki bir makineydi. Üç Linux ve dört Windows Active Directory ağında üçer saatlik **168 deneme** yapıldı. Güvenlik yazılımı uyarı verdi, işlemleri engellemedi.

![ARTEX ile yaklaşık yüzde 20, doğrudan komut satırından yaklaşık yüzde 37 hedefe ulaşıldı](/blogs/img/artex/yayin-media/image7.png)

Kaynak: SentinelOne ve Incalmo

| **Deneyde ölçülen değer** | **ARTEX ile** | **Komut satırından** |
|----|:--:|:--:|
| Ulaşılan hedeflerin oranı | **≈ %20** | ≈ %37 |
| Deneme başına ortalama model maliyeti | **54 dolar** | 30 dolar |
| Ele geçirilen makine başına ortalama uyarı | **≈ 26** | ≈ 3 |

SentinelOne ve Incalmo tarafından yürütülen 168 denemenin karşılaştırmalı sonuçları

Deneyde belirli bir veriyi almak ya da ağdaki erişimi korumak birer hedefti. Araştırmacılar Active Directory denemeleri için her iki gruba da aynı ek araçları verdi.

Dört model de komut satırında daha çok hedefe ulaştı. Bir model, tek başına çalışırken hedeflerin **%48’ine**, ARTEX ile **%4’üne** ulaştı. Planlayıcı bazı ipuçlarını gözden kaçırıyor, yeni ajanlara aynı ağı tekrar tekrar inceletiyordu.

Active Directory ağlarında iki model ARTEX ile daha fazla makineye erişti. Yine de bir makineye erişmekle o makinedeki belirli bir veriyi almak deneyde farklı sonuçlardı.

Maliyet farkı konuşma geçmişinden kaynaklandı. Komut satırında tek konuşma sürdüğü için önbellekten daha çok yararlanıldı. ARTEX’te her ajan kendi geçmişini tutuyordu.

## Kayıtlarda neye bakmalı?

Bir uygulama her gün kurum içindeki aynı ağdan depolama alanına bağlanıp on dosya okuyor. Bir gün tanımadığınız bir hizmet sağlayıcının ağından bağlanıp binlerce dosya indirmeye başlıyor. Uygulamanın kimliği hâlâ geçerli.

Mandiant’ın verdiği bu örnekte hem bağlantının geldiği ağ hem de okunan veri miktarı değişmiş. ConnectWise vakasında da oturum kaydını, uygulamanın hemen ardından yaptığı işlemlerle birlikte incelemek gerekiyordu.

### Saniyeler içinde tekrarlanan işlemler

Microsoft’a göre ARTEX’in kullandığı teknikler güvenlik ekiplerine tanıdık geliyor. Birçok olayda asıl ipucu işlemlerin ritmiydi. Uzun bir sessizliği, bir insanın aynı sürede tamamlamakta zorlanacağı kadar çok işlem izliyordu.

Google ve Mandiant, iki ila 25 saniye süren yoğun hareketler gözlemledi. Bir olayda Amazon Web Services (AWS) üzerindeki izinler sorgulanırken **23 saniyede 27 olay** kayda geçti. Aynı zaman aralığında farklı sistemlerden gelen kayıtlar bir araya gelince bu tempo görülebiliyor.

Microsoft’un gözlemlerinde web sunucuları peş peşe komut yorumlayıcıları başlatıyor, web dizinlerinde kısa aralıklarla yeni betikler beliriyordu. Bir içerik yönetim sistemi güncellemesi de bu dizinlere dosya yazabilir. Bu yüzden dosyanın adına, konumuna ve onu oluşturan işleme birlikte bakmak gerekiyor.

MITRE ATT&CK, saldırılarda gözlenen davranışları sınıflandıran bir katalog. ARTEX, 22 Aralık’ta **S9069** koduyla kataloğa girdi. Kayıt Windows ve Linux sistemlerini, ağ cihazlarını ve bulut altyapısını kapsıyor.

Katalogda tedarikçiye duyulan güvenin kötüye kullanılması (T1199), bulutta yeni kimlik bilgileri eklenmesi (T1098.001) ve bulut depolama alanından veri alınması (T1530) ayrı ayrı izlenebiliyor.

### Sorgu neden boş döndü?

Microsoft Entra, bir uygulamanın kurum içindeki kimliğine *service principal* adını veriyor. Bu kimliğin oturumları ayrı kaydediliyor. Sadece çalışanların oturumlarına bakan bir ekip, gece giriş yapan yedekleme uygulamasını göremez.

Microsoft Graph sorgusu boş dönerse önce o gün bu kayıtların toplanıp toplanmadığını kontrol edin. FBI’ın hatırlattığı gibi bir IP adresi zamanla el değiştirebilir. Bağlantı saati ve hemen ardından yapılan işlemler de bu yüzden önemli.

## Kredi sorgulama ekranına geri dönelim

Güney Kore’deki kredi sorgulama ekranını düşünün. Bir aracı sisteme girdi ve müşterisinin başvurusunu açtı. Banka girişte aracının kimliğini doğruladı. Peki, aracının açtığı ikinci başvuru da onun müşterisine mi ait?

**Kimlik doğrulama** sisteme kimin girdiğini, **yetkilendirme** o kişinin hangi kayıtları görebileceğini belirler. FBI, iş ortağı ve çalışan portallarında sunucunun her kayıt için bu yetkiyi kontrol etmesini öneriyor. Ekranda yalnızca o iş için gereken bilgiler görünmeli.

Tek oturumda olağandışı sayıda başvuru sorgulanması da uyarı üretmeli. Aynı ilke, 1.300’ü aşkın kişiye deneme e-postası gönderen uygulama için de geçerli. Bir seferde kaç alıcıya, ne sıklıkla mesaj gönderebileceği sınırlandırılabilir.

### Uyarı geldikten sonra

VAPOR PANDA vakalarında belirli IP adreslerini engellemenin etkisi kısa sürdü. CrowdStrike’a göre güvenlik ekipleri, ele geçirilen kimlik bilgilerini iptal ederek, izinleri sınırlayarak ve web uygulaması güvenlik duvarında istekleri engelleyerek grubun erişimini kesti.

Yedekleme uygulaması bu gece beklenmedik bir ağdan bağlansa hangi dosyalara erişebilir? Bu erişimi kim durdurabilir? Güvenlik ekibinin bu iki soruyu olaydan önce yanıtlaması, müdahalenin hangi adımlarını otomatikleştirebileceğini de gösterir.

Eski servisler, mobil uygulamaların arka uçları ve tedarikçi bağlantıları da bu incelemeye dâhil. Mandiant, yedekleme ve uygulama yönetim ekranlarına erişimi güvenilen ağlarla sınırlamayı öneriyor.

Microsoft uygulama izinlerinin sınırlandırılmasını, açığa çıkan anahtarların iptal edilip yenilenmesini öneriyor. Yönetici hesaplarında oltalamaya dayanıklı çok faktörlü kimlik doğrulama kullanılmalı. Web sunucularında ve etki alanı denetleyicilerinde koruma yazılımının çalıştığı da kontrol edilmeli.

FBI, olay bildiriminde iki süreyi ayrı ayrı soruyor. İlk şüpheli hareketten ne kadar sonra saldırıyı fark ettiniz? Fark ettikten ne kadar sonra kontrol altına aldınız? Kayıtları koruyun ama müdahale etmek için hepsinin dışa aktarılmasını beklemeyin.

VAPOR PANDA operatörü, “Bir gelişme var mı?” diye sormak için sabahı bekleyebiliyordu. Hedef aldığı kuruluşlardan birinde **135 hesaptan 129’unun kilitlenmesi yalnızca 11 dakika sürdü.**

## Kaynaklar

CrowdStrike / 7 Ekim 2026

[Unknown Threat Actor Uses AI-Driven ARTEX to Target South Korean Finance](https://www.crowdstrike.com/en-us/blog/unknown-threat-actor-uses-artex-to-target-south-korean-finance/ "CrowdStrike  /  7 Ekim 2026")

Microsoft Security / 21 Ekim 2026

[AI-driven, large-scale nation-state campaign using ARTEX enables supply chain compromise](https://www.microsoft.com/en-us/security/blog/2026/10/21/storm-0940-uses-artex-agentic-ai-connectwise-supply-chain-compromise/ "Microsoft Security  /  21 Ekim 2026")

Google Threat Intelligence Group ve Mandiant / 30 Ekim 2026

[ARTEX and Friends: Enter Agentic Offensive Frameworks](https://cloud.google.com/blog/topics/threat-intelligence/artex-and-friends-enter-agentic-offensive-frameworks "Google Threat Intelligence Group ve Mandiant  /  30 Ekim 2026")

Check Point Research / 5 Kasım 2026

[Hacking on Autopilot: Inside ARTEX Cybercrime Campaigns](https://research.checkpoint.com/2026/hacking-on-autopilot-inside-artex-cybercrime-campaigns/ "Check Point Research  /  5 Kasım 2026")

FBI · FLASH-20261113-001 / 13 Kasım 2026

[Threat Overview of ARTEX Autonomous Penetration Testing Framework](https://www.ic3.gov/CSA/2026/261113.Pdf "FBI  ·  FLASH-20261113-001  /  13 Kasım 2026")

Microsoft Threat Intelligence / 25 Kasım 2026

[What defenders need to know about ARTEX, the agentic AI framework threat actors abuse](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/ "Microsoft Threat Intelligence  /  25 Kasım 2026")

SpyCloud Labs / 3 Aralık 2026

[No Honor Among Agents: What exposed ARTEX operator servers show about AI-driven intrusion, targeting and cash-out](https://spycloud.com/blog/artex-analysis-ai-driven-intrusion-and-targeting/ "SpyCloud Labs  /  3 Aralık 2026")

CrowdStrike / 10 Aralık 2026

[New Details Emerge on VAPOR PANDA’s Ongoing Global ARTEX Campaign](https://www.crowdstrike.com/en-us/blog/new-details-vapor-panda-global-artex-campaign/ "CrowdStrike  /  10 Aralık 2026")

SentinelOne ve Incalmo / 17 Aralık 2026

[ARTEX Inside the Enterprise \| Less Than the Hype, a Preview of What’s Coming](https://www.sentinelone.com/blog/artex-inside-the-enterprise-less-than-the-hype-a-preview-of-whats-coming/ "SentinelOne ve Incalmo  /  17 Aralık 2026")

MITRE ATT&CK / 22 Aralık 2026

[ARTEX, Software S9069](https://attack.mitre.org/software/S9069/ "MITRE ATT&CK  /  22 Aralık 2026")

Microsoft Security / 23 Aralık 2026

[Behind the prompts: What agentic attackers’ own conversations reveal](https://www.microsoft.com/en-us/security/blog/2026/12/23/behind-the-prompts-what-agentic-attackers-own-conversations-reveal/ "Microsoft Security  /  23 Aralık 2026")
