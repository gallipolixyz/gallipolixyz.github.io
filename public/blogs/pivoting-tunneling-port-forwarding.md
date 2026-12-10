# Görünmeyen Sunucuya Giden Yol: Port Forwarding, Tunneling ve Pivoting

Kendi laboratuvarınızda bir veritabanı sunucusu kurdunuz. Sunucu çalışıyor, IP adresini de biliyorsunuz. Ama bilgisayarınızdan bir türlü ulaşamıyorsunuz. Aradaki başka bir sunucu ise onunla rahatça konuşuyor.

![Kullanıcı A sunucusuna, A da iç ağdaki B veritabanına erişebiliyor](/blogs/img/01-kapak.svg)

Bu bulmacanın cevabı üç kavramda saklı. Sırayla parçaları toplayalım.

> **Etik sınır:** Bu teknikler yalnızca kendi laboratuvarınızda veya yazılı izin ve kapsam tanımı olan ortamlarda uygulanır.

## 1. Haritayı Okumak: IP, Port ve Paket

- **IP adresi**, cihazın ağdaki adresidir; apartmanın adresi gibi.
- **Port**, o cihazdaki bir hizmetin numaralı kapısıdır. Örneğin SSH (güvenli uzaktan bağlantı) 22, HTTP 80, HTTPS 443, PostgreSQL veritabanı 5432 portunu genellikle kullanır.
- **Paket**, ağda taşınan küçük veri parçasıdır. Zarf gibi, üzerinde gönderen ve alıcı bilgisi bulunur. Bu bilgilerin yazıldığı kısma **başlık (header)** denir.

Bir hizmete erişmek için üç şey gerekir: hedefe giden bir **rota** (yol), açık ve dinleyen bir **port**, trafiğe izin veren bir **güvenlik duvarı** (ağın kapı görevlisi). Bulmacamızda sizinle B arasında izin verilen bir yol yoktur.

## 2. Port Forwarding: Santral Memuru

Şirket santralinde dahili numarayı tuşlarsınız, santral sizi doğru masaya bağlar. **Port forwarding**, bir porta gelen trafiğin başka bir adrese veya porta aktarılmasıdır.

![Modem 8080 portunu web sunucusuna, 2222 portunu SSH sunucusuna yönlendiriyor](/blogs/img/02-port-forwarding.svg)

Ev modeminde bu iş çoğunlukla **NAT** (ağ adresi çevirme) ile yapılır: modem, paketin başlığındaki hedef adresi ve portu iç cihazınkiyle değiştirir. Dönen cevapta çeviriyi tersine uygular.

SSH üzerinde ise üç türüyle karşılaşırsınız:

| Tür | Dinleyen kapı nerede açılır? | Ne işe yarar? |
|---|---|---|
| Yerel (local) | Sizin bilgisayarınızda | Karşı taraftan erişilebilen bir hizmete ulaşmak |
| Uzak (remote) | Bağlandığınız sunucuda | Sizin tarafınızdaki bir hizmeti karşıya sunmak |
| Dinamik (dynamic) | Sizin bilgisayarınızda | Hedefi her bağlantıda ayrı seçmek (**SOCKS** adlı aracı protokolle) |

Unutmayın: yönlendirme tek başına şifreleme sağlamaz.

## 3. Tunneling: Paket İçinde Paket

Bir mektubu kargo kutusuna koyarsanız taşıyıcı kutunun etiketine bakar. **Tunneling**, bir trafiği başka bir protokolün (iletişim kuralının) içine koyarak taşımaktır. Buna **kapsülleme** denir.

![Dış IP başlığının içinde tünel başlığı, onun içinde şifreli veri](/blogs/img/03-tunneling.svg)

Görsel sadeleştirilmiştir; gerçek katmanlar protokole göre değişir. **VPN** (sanal özel ağ) ve SSH şifreli tünel kurabilir. **GRE** ise tek başına şifreleme yapmayan bir tünel protokolüdür. Yani “tünel” ile “şifreli” aynı şey değildir.

