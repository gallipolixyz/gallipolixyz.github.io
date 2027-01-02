---
title: "SPF, DKIM, DMARC ve Email Header Analizi"
date: 2027-01-02 13:00:00 +0300
categories: [Siber Guvenlik, Ag Guvenligi]
tags: [spf, dkim, dmarc, email-header, smtp, dns]
author: mehmetcanduman
---

İnternet üzerinde kullandığımız e-posta altyapısının temeli 1980'lere ve SMTP (Simple Mail Transfer Protocol) protokolüne dayanır. SMTP tasarlandığı dönemde amaç, mesajların ağ üzerinden bir sunucudan diğerine sorunsuz şekilde iletilmesiydi; güvenlik veya kimlik doğrulama ön planda değildi.

Bu nedenle SMTP, göndericinin beyanına güvenen bir protokoldür. Tıpkı fiziksel bir mektubun zarfına veya kağıdın üzerine istediğimiz gönderici adını ve adresini yazabilmemiz gibi, bir saldırgan da `From:` alanına dilediği alan adını yazarak e-posta gönderebilir. Bu işleme **email spoofing** denir.

Bu problemi çözmek için DNS kayıtları üzerinden çalışan üç temel doğrulama mekanizması kullanılır: SPF, DKIM ve DMARC.

Bu üç mekanizmayı incelemeden önce e-posta trafiğindeki iki temel `From` kavramını birbirinden ayırmamız gerekir:

* **Envelope From:** E-posta sunucularının SMTP aşamasında birbirleriyle haberleşirken kullandığı adrestir. E-posta teslim edilemezse hata mesajı bu adrese döner. Normal kullanıcı bunu e-posta istemcisinde doğrudan görmez.
* **Header From:** Kullanıcının Gmail, Outlook veya Thunderbird gibi istemcilerde gönderici olarak gördüğü adrestir. Kimlik avı saldırılarında saldırganın taklit ettiği alan burasıdır.

![SPF, DKIM ve DMARC E-posta Doğrulama Akışı](/blogs/img/spf-dkim-dmarc-ve-email-header-analizi/spf-dkim-dmarc-akis.jpeg)

## SPF (Sender Policy Framework)

SPF, bir alan adı adına **hangi IP adreslerinin veya sunucuların** e-posta göndermeye yetkili olduğunu belirleyen mekanizmadır. Alan adının DNS sunucusunda bir `TXT` kaydı olarak tutulur.

Bir alıcı sunucu e-posta aldığında, gönderen sunucunun IP adresini tespit eder ve `Envelope From` adresindeki alan adının SPF kaydını sorgular. IP adresi izin verilen listedeyse doğrulama geçer, değilse kayıttaki kurala göre başarısız olur.

Örnek bir SPF kaydı:

```text
v=spf1 ip4:203.0.113.10 ip6:2001:db8::/32 a mx include:_spf.google.com ~all
```

### SPF Mekanizmaları ve Niteleyiciler (Qualifiers)

| Etiket / Mekanizma | Anlamı |
| :--- | :--- |
| `v=spf1` | Kaydın SPF sürüm 1 olduğunu belirtir. Her zaman en başta yer alır. |
| `ip4:` / `ip6:` | Belirtilen IP adresi veya CIDR bloğuna doğrudan izin verir. DNS sorgusu harcamaz. |
| `a` | Alan adının A / AAAA kaydındaki IP adreslerine izin verir. |
| `mx` | Alan adının MX kayıtlarında tanımlı posta sunucularına izin verir. |
| `include:` | Başka bir alan adının SPF kaydındaki yetkili IP'leri bu kayda dahil eder. |
| `redirect=` | Tüm SPF kontrolünü başka bir alan adına devreder (`all` yerine kullanılır). |
| `all` | Kaydın en sonunda yer alır ve yukarıdakilerle eşleşmeyen tüm IP'ler için karar belirtir. |

Mekanizmaların önüne gelen işaretler (qualifier) sunucuya nasıl davranacağını söyler:

* **`+` (Pass):** İzin ver. Hiçbir işaret konmazsa varsayılan olarak `+` kabul edilir.
* **`-` (HardFail):** Yetkisiz gönderici; reddedilmesini önerir.
* **`~` (SoftFail):** Yetkisiz gönderici; doğrudan reddetme ama şüpheli olarak işaretle.
* **`?` (Neutral):** Nötr davran; izin veya ret belirtme.

