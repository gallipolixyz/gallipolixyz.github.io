# Kriptoloji: Sezar şifresinden kuantum sonrası algoritmalara

Tarayıcınızda bir siteye bağlandığınızda, veri akmaya başlamadan önce birkaç iş halledilir. İki taraf ortak bir anahtar üzerinde anlaşır, sunucu kimliğini bir imzayla kanıtlar, ardından trafik simetrik bir algoritmayla şifrelenir. Bu yazı o adımların her birinde ne çalıştığını, neden güvenli sayıldığını ve nerede kırıldığını anlatıyor.

![](/blogs/img/kriptoloji/2.jpeg)

## Kriptoloji, kriptografi, kriptanaliz

Kriptoloji, gizli ve güvenli iletişimin bilimidir. İki kolu vardır.

Kriptografi sistemi kurar. Veriyi yetkisiz kişilerin okuyamayacağı, değiştiremeyeceği veya taklit edemeyeceği hale getiren yöntemleri tasarlar.

Kriptanaliz sistemi sınar. Anahtarı bilmeden açık metne, anahtara ya da sahte bir imzaya ulaşmanın yollarını arar.

İki kol birbirini besler. Bir algoritmaya güvenmemizin sebebi, çok sayıda kriptanalistin onu yıllarca kırmaya çalışıp başaramamış olmasıdır. AES ve SHA-3 bu yüzden herkese açık yarışmalarla seçildi.

Kriptografinin sağlamaya çalıştığı temel hedefler şunlardır:

- Gizlilik: Veriyi yalnızca yetkili taraf okuyabilir.
- Bütünlük: Veri yolda değiştirilirse fark edilir.
- Kimlik doğrulama: Karşıdakinin kim olduğu kanıtlanır.
- İnkâr edilemezlik: İmzayı atan sonradan "ben atmadım" diyemez. Bunu dijital imza sağlar, paylaşılan anahtarlı MAC sağlayamaz.

Sık karıştırılan üç kavramı da ayıralım. Kodlama (Base64 gibi) anahtar kullanmaz ve hiçbir şeyi gizlemez. Özetleme tek yönlüdür. Şifreleme ise doğru anahtarla geri döndürülebilir.

![](/blogs/img/kriptoloji/3.png)

## Güvenliğin tanımı

### Kerckhoffs ilkesi

Auguste Kerckhoffs 1883'te şunu söyledi: Sistemin her ayrıntısı düşmanın eline geçse bile, anahtar gizli kaldığı sürece sistem güvenli kalmalıdır. Algoritmayı saklamaya dayanan tasarımlar (security through obscurity) tersine mühendislikle açığa çıkar. GSM'deki A5/1 ve MIFARE Classic kartlardaki Crypto1 bunun bilinen örnekleridir.

### Kusursuz gizlilik ve hesaplamaya dayalı güvenlik

Claude Shannon 1949'da kusursuz gizliliği tanımladı: Şifreli metin, açık metin hakkında hiçbir bilgi vermemelidir. Tek kullanımlık şerit (one-time pad) bunu sağlar:

```text
C = P XOR K
```

Koşulları ağırdır. Anahtar gerçekten rastgele olmalı, en az mesaj kadar uzun olmalı ve bir kez kullanılmalıdır. Aynı anahtar iki mesajda kullanılırsa:

```text
C1 XOR C2 = P1 XOR P2
```

Anahtar denklemden düşer ve geriye dil istatistiğiyle çözülebilecek iki metnin karışımı kalır.

Pratikteki algoritmalar bu yüzden hesaplamaya dayalı güvenlik sunar: Kırmak teoride mümkündür ama bilinen yöntemlerle gereken işlem miktarı ulaşılamayacak kadar büyüktür. "128 bit güvenlik", en iyi bilinen saldırının yaklaşık 2^128 işlem gerektirmesi demektir. Anahtar uzunluğu ile güvenlik seviyesi aynı şey değildir. 3072 bitlik bir RSA anahtarı yaklaşık 128 bit güvenlik verir.

### Saldırgan modelleri

Bir algoritma, saldırganın neye erişebildiği varsayılarak değerlendirilir.