Şifreleme içeriği gizler, ama bağlantının varlığını gizlemez. Kimin kiminle, ne zaman ve ne kadar veri konuştuğu hâlâ gözlemlenebilir.

## 4. Pivoting: Basamak Taşı

Dereyi tek adımda geçemiyorsanız ortadaki taşa basarsınız. **Pivoting**, erişiminiz olan bir sistemi sıçrama noktası yaparak doğrudan ulaşamadığınız ağlara erişmektir.

![Tünel trafiği A sunucusuna taşıyor, A da B veritabanına iletiyor](/blogs/img/04-pivoting.svg)

Bulmaca çözüldü: izinli bir **sızma testinde** (güvenlik denemesinde) trafik A’ya tünelle gider, A onu B’nin 5432 portuna iletir.

```mermaid
sequenceDiagram
    participant T as Test uzmanı
    participant A as A (pivot)
    participant B as B (veritabanı)
    T->>A: Şifreli tünelden istek
    A->>B: Yeni bağlantıyla iletir
    B-->>A: Cevap
    A-->>T: Cevap tünelden döner
```

B bağlantıyı A’dan geliyor gibi görür. Bu yüzden yalnızca “kaynak tanıdık” demek güvenlik için yeterli değildir.

**Yanal hareket (lateral movement)** ile farkı nedir? Yanal hareket, ağdaki bir sistemden diğerine geçmeyi anlatır. Pivoting ise bir sistemi trafiğin geçiş noktası yapmaya odaklanır. İkisi çoğu zaman birlikte görülür.

## 5. Savunmacının Gözünden

- Ağı bölümlere ayırın (**segmentasyon**) ve bölümler arasında yalnızca gerekli bağlantılara izin verin.
- İhtiyaç olmayan yerlerde SSH yönlendirmesini kapatın, açık port kurallarını düzenli gözden geçirin.
- Bir sunucu normalde konuşmadığı sistemlere bağlanıyorsa inceleyin.
- Beklenmedik, uzun süren veya alışılmadık miktarda veri taşıyan bağlantıları izleyin.

**MITRE ATT&CK** (saldırgan davranışlarını sınıflandıran açık bilgi tabanı) içinde ilgili başlıklar olarak *Proxy (T1090)* ve *Protocol Tunneling (T1572)* maddelerini inceleyebilirsiniz.

## Mit mi, Gerçek mi?

**“Port yönlendirdim, bağlantım artık güvenli.”** Mit. Yönlendirme yalnızca trafiğin gideceği yeri değiştirir. Hatta yanlış bir kural, korunması gereken bir hizmeti herkese görünür hale getirebilir.

**“Tünel şifreliyse karşı uç da güvenlidir.”** Mit. Şifreleme yoldaki veriyi korur. Uçtaki cihaz ele geçirilmişse tünel onu temizlemez, zararlı trafiği de aynı sadakatle taşır.

**“İç ağdaki sunucu internete kapalıysa risk yoktur.”** Mit. Ona erişebilen başka bir sistem varsa dolaylı bir yol da olabilir. Bulmacamızdaki B sunucusu tam olarak bu durumdadır.

**“Pivoting tek bir araçtır.”** Mit. Bir yaklaşımın adıdır; farklı protokol ve araçlarla gerçekleştirilebilir.

## Karşılaştırma

| Kavram | Temel soru | Benzetme | Tek cümleyle |
|---|---|---|---|
| Port forwarding | Geleni nereye ileteyim? | Santral | Yönlendirir |
| Tunneling | Neyin içinde taşıyayım? | Kargo kutusu | Kapsüller |
| Pivoting | Buradan nereye ulaşabilirim? | Basamak taşı | Erişimi genişletir |

## Özet

**Tunneling** yolu kurar, **port forwarding** trafiğe yön verir, **pivoting** bu imkânlarla bir sistemin ötesine ulaşır. Bir ağ şemasına bakarken şu soruları sorun: Kim kime doğrudan erişebiliyor? Arada kim var? O aradaki sistem ele geçirilirse nereler açığa çıkar?

Son soru, sizi konuyu öğrenmekten savunma tasarlamaya götürür.