**Not:** SPF kayıtlarında en fazla **10 DNS sorgusu (lookup)** sınırı vardır. `include`, `a`, `mx`, `ptr`, `exists` ve `redirect` mekanizmalarının her biri (ve `include` edilen kayıtların kendi içindeki yönlendirmeler de) bu 10'luk sınıra dahildir. Sınır aşılırsa SPF **`PermError`** hatası verir ve doğrulama çalışmaz. Bunu çözmek için gereksiz `include` kayıtları temizlenir veya ilgili IP blokları doğrudan `ip4:` olarak tanımlanır.

**Not 2:** SPF tek başına iki önemli eksikliğe sahiptir:

1. Kullanıcının gördüğü `From:` (Header From) alanını değil, yalnızca `Envelope From` alanını kontrol eder.
2. Bir e-posta bir sunucudan başka bir hesaba yönlendirildiğinde (forwarding), aracı sunucunun IP'si gönderen alan adının SPF listesinde olmadığı için SPF doğrulaması bozulur.

## DKIM (DomainKeys Identified Mail)

DKIM, e-postanın **gerçekten iddia edilen alan adının sunucusundan çıktığını** ve **aktarım sırasında içeriğinin veya başlıklarının değiştirilmediğini** kriptografik olarak doğrular.

![DKIM İmzalama ve Doğrulama Süreci](/blogs/img/spf-dkim-dmarc-ve-email-header-analizi/dkim-calisma-mantigi.jpeg)

Asimetrik şifreleme (public/private key) mantığıyla çalışır:

1. Gönderici mail sunucusu, e-postanın belirli başlıklarını ve gövdesinin özetini (hash) alıp kendi **private key**'i ile imzalar ve bu imzayı `DKIM-Signature` başlığı olarak maile ekler.
2. Alıcı sunucu, `DKIM-Signature` içindeki alan adı ve seçici (selector) bilgisini kullanarak DNS üzerinden `selector._domainkey.ornek.com` adresindeki `TXT` kaydını sorgular ve **public key**'i alır.
3. Public key ile imzayı çözer ve gövdenin hash değerini yeniden hesaplayıp karşılaştırır. Eşleşirse `dkim=pass`, eşleşmezse `dkim=fail` döner.

Örnek bir `DKIM-Signature` başlığı:

```text
DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed;
    d=ornek.com; s=mail2026; t=1767258000;
    h=from:to:subject:date:message-id:mime-version;
    bh=47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=;
    b=kJ8s9df09a8sd7f09a8s7df...
```

| Etiket | Anlamı |
| :--- | :--- |
| `v=1` | DKIM sürümü. |
| `a=rsa-sha256` | İmzalama ve özet algoritması. |
| `c=relaxed/relaxed` | Canonicalization ayarı. Aktarım sırasındaki ufak boşluk/satır sonu değişimlerine ne kadar tolerans gösterileceğini belirler (`simple` katı, `relaxed` esnektir). |
| `d=ornek.com` | Maili imzalayan alan adı. |
| `s=mail2026` | Selector (seçici). Aynı alan adında birden fazla servisin (örneğin Google Workspace ve bülten servisi) kendi anahtarlarını ayrı ayrı yayınlamasını sağlar. |
| `t=` | İmzanın oluşturulduğu Unix zaman damgası. |
| `h=` | Kriptografik imzaya dahil edilen başlık alanları. |
| `bh=` | E-posta gövdesinin (body) hash değeri. |
| `b=` | Başlıkların ve `bh=` değerinin private key ile oluşturulmuş imzası. |

**Not:** Yönlendirme sırasında gönderen IP değiştiği için SPF bozulsa da, mailin gövdesi ve `h=` ile imzalanan başlıkları değişmediği sürece DKIM doğrulaması geçmeye devam eder. Ancak araya giren bir sunucu mailin konusuna `[UYARI]` gibi bir ekleme yaparsa veya gövdeye imza/altbilgi eklerse DKIM imzası bozulur.

## DMARC (Domain-based Message Authentication, Reporting, and Conformance)

SPF ve DKIM tek başlarına "bu mail geçemedi, şimdi ne yapayım?" sorusunun cevabını vermez ve birbirinden bağımsız çalışır. DMARC, bu iki mekanizmayı birleştirerek hem **hizalama (alignment)** şartını getirir hem de doğrulamadan geçemeyen maillere ne yapılacağını (politikasını) belirler.