- Yalnız şifreli metin (COA): Saldırgan sadece şifreli veriyi görür.
- Bilinen açık metin (KPA): Bazı açık metin ve şifreli metin çiftlerini bilir.
- Seçilmiş açık metin (CPA): İstediği veriyi şifreletebilir.
- Seçilmiş şifreli metin (CCA): İstediği şifreli metinleri çözdürüp sonucu veya hata davranışını gözleyebilir.

Modern bir şifreleme şemasından en az IND-CCA güvenliği beklenir: Saldırgan, bir çözme servisine erişse bile iki mesajdan hangisinin şifrelendiğini yazı turadan belirgin biçimde iyi tahmin edememelidir.

![](/blogs/img/kriptoloji/4.png)

## Klasik şifreler ve ilk kırma yöntemleri

Sezar şifresi her harfi alfabede sabit sayıda kaydırır:

```text
C = (P + k) mod n
```

Burada n alfabedeki harf sayısıdır (Türkçe için 29). Anahtar uzayı o kadar küçüktür ki hepsi elle denenebilir.

Tek alfabeli yerine koyma şifresinde anahtar uzayı çok büyür (29 harf için 29!, yaklaşık 2^103). Yine de kolayca kırılır, çünkü harf sıklıkları korunur. Türkçede A, E, İ gibi harfler açık ara sık geçer. Bu yöntemi, frekans analizini, 9. yüzyılda El-Kindi yazıya döktü. Ders açıktır: Geniş anahtar uzayı tek başına güvenlik getirmez.

Vigenère şifresi, bir anahtar kelimeye göre değişen kaydırmalar kullanarak frekansları dağıtır. Kasiski yöntemi şifreli metindeki tekrar eden parçalar arasındaki uzaklıklardan anahtar uzunluğunu tahmin eder. Uzunluk bulununca problem birkaç Sezar şifresine iner.

İkinci Dünya Savaşı'ndaki Enigma, dönen rotorlarla her tuş vuruşunda değişen bir yerine koyma uyguluyordu. Polonyalı matematikçiler (Rejewski, Różycki, Zygalski) ve sonra Bletchley Park'taki Turing ile Welchman ekibi onu çözdü. Makinenin bir harfi asla kendisine şifrelememesi ve operatörlerin tahmin edilebilir mesaj kalıpları kullanması işlerini kolaylaştırdı.

![](/blogs/img/kriptoloji/5.jpeg)

## Kriptanaliz teknikleri

### Kaba kuvvet

Bütün anahtarları denemektir. DES'in 56 bitlik anahtarı bu yüzden öldü: EFF'nin özel donanımı Deep Crack 1998'de bir DES anahtarını yaklaşık 56 saatte buldu. 128 bit ise klasik bilgisayarlar için erişim dışıdır.

### Diferansiyel kriptanaliz

Biham ve Shamir'in 1990 civarında yayımladığı yöntemdir. Aralarında belirli bir XOR farkı olan açık metin çiftleri şifrelenir ve farkın turlar boyunca nasıl yayıldığı izlenir. İdeal bir şifrede çıkış farkları dengeli dağılır. Bazı farklar beklenenden sık görülüyorsa son tur anahtarı hakkında bilgi sızar.

### Doğrusal kriptanaliz

Matsui'nin 1993'te DES üzerinde gösterdiği yöntemdir. Açık metin, şifreli metin ve anahtar bitleri arasında 1/2'den sapan olasılıkla tutan doğrusal denklemler aranır. Yeterince çok bilinen açık metinle bu sapma anahtar bitlerini ele verir. AES'in tasarımı bu iki saldırıya karşı açık güvenlik sınırları sunacak şekilde yapıldı.

### Doğum günü saldırısı

n bitlik bir özet fonksiyonunda herhangi iki girdinin çakışmasını bulmak yaklaşık 2^(n/2) deneme ister. 128 bitlik bir özetin çakışma direnci bu yüzden en fazla 64 bittir.

### Ortada buluşma

Şifreyi iki farklı anahtarla art arda uygulamak güvenliği ikiye katlamaz. Saldırgan bir uçtan şifreler, öbür uçtan çözer ve ortadaki değerleri eşleştirir. 2DES'in yaklaşık 112 değil 57 bit civarında güvenlik vermesinin, 3DES'e geçilmesinin sebebi budur.

### Uygulama saldırıları

Gerçek hayatta algoritmanın matematiği nadiren kırılır. Kırılan genellikle gerçekleştirmedir.

- Zamanlama saldırıları: İşlem süresi gizli veriye bağlıysa süre ölçülerek anahtar çıkarılabilir.
- Güç ve elektromanyetik analiz: Akıllı kart veya gömülü cihazın tükettiği güç, işlenen bitlerle ilişkilidir.
- Hata enjeksiyonu: Voltaj veya lazerle hesap bozulur, hatalı çıktıdan anahtar hesaplanır.
- Önbellek saldırıları: Tablo tabanlı AES gerçeklemeleri, hangi bellek satırına erişildiğini sızdırabilir.
- Padding oracle: Sunucu "dolgu hatalı" ile "MAC hatalı" durumlarını ayırt ettiriyorsa, CBC ile şifrelenmiş veri anahtar bilinmeden bayt bayt çözülebilir (Vaudenay, 2002).

![](/blogs/img/kriptoloji/6.png)

## Simetrik şifreleme

Simetrik algoritmalarda şifreleyen ve çözen aynı anahtarı kullanır. Hızlıdırlar ve büyük veriyi onlar taşır. İki ana tür vardır: blok şifreler sabit boyutlu bloklar üzerinde çalışır, akış şifreleri anahtardan bir bit dizisi üretip veriyle XOR'lar.

İyi bir şifre Shannon'ın iki özelliğini hedefler. Karıştırma (confusion), anahtar ile şifreli metin arasındaki ilişkiyi karmaşıklaştırır. Yayılma (diffusion), açık metindeki tek bir bitin etkisini çıktının geneline dağıtır.

### AES

AES, Joan Daemen ve Vincent Rijmen'in Rijndael algoritmasıdır. NIST bunu 2001'de FIPS 197 olarak standartlaştırdı. Blok boyutu 128 bittir. Anahtar 128, 192 veya 256 bit olabilir ve tur sayısı sırasıyla 10, 12, 14'tür.

Veri 4x4 baytlık bir durum (state) matrisine yerleştirilir. Her tur dört işlemden oluşur:

1. SubBytes: Her bayt bir S-kutusu ile değiştirilir. S-kutusu, GF(2^8) sonlu cisminde çarpımsal ters alma ve ardından afin dönüşümdür. Sistemin doğrusal olmayan parçası budur.
2. ShiftRows: Satırlar 0, 1, 2 ve 3 bayt sola döndürülür.
3. MixColumns: Her sütun GF(2^8) üzerinde sabit bir matrisle çarpılır. Son turda bu adım atlanır.
4. AddRoundKey: Durum, anahtar çizelgesinden gelen tur anahtarıyla XOR'lanır.

GF(2^8) aritmetiği x^8 + x^4 + x^3 + x + 1 indirgeme polinomunu kullanır. Toplama XOR'dur. 2 ile çarpma şöyle yazılır:

```text
xtime(a) = (a << 1) XOR (0x1B, eğer a'nın en üst biti 1 ise)
sonuç 8 bite kırpılır
```

Tam turlu AES'e karşı bilinen en iyi tek anahtarlı saldırılar (biclique) kaba kuvvetten yalnızca birkaç kat hızlıdır, AES-128 için yaklaşık 2^126. Pratik bir tehdit değildir. Güncel x86 ve ARM işlemcilerdeki AES komutları hem hız kazandırır hem de önbellek kaynaklı sızıntıyı önler.

### ChaCha20

Daniel J. Bernstein'ın akış şifresidir ve IETF protokolleri için RFC 8439'da tanımlanmıştır. Durum 16 adet 32 bitlik kelimeden oluşur: 4 sabit, 8 anahtar, 1 sayaç, 3 nonce. Yalnızca toplama, döndürme ve XOR kullanır (ARX). Çeyrek tur şöyledir:

```text
a += b; d ^= a; d <<<= 16;
c += d; b ^= c; b <<<= 12;
a += b; d ^= a; d <<<= 8;
c += d; b ^= c; b <<<= 7;
```

20 turun sonunda başlangıç durumu sonuca eklenir ve 64 baytlık anahtar akışı elde edilir. Tablo araması olmadığı için sabit zamanlı yazmak kolaydır. AES donanım desteği olmayan cihazlarda çoğunlukla daha hızlıdır.

### Eskiyenler ve hafif sıklet

DES ve RC4 kullanılmamalıdır. 3DES'in de yeni veri şifrelemede kullanımı NIST tarafından 2023'ten sonra yasaklandı. Kısıtlı donanımlar (sensörler, IoT) için NIST 2025'te Ascon ailesini SP 800-232 ile standartlaştırdı.

## Çalışma modları ve doğrulamalı şifreleme

Blok şifre yalnızca 16 baytı dönüştürür. Daha uzun veri için bir çalışma modu gerekir.

ECB her bloğu bağımsız şifreler. Aynı açık metin bloğu aynı şifreli bloğu verir, desenler görünür kalır. Kullanmayın.

CBC her açık metin bloğunu bir önceki şifreli blokla XOR'lar:

```text
C_i = E_K(P_i XOR C_(i-1)),   C_0 = IV
```

IV tahmin edilemez olmalıdır. CBC bütünlük sağlamaz.

CTR blok şifreyi akış şifresine çevirir:

```text
C_i = P_i XOR E_K(nonce || sayaç_i)
```

Paralelleşir ve dolgu istemez. Aynı anahtarla aynı nonce tekrarlanırsa tek kullanımlık şeritteki felaket yaşanır.

GCM, CTR şifrelemesine GF(2^128) üzerinde çalışan GHASH doğrulamasını ekler. Çıktı şifreli metin ve bir doğrulama etiketidir. Bu yapıya AEAD (ilişkili veriyle doğrulamalı şifreleme) denir: Paket başlığı gibi açık kalması gereken alanlar da şifrelenmeden doğrulanabilir. GCM'de nonce tekrarı hem açık metin ilişkisini sızdırır hem de doğrulama anahtarının ele geçmesine ve sahte mesaj üretilmesine yol açabilir.

ChaCha20-Poly1305 aynı işi ChaCha20 ve Poly1305 ile yapar. Disk şifrelemede ise genellikle XTS modu kullanılır. XTS uzunluğu korur ama bütünlük sağlamaz.

Python'da doğru kullanım (cryptography kütüphanesi):

```python
import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

anahtar = AESGCM.generate_key(bit_length=256)
aes = AESGCM(anahtar)

nonce = os.urandom(12)          # her şifrelemede yeni
aad = b"kullanici_id=42"        # gizli değil ama doğrulanır
sifreli = aes.encrypt(nonce, b"gizli mesaj", aad)

acik = aes.decrypt(nonce, sifreli, aad)
# Veri, etiket veya aad değişmişse InvalidTag hatası fırlatılır.
```

Rastgele 96 bitlik nonce kullanıyorsanız NIST, tek anahtarla şifreleme sayısını 2^32 ile sınırlamayı şart koşar.

![](/blogs/img/kriptoloji/7.jpeg)

## Özet fonksiyonları, MAC ve anahtar türetme

### Özet fonksiyonları

Özet fonksiyonu her uzunluktaki girdiyi sabit uzunlukta bir çıktıya indirger. Üç özellik beklenir:

- Ön görüntü direnci: Özetten girdi bulunamamalı.
- İkinci ön görüntü direnci: Verilen bir girdiyle aynı özeti veren başka girdi bulunamamalı.
- Çakışma direnci: Aynı özeti veren herhangi iki girdi bulunamamalı.

MD5 ve SHA-1 çakışmaya karşı kırılmıştır. 2017'deki SHAttered çalışması, SHA-1 özeti aynı olan iki farklı PDF üretti.

SHA-2 (SHA-256, SHA-512) Merkle-Damgård yapısını kullanır: Mesaj bloklara ayrılır ve her blok bir sıkıştırma fonksiyonuyla iç duruma işlenir. SHA-256 güvenlidir, ancak uzunluk uzatma saldırısına açıktır. H(sır || mesaj) biçimindeki ev yapımı bir MAC'e saldırgan sırrı bilmeden veri ekleyebilir.