![DMARC Doğrulama, Hizalama ve Politika Kararı](/blogs/img/spf-dkim-dmarc-ve-email-header-analizi/dmarc-hizalama-politika.jpeg)

DNS'te `_dmarc.ornek.com` altında `TXT` kaydı olarak yayınlanır.

Örnek bir DMARC kaydı:

```text
v=DMARC1; p=quarantine; sp=reject; pct=100; adkim=r; aspf=r; rua=mailto:dmarc@ornek.com
```

| Etiket | Anlamı |
| :--- | :--- |
| `v=DMARC1` | DMARC sürüm 1 kaydı olduğunu belirtir. |
| `p=` | Ana alan adı için politika: `none` (izle/raporla), `quarantine` (spama/karantinaya al), `reject` (doğrudan reddet). |
| `sp=` | Alt alan adları (subdomain) için politika. Belirtilmezse `p=` değeri geçerli olur. |
| `pct=` | Politikanın gelen maillerin yüzde kaçına uygulanacağı (örneğin geçiş sürecinde `pct=25` ile test edilebilir). |
| `adkim=` / `aspf=` | DKIM ve SPF için hizalama modu: `r` (relaxed) veya `s` (strict). Varsayılan `r`'dir. |
| `rua=` | Günlük toplu özet (aggregate) XML raporlarının gönderileceği adres. |
| `ruf=` | Hata detay (forensic) raporlarının gönderileceği adres. Gizlilik gerekçesiyle çoğu sağlayıcı artık bu raporu göndermez. |

### Hizalama (Alignment) Mantığı

DMARC'ta bir mailin `pass` alabilmesi için SPF veya DKIM'den **en az birinin** hem kendi kontrolünden geçmesi hem de `From:` (Header From) alan adıyla hizalanması gerekir.

* **Relaxed (`r`):** Ana alan adı eşleşiyorsa alt alan adları kabul edilir. Örneğin `From: info@ornek.com` iken `Return-Path: bulten@mail.ornek.com` veya DKIM `d=mail.ornek.com` ise hizalama başarılıdır.
* **Strict (`s`):** Alan adlarının birebir aynı olması gerekir. `ornek.com` ile `mail.ornek.com` eşleşmez.

**Not:** Bir alan adında DMARC devreye alınırken doğrudan `p=reject` ile başlamak risklidir; unutulan bir bülten servisi veya kurumsal uygulama maillerinin reddedilmesine yol açabilir. Genellikle önce `p=none` ile başlayıp `rua=` raporları izlenir, tüm meşru göndericiler SPF/DKIM tarafında doğrulandıktan sonra `p=quarantine` ve ardından `p=reject` politikasına geçilir.

## Terminal Üzerinden DNS Kontrolü

Herhangi bir alan adının e-posta doğrulama kayıtlarını terminal üzerinden `dig` komutuyla doğrudan sorgulayabiliriz.

```bash
mehmet@debian ~$ dig +short MX ornek.com
mehmet@debian ~$ dig +short TXT ornek.com
mehmet@debian ~$ dig +short TXT _dmarc.ornek.com
mehmet@debian ~$ dig +short TXT selector._domainkey.ornek.com
```

Burada `selector` kısmına, incelediğimiz mailin `DKIM-Signature` başlığındaki `s=` değerini yazmamız gerekir. Eğer SPF kaydındaki `include:` zincirini tek tek kontrol etmek istersek her dahil edilen alan adı için tekrar `dig +short TXT` sorgusu atabiliriz.

## Adım Adım Email Header Analizi

Teorideki tüm bu kontrollerin gerçek bir e-postada nasıl göründüğünü anlamak için ham başlık (raw header) verisini okumamız gerekir. Bir SOC analisti veya sistem yöneticisi şüpheli bir e-postayı incelerken ilk olarak bu bölüme bakar.

![E-posta Başlığı (Email Header) Analizi](/blogs/img/spf-dkim-dmarc-ve-email-header-analizi/email-header-analizi.jpeg)

Aşağıda phishing şüphesi taşıyan, sadeleştirilmiş örnek bir header çıktısı bulunuyor:

```text
Delivered-To: mehmet@sirket.com
Authentication-Results: mx.sirket.com;
    dkim=fail (signature verification failed) header.i=@gonderici-banka.com header.s=default;
    spf=softfail (sirket.com: domain of bulten@dis-servis.net does not designate 198.51.100.44 as permitted sender) smtp.mailfrom=bulten@dis-servis.net;
    dmarc=fail (p=REJECT sp=REJECT dis=QUARANTINE) header.from=gonderici-banka.com
Received: from mail-relay.dis-servis.net (unknown [198.51.100.44])
    by mx.sirket.com with ESMTPS id 9f8a7b6c
    Fri, 02 Jan 2027 08:45:12 +0300
Received: from [10.12.0.5] (localhost [127.0.0.1])
    by mail-relay.dis-servis.net with ESMTP id 1a2b3c4d
    Fri, 02 Jan 2027 08:45:10 +0300
Return-Path: <bulten@dis-servis.net>
From: "Guvenlik Birimi" <guvenlik@gonderici-banka.com>
Reply-To: acil-yanit@supheli-domain.xyz
To: mehmet@sirket.com
Subject: Acil: Hesabiniz Askiya Alindi
Message-ID: <99887766@mail-relay.dis-servis.net>
```

Bu başlığı incelerken şu adımları takip ederiz:

1. **`Received:` Satırlarını En Alttan Yukarıya Okumak:** E-posta her sunucudan geçtiğinde o sunucu yeni bir `Received:` başlığını en üste ekler. Dolayısıyla mailin yolculuğu en alttaki satırdan başlar. Ancak saldırganlar sahte `Received:` satırları ekleyebileceği için, bizim kendi sunucumuzun (`by mx.sirket.com`) teslim aldığı ilk satırdaki kaynak IP'yi (`198.51.100.44`) temel almak gerekir.
2. **`Authentication-Results` Bölümünü Okumak:** Alıcı sunucunun yaptığı doğrulamanın özetidir. Örnekte:
   * `dkim=fail`: İmza doğrulanamamış.
   * `spf=softfail`: Gönderen IP (`198.51.100.44`), `dis-servis.net` için yetkili değil.
   * `dmarc=fail`: Hem SPF hem DKIM geçemediği ve alan adları `gonderici-banka.com` ile hizalanmadığı için DMARC başarısız olmuş.
3. **Kırmızı Bayrakları (Red Flags) Kontrol Etmek:**
   * **`From:` ve `Return-Path:` Uyuşmazlığı:** Kullanıcı `gonderici-banka.com` görüyor ama arka plandaki zarf `dis-servis.net`.
   * **`Reply-To:` Anomalisi:** Kullanıcı "Yanıtla" dediğinde cevap tamamen farklı ve şüpheli olan `supheli-domain.xyz` adresine gidecek.
   * **`Message-ID` Uyuşmazlığı:** Mesaj kimliği `gonderici-banka.com` yerine `dis-servis.net` altyapısına ait.

**Not:** Saldırgan mailin başına kendi sahte `Authentication-Results` satırını da ekleyebilir. Analiz sırasında bu başlığın yanında yazan sunucu adının gerçekten **bizim mail sunucumuza** (`mx.sirket.com` gibi) ait olduğundan emin olmak gerekir.

Ham header çıktısını görsel olarak parçalamak için **Google Admin Toolbox (Messageheader)** veya **MXToolbox Email Header Analyzer** araçları kullanılabilir.

## Özet Karşılaştırma

| Özellik | SPF | DKIM | DMARC |
| :--- | :--- | :--- | :--- |
| **Neyi doğrular?** | Gönderen IP adresinin yetkisini | Mesaj bütünlüğünü ve sunucu imzasını | SPF/DKIM sonuçlarını ve `From:` hizalamasını |
| **DNS Kayıt Yeri** | `ornek.com` (`TXT`) | `selector._domainkey.ornek.com` (`TXT`) | `_dmarc.ornek.com` (`TXT`) |
| **Baktığı Alan** | `Envelope From` | `DKIM-Signature` (`d=`) | `Header From` (`From:`) |
| **Yönlendirme (Forwarding) Etkisi** | IP değiştiği için genelde bozulur | İçerik değişmediği sürece bozulmaz | DKIM geçerse sorun yaşamaz |
| **Politika Belirler mi?** | Doğrudan belirlemez | Belirlemez | `none`, `quarantine`, `reject` ile belirler |
| **Raporlama** | Yok | Yok | Var (`rua=` / `ruf=`) |