SHA-3 (Keccak, FIPS 202) sünger yapısı kullanır. 1600 bitlik bir durum vardır. SHA3-256'da bunun 1088 biti veri alışverişine (rate), 512 biti güvenlik payına (capacity) ayrılır. Girdi parça parça emilir, 24 turluk permütasyon uygulanır, sonra çıktı sıkılır. Uzunluk uzatmaya açık değildir.

### HMAC

Anahtarlı bütünlük için doğru yol HMAC'tir:

```text
HMAC(K, m) = H( (K' XOR opad) || H( (K' XOR ipad) || m ) )
```

K', blok boyutuna getirilmiş anahtardır. Etiketleri karşılaştırırken sabit zamanlı bir fonksiyon kullanın (Python'da hmac.compare_digest).

### Anahtar türetme ve parola saklama

Yüksek entropili bir sırdan anahtar türetmek için HKDF kullanılır. Parolalar ise düşük entropilidir ve hızlı bir özetle (tek SHA-256 gibi) saklanırsa GPU ile saniyede milyarlarca deneme yapılabilir. Parola saklamak için bilinçli olarak yavaş ve bellek tüketen fonksiyonlar gerekir: tercihen Argon2id (RFC 9106), alternatif olarak scrypt veya bcrypt. Her kullanıcıya ayrı ve rastgele bir tuz (salt) verilir.

## Açık anahtarlı kriptografi

Simetrik şifrelemenin sorunu anahtarı karşıya ulaştırmaktır. Diffie ve Hellman 1976'da bunun güvensiz bir kanal üzerinden çözülebileceğini gösterdi. Açık anahtarlı sistemlerde herkese dağıtılan bir açık anahtar ve saklanan bir özel anahtar vardır. Güvenlik, bir yönde kolay, ters yönde zor olduğu varsayılan matematik problemlerine dayanır.

![](/blogs/img/kriptoloji/8.jpg)

### RSA

Rivest, Shamir ve Adleman tarafından 1977'de geliştirildi. Güvenliği büyük sayıları çarpanlarına ayırmanın zorluğuna dayanır.

Anahtar üretimi:

1. İki büyük asal seçilir: p, q
2. n = p * q
3. φ(n) = (p - 1)(q - 1)
4. φ(n) ile aralarında asal bir e seçilir (pratikte 65537)
5. d = e^(-1) mod φ(n)

Açık anahtar (n, e), özel anahtar d'dir.

```text
Şifreleme:  c = m^e mod n
Çözme:      m = c^d mod n
```

Küçük sayılarla örnek: p = 61, q = 53 için n = 3233 ve φ(n) = 3120. e = 17 seçilirse d = 2753 olur. m = 65 mesajı c = 2790 olarak şifrelenir ve 2790^2753 mod 3233 yeniden 65 verir.

Bu "ders kitabı RSA" güvenli değildir. Deterministiktir ve şifreli metinler çarpılarak manipüle edilebilir. Şifrelemede OAEP, imzada PSS dolgusu kullanılır. Eski PKCS#1 v1.5 şifreleme dolgusu Bleichenbacher'in 1998'deki oracle saldırısına konu olmuştur.

Bilinen en iyi klasik çarpanlara ayırma yöntemi genel sayı cismi eleğidir. Açıkça duyurulan büyük kayıtlardan biri 2020'de çarpanlarına ayrılan 829 bitlik RSA-250'dir. Bugün en az 2048, tercihen 3072 bit kullanılır.

### Diffie-Hellman

Herkesçe bilinen bir p asalı ve g üreteci vardır.

```text
Ayşe a seçer, A = g^a mod p gönderir
Bora b seçer, B = g^b mod p gönderir
Ortak sır: B^a mod p = A^b mod p = g^(ab) mod p
```

p = 23, g = 5, a = 6, b = 15 için A = 8, B = 19 ve ortak sır 2'dir.

Dinleyen biri g, p, A ve B'yi görür. a veya b'yi bulmak ayrık logaritma problemidir.

Tek başına Diffie-Hellman kimlik doğrulamaz. Araya giren saldırgan iki tarafla ayrı ayrı anahtar kurabilir. Bu yüzden değişim imzayla desteklenir. Her oturumda yeni geçici anahtar üretmek (ephemeral DH) ileri gizlilik sağlar: Sunucunun uzun ömürlü anahtarı sonradan çalınsa bile eski trafik çözülemez.

### Eliptik eğri kriptografisi (ECC)

Sonlu cisim üzerinde şu biçimde bir eğri kullanılır:

```text
y^2 = x^3 + ax + b  (mod p)
```

Eğrinin noktaları üzerinde bir toplama işlemi tanımlanır. Bir G noktasını k kez toplamak (Q = kG) hızlıdır. Q ve G'den k'yı bulmak (eliptik eğri ayrık logaritması) ise bilinen klasik yöntemlerle çok zordur. 256 bitlik bir eğri yaklaşık 128 bit güvenlik verir, yani 3072 bitlik RSA ile aynı sınıftadır.

Yaygın örnekler: anahtar değişimi için X25519, imza için Ed25519 ve ECDSA (P-256, secp256k1).

ECDSA'da imza sırasında rastgele bir k seçilir ve imzanın ikinci parçası şöyle hesaplanır:

```text
s = k^(-1) (z + r*d)  mod n
```

z mesaj özeti, d özel anahtar, r ise kG noktasından gelen değerdir. İki farklı mesajda aynı k kullanılırsa iki imzanın r değeri aynı olur ve:

```text
k = (z1 - z2) / (s1 - s2)  mod n
d = (s1*k - z1) / r        mod n
```

Özel anahtar iki satır cebirle çıkar. Sony PlayStation 3'ün kod imzalama anahtarı 2010'da bu hata yüzünden açığa çıktı. RFC 6979'daki deterministik k üretimi ve Ed25519'un tasarımı bu riski giderir.

![](/blogs/img/kriptoloji/9.png)

## Hepsi bir arada: TLS 1.3

Tek başına açık anahtarlı kriptografi yavaştır, simetrik kriptografi ise anahtar dağıtımında zorlanır. Protokoller ikisini birleştirir. Sadeleştirilmiş TLS 1.3 el sıkışması:

1. İstemci, desteklediği algoritmaları ve geçici anahtar payını gönderir (ClientHello).
2. Sunucu kendi payını gönderir (ServerHello). İki taraf ortak sırrı hesaplar ve HKDF ile trafik anahtarlarını türetir.
3. Sunucu sertifikasını ve el sıkışmanın özeti üzerindeki imzasını şifreli olarak yollar.
4. İki taraf Finished mesajlarındaki MAC'lerle el sıkışmanın değiştirilmediğini doğrular.
5. Uygulama verisi AES-GCM veya ChaCha20-Poly1305 ile akar.

TLS 1.3 statik RSA anahtar değişimini, CBC modlarını, RC4'ü ve SHA-1 imzalarının el sıkışmada kullanımını geride bıraktı. Güncel dağıtımlarda klasik ve kuantum sonrası anahtar değişimini birleştiren X25519MLKEM768 hibrit grubu da yaygınlaşıyor. Hibrit yapıda saldırganın oturumu çözmek için iki bileşeni de kırması gerekir.

![](/blogs/img/kriptoloji/10.jpeg)

## Kuantum tehdidi ve kuantum sonrası kriptografi

### Shor ve Grover

Shor algoritması (1994), yeterince büyük ve hata düzeltmeli bir kuantum bilgisayarda çarpanlara ayırmayı ve ayrık logaritmayı polinom zamanda çözer. Bu RSA, Diffie-Hellman ve ECC'nin sonu demektir.

Grover algoritması ise yapısız aramayı karekök oranında hızlandırır. Teoride AES-128'in anahtar araması 2^64 kuantum yinelemesine iner, fakat bu yinelemeler art arda yapılmak zorundadır ve maliyeti çok yüksektir. Uzun ömürlü veriler için AES-256 ve SHA-384 gibi geniş paylı seçimler rahatlatıcıdır.

Bu ölçekte bir kuantum bilgisayar bugün bilinmiyor. Yine de "şimdi topla, sonra çöz" riski vardır: Saldırgan bugünkü şifreli trafiği saklayıp ileride çözebilir. On yıl sonra da gizli kalması gereken veriler için geçiş şimdiden önemlidir.

### Standartların durumu (Aralık 2026)

| Standart | Algoritma | Tür | Durum |
|---|---|---|---|
| FIPS 203 | ML-KEM (Kyber) | anahtar kapsülleme | yayımlandı (Ağustos 2024) |
| FIPS 204 | ML-DSA (Dilithium) | imza | yayımlandı (Ağustos 2024) |
| FIPS 205 | SLH-DSA (SPHINCS+) | imza | yayımlandı (Ağustos 2024) |
| FIPS 206 | FN-DSA (Falcon) | imza | hazırlanıyor, açık taslak yok |
| FIPS 207\* | HQC | anahtar kapsülleme | Mart 2025'te seçildi, taslak yok |

\* Beklenen numara.

### Kafes tabanlı sistemler: ML-KEM ve ML-DSA

ML-KEM'in güvenliği Module Learning With Errors (MLWE) problemine dayanır. Fikir şudur:

```text
t = A*s + e
```

A herkese açık bir matris, s gizli vektör, e ise küçük rastgele hatadır. Hata olmasaydı s Gauss eliminasyonuyla bulunurdu. Küçük gürültü problemi zorlaştırır.

ML-KEM'de matrisin elemanları Z_q[x] / (x^256 + 1) halkasındaki polinomlardır, q = 3329'dur. Matris boyutu parametre setine göre 2, 3 veya 4 olur (ML-KEM-512, 768, 1024). Polinom çarpımı Number Theoretic Transform (NTT) ile hızlandırılır.

KEM bir mesajı doğrudan şifrelemez. Üç işlemi vardır:

```text
KeyGen()        -> (açık anahtar, özel anahtar)
Encaps(açık)    -> (kapsül, ortak sır)
Decaps(özel, kapsül) -> ortak sır
```

IND-CCA güvenliği için Fujisaki-Okamoto dönüşümünün bir türevi kullanılır: Çözen taraf kapsülü yeniden üretip geleniyle karşılaştırır. Tutmazsa hata vermek yerine sahte ve rastgele görünen bir sır döndürür.

ML-DSA da modül kafeslerine dayanır ve "Fiat-Shamir with aborts" yaklaşımını kullanır: İmza adayı gizli anahtar hakkında bilgi sızdıracaksa atılır ve yeniden denenir.

### Diğer aileler

SLH-DSA yalnızca özet fonksiyonlarının güvenliğine dayanır. Varsayımı en muhafazakâr olanlardandır, bedeli büyük imza ve yavaş imzalamadır. HQC hata düzeltme kodlarına dayanır ve ML-KEM'e farklı matematik üzerine kurulu bir yedek olarak seçildi.

### Boyutlar (bayt)

| Algoritma | Açık anahtar | Şifreli metin / imza |
|---|---|---|
| X25519 | 32 | 32 |
| ML-KEM-768 | 1.184 | 1.088 |
| HQC-1 | 2.241 | 4.433 |
| Ed25519 | 32 | 64 |
| ML-DSA-65 | 1.952 | 3.309 |
| SLH-DSA-128s | 32 | 7.856 |
| FN-DSA-512 | 897 | yaklaşık 666 |

Satırlar aynı güvenlik seviyesinde değildir. HQC ve FN-DSA değerleri standart yayımlanana kadar değişebilir.

### Güncel gelişme: kafes varsayımlarına yeni bakış

30 Kasım 2026'da Anthropic, dahili bir Claude araştırma modelinin bulduğunu belirttiği sonuçları yayımladı. Ana iddia, bazı modül kafes problemleri için yarı polinom zamanlı bir kuantum algoritmasıdır. Sonuçlar asimptotiktir ve kullanılan ML-KEM veya ML-DSA parametrelerine karşı pratik bir saldırı değildir. Dışarıdan bir kriptograf grubu da mevcut standartların kırılmasından çok uzak olduğunu bildirdi. NIST 3 Aralık'ta standartlarına güvenmeye devam ettiğini açıkladı. Matematiğin uzman incelemesi sürdüğü için konuyu takip etmekte fayda var.

### Geçiş takvimi

NIST'in 27 Ekim 2026'da kesinleşen IR 8547 raporu, kuantuma açık açık anahtar algoritmalarını 2030'dan sonra "kullanımdan kaldırılacak" (deprecated), 2035'ten sonra ise yasak sayıyor. NIST 3 Aralık'ta daha sıkı bir takvim yayımlayacağını da duyurdu.

Pratik başlangıç adımları:

- Kriptografi envanteri çıkarın: Hangi sistem, hangi algoritmayı, hangi anahtarla, hangi veri için kullanıyor?
- Uzun süre gizli kalması gereken verileri öne alın.
- Algoritmayı koda gömmeyin, değiştirilebilir tasarlayın (crypto agility).
- Anahtar değişiminde hibrit çözümleri deneyin, büyüyen paket boyutlarını ağ cihazlarınızla test edin.

### Ufuktaki diğer alanlar

Homomorfik şifreleme veriyi çözmeden üzerinde işlem yapmayı, sıfır bilgi ispatları bir bilgiyi açıklamadan ona sahip olduğunu kanıtlamayı, güvenli çok taraflı hesaplama ise girdilerini paylaşmayan tarafların ortak bir sonuç hesaplamasını sağlar. Kuantum anahtar dağıtımı (QKD) sık sık kuantum sonrası kriptografiyle karıştırılır. QKD özel fiziksel donanım ister, PQC ise mevcut bilgisayarlarda çalışan klasik algoritmalardır.

## Sahada en sık görülen hatalar

- Kendi algoritmanızı veya protokolünüzü yazmak. İncelenmiş kütüphaneler kullanın (libsodium, OpenSSL, Tink, dilin standart kriptografi kütüphanesi).
- Anahtar ve nonce üretiminde random gibi tahmin edilebilir üreteçler kullanmak. İşletim sisteminin güvenli üretecini kullanın (os.urandom, secrets).
- Anahtarı kaynak koda veya depoya koymak. KMS, HSM veya sır yöneticisi kullanın.
- Nonce tekrarlamak.
- Şifreleyip bütünlüğü doğrulamamak.
- Parolaları düz ya da hızlı özetle saklamak.
- Sertifika doğrulamasını "test için" kapatıp üretimde açık unutmak.
- Anahtar döndürme ve iptal planı yapmamak.

Hızlı seçim tablosu:

| İhtiyaç | Öneri |
|---|---|
| Veri şifreleme | AES-256-GCM veya ChaCha20-Poly1305 |
| Özet | SHA-256, SHA-384 veya SHA-3 |
| Mesaj doğrulama | HMAC-SHA-256 |
| Parola saklama | Argon2id |
| Anahtar değişimi | X25519MLKEM768 |
| İmza (bugün yaygın) | Ed25519 veya ECDSA P-256 |
| İmza (kuantum sonrası) | ML-DSA, muhafazakâr seçimde SLH-DSA |

Uyum yükümlülüğünüz varsa (FIPS 140-3 gibi) seçimlerinizi onaylı algoritma listesine göre kontrol edin.

## Kaynaklar

- NIST FIPS 197, Advanced Encryption Standard
- NIST FIPS 180-4 (SHA-2) ve FIPS 202 (SHA-3)
- NIST FIPS 203, 204, 205 (kuantum sonrası standartlar)
- NIST SP 800-38D (GCM)
- NIST SP 800-232 (Ascon)
- NIST IR 8547, Transition to Post-Quantum Cryptography Standards (Ekim 2026)
- NIST Statement on Implications of Recent Research on Cryptographic Security (3 Aralık 2026)
- RFC 8439 (ChaCha20-Poly1305), RFC 6979 (deterministik ECDSA), RFC 9106 (Argon2)
- C. E. Shannon, Communication Theory of Secrecy Systems, 1949
- Boneh ve Shoup, A Graduate Course in Applied Cryptography
