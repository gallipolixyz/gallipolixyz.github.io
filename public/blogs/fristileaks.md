# FristiLeaks 1.3 Writeup

FristiLeaks 1.3, VulnHub üzerinde bulunan eski ama öğretici bir makine. Hedef basit: UID 0 (root) olup özel flag dosyasını okumak. Bu yazıda makineyi nasıl çözdüğümü, attığım her adımı ve o adımı neden attığımı anlatıyorum.

## 1. Ortamı Hazırlama

Önce kendi Kali makinemin ağ ayarlarına baktım, çünkü hedefle aynı iç ağda (host-only) olduğumdan emin olmam gerekiyordu.

```
$ ifconfig
```

![ifconfig çıktısı](/blogs/img/fristileaks-blog-writeup/01-ifconfig.png)

`eth1` arayüzünde `192.168.56.102` IP'sini gördüm, bu da host-only ağdaki benim adresimdi. Hedef makine de bu ağda olacaktı.

FristiLeaks VM'ini VirtualBox'ta başlattığımda, boot ekranı doğrudan IP adresini verdi:

![VM boot ekranı](/blogs/img/fristileaks-blog-writeup/02-vm-boot.png)

Hedefin IP'si: `192.168.56.101`. Normalde bunu netdiscover ile bulmak gerekir ama burada VM ekranından direkt görebildim.

## 2. Web Sayfasını İnceleme

Tarayıcıdan `192.168.56.101` adresine gittim.

![Ana sayfa](/blogs/img/fristileaks-blog-writeup/03-anasayfa.png)

Sayfa "KEEP CALM AND DRINK FRISTI" temalı bir açılış sayfasıydı, pek bir şey vermiyordu. Bu yüzden sayfa kaynağına baktım (view-source).

![HTML yorum](/blogs/img/fristileaks-blog-writeup/04-view-source-goal.png)

Kaynak kodda bir yorum satırında hedefin tekrar teyidi vardı: UID 0 olup flag dosyasını okumak, 4 saat içinde bitirilmesi öneriliyor. Buradan sitede gizli saklı başka ipuçları olabileceğini düşündüm ve taramaya geçtim.

## 3. Nmap Taraması

Açık portları ve servisleri görmek için:

```
$ sudo nmap -sS -sV -sC -T4 -Pn 192.168.56.101
```

![nmap sonucu](/blogs/img/fristileaks-blog-writeup/05-nmap.png)

Sonuçta sadece 80 (http, Apache 2.2.15, CentOS, PHP 5.3.3) açıktı. `-sC` script taraması sayesinde nmap `robots.txt` dosyasının var olduğunu ve içinde 3 disallow kaydı bulunduğunu da kendisi raporladı, bu da bana web yolu olarak nereye bakmam gerektiğini gösterdi.

## 4. robots.txt ile Gizli Yolları Bulma

```
http://192.168.56.101/robots.txt
```

![robots.txt içeriği](/blogs/img/fristileaks-blog-writeup/06-robots.png)

`/cola`, `/sisi`, `/beer` şeklinde üç disallow kaydı vardı. Normalde arama motorlarından gizlenmesi istenen bu yollar, aslında bana gizli sayfaların adreslerini vermiş oluyordu. Sırayla denedim.

`/cola/` adresine gittiğimde sadece bir şaka görseliyle karşılaştım:

![cola sayfası meme](/blogs/img/fristileaks-blog-writeup/07-cola-meme.png)

`/sisi` ve `/beer` de benzer şekilde boş/şaka sayfalardı, asıl iş `/fristi/` yolunda çıktı:

![fristi admin portal](/blogs/img/fristileaks-blog-writeup/08-fristi-login.png)

Burada bir "admin portal" login ekranı vardı. Kullanıcı adı ve şifre lazımdı, bunları bulmak için tekrar sayfa kaynağına döndüm.

## 5. Kaynak Kodda Encoded Şifre ve Kullanıcı Adı

View-source'ta uzun, base64'e benzeyen bir blok dikkatimi çekti:

![encoded blob](/blogs/img/fristileaks-blog-writeup/09-encoded-blob.png)

Bunu CyberChef'e götürüp Base64 decode + Render Image denedim:

![CyberChef denemesi](/blogs/img/fristileaks-blog-writeup/10-cyberchef.png)

Çıktı anlamsız bir resim/karakter dizisi gibi göründü ama aslında bu, gerçek şifrenin encode edilmiş haliydi; sadece şifre normalden garip göründüğü için ilk bakışta "bozuk" sandım. Decode çıktısı `keKkeKKeKKeKkEkkEk` idi — bu doğrudan şifre olarak kullanılabilecek bir stringdi.

Kaynak kodda biraz daha aşağıda bir TODO yorumu buldum:

![TODO yorumu - eezeepz](/blogs/img/fristileaks-blog-writeup/11-todo-eezeepz.png)

Yorumda "production için temizlememiz lazım, test kolaylığı için bazı şeyler bıraktım - by eezeepz" yazıyordu. Buradan kullanıcı adının `eezeepz` olduğunu çıkardım.

## 6. Giriş Yapma ve Dosya Yükleme

`eezeepz` kullanıcı adı ve CyberChef'te bulduğum `keKkeKKeKKeKkEkkEk` şifresiyle giriş yaptım:

![login başarılı](/blogs/img/fristileaks-blog-writeup/12-login-success.png)

Giriş başarılı oldu ve bir "upload file" linki çıktı. Bu, bir dosya yükleme zafiyeti olabileceğini düşündürdü — çünkü Apache 2.2.15 / PHP 5.3.3 gibi eski bir stack'te upload filtreleri genelde zayıf olur.

## 7. Reverse Shell Yüklemek (Burp Repeater)

PHP reverse shell'imi (pentestmonkey'in klasik script'i) hazırlayıp Burp Suite'in Repeater'ı üzerinden `do_upload.php`'ye gönderdim:

![Burp Repeater upload isteği](/blogs/img/fristileaks-blog-writeup/13-burp-upload.png)

Dosyayı doğrudan `.php` olarak değil, `php-reverse-shell.php.png` adıyla ve `Content-Type: image/png` ile gönderdim. Bunun sebebi, yükleme formunun muhtemelen sadece uzantı/MIME kontrolü yapıp dosyayı çalıştırılabilir şekilde sunucuya kaydetmesiydi; çift uzantı ile hem filtreyi atlatmayı hem de sunucunun dosyayı PHP olarak işlemesini hedefledim.

## 8. Shell Almak

Önce kendi makinemde dinleyiciyi açtım:

```
$ nc -lvnp 1234
```

Sonra tarayıcıdan yüklediğim shell dosyasına gidip tetikledim. Bağlantı geldi:

![nc reverse shell](/blogs/img/fristileaks-blog-writeup/14-nc-shell.png)

`uid=48(apache)` olarak bir shell elde ettim. Düşük yetkili bir web kullanıcısıydım, buradan yetki yükseltmem gerekiyordu.

## 9. notes.txt ve Cron Trick

Dizinde gezinirken bir not dosyası buldum:

```
$ cat notes.txt
```

![notes.txt - Jerry'nin notu](/blogs/img/fristileaks-blog-writeup/15-notes.png)

Not, "Jerry" imzalı ve admin kullanıcısından geliyordu. Özetle: bana `/usr/bin/*` dışında bir şey yok ama `chmod, df, cat, echo, ps, grep, egrep` binary'lerini `/home/admin/` altına kopyalamış. Ayrıca her dakika `/tmp/runthis` dosyasındaki komutu admin yetkisiyle çalıştıran bir cron job olduğunu, çıktının `/tmp/cronresult`'a yazıldığını söylüyordu. Bu benim için doğrudan bir yetki yükseltme yolu demekti: cron, benim yazdığım komutu admin olarak çalıştıracaktı.

Önce kimliği doğrulamak için basit bir komut koydum:

```
$ echo '/usr/bin/id' > /tmp/runthis
```

![runthis dosyasına id yazma](/blogs/img/fristileaks-blog-writeup/16-echo-runthis.png)

Bir dakika bekleyip cronresult dosyasını kontrol ettiğimde:

![cronresult - uid admin](/blogs/img/fristileaks-blog-writeup/17-cronresult-admin.png)

`uid=501(admin)` çıktısı geldi — yani cron gerçekten admin yetkisiyle komutumu çalıştırıyordu. Bunun üzerine admin'in home dizinini kendime açmak için aynı tekniği kullandım:

```
echo '/home/admin/../../bin/chmod -R 777 /home/admin' > /tmp/runthis
```

Bir dakika sonra admin dizinine girip içeriğini listeledim:

![admin dizini listesi](/blogs/img/fristileaks-blog-writeup/18-admin-dir.png)

`cronjob.py`, `cryptedpass.txt`, `cryptpass.py` ve `whoisyourgodnow.txt` dosyaları dikkatimi çekti.

## 10. Şifreleme Yöntemini Anlamak ve Şifreleri Çözmek

`cryptpass.py` dosyasının içeriğine baktım:

```
$ cat cryptpass.py
```

![cryptpass.py kodu](/blogs/img/fristileaks-blog-writeup/19-cryptpass-code.png)

Script, bir string'i önce Base64'e çeviriyor, sonra ROT13 ile kodluyordu. Yani `cryptedpass.txt` içindeki değerleri çözmek için bu işlemi ters sırayla uygulamam gerekiyordu: önce ROT13 decode, sonra Base64 decode.

```
$ python2 -c 'import base64,codecs; s="..."; print(base64.b64decode(codecs.decode(s, "rot13")[::-1]).decode())'
```

![ilk şifre çözme - thisisalsopw123](/blogs/img/fristileaks-blog-writeup/20-decode-admin.png)

Bir değer `thisisalsopw123` olarak çözüldü. `whoisyourgodnow.txt` dosyasının ismi bana ikinci bir ipucu olarak "fristigod" kullanıcısını işaret ediyordu, bu yüzden ikinci encoded değeri de aynı yöntemle çözdüm:

![ikinci şifre çözme - LetThereBeFristi](/blogs/img/fristileaks-blog-writeup/21-decode-fristigod.png)

Bu sefer çıktı `LetThereBeFristi!` oldu.

## 11. fristigod Kullanıcısına Geçiş ve Root

Bulduğum şifreyle `fristigod` kullanıcısına geçtim:

```
$ su fristigod
Password: LetThereBeFristi!
```

![su fristigod başarılı](/blogs/img/fristileaks-blog-writeup/22-su-fristigod.png)

`whoami` ile `fristigod` olduğumu doğruladım. Bu kullanıcının yetkilerine bakarken, `/var/fristigod/.secret_admin_stuff/` altında `doCom` adında bir binary olduğunu fark ettim ve `sudo -u fristi` ile çalıştırmayı denedim:

```
$ sudo -u fristi /var/fristigod/.secret_admin_stuff/doCom
```

![doCom ile root shell](/blogs/img/fristileaks-blog-writeup/23-docom-root.png)

Program bana bir kullanım (usage) mesajı verip bir "terminal_command" parametresi beklediğini gösterdi. Bunun bir komut çalıştırıcı olduğunu anlayınca parametre olarak doğrudan `/bin/bash` verdim:

```
$ sudo -u fristi /var/fristigod/.secret_admin_stuff/doCom /bin/bash
```

`whoami` çalıştırdığımda karşıma `root` çıktı. `doCom` binary'si `fristi` kullanıcısı adına sudo ile çalıştırılabiliyordu ve içeride bash spawn ettirince, binary'nin çalıştığı yetkiyle (root) bir shell elde etmiş oldum.

## 12. Flag

Son olarak root yetkisiyle flag dosyasını okudum:

```
$ cat fristileaks_secrets.txt
```

![flag](/blogs/img/fristileaks-blog-writeup/24-flag.png)

```
Flag: Y0u_kn0w_y0u_l0ve_fr1st1
```

## Özet

Makine sırasıyla şu zafiyetleri/teknikleri kullanmayı gerektirdi:
- `robots.txt` üzerinden gizli yolların keşfi
- View-source'ta unutulmuş encoded kimlik bilgileri ve kullanıcı adı ipucu
- Zayıf dosya yükleme kontrolü üzerinden PHP reverse shell yükleme (çift uzantı / MIME bypass)
- Yanlış yapılandırılmış bir cron job'ı kötüye kullanarak dosya okuma/yetki keşfi (admin uid'i ile komut çalıştırma)
- Özel (base64 + rot13) bir şifreleme yönteminin kaynak kodundan çözülerek ters mühendislikle parola elde edilmesi
- Sonunda `sudo` ile çalıştırılabilen özel bir binary (`doCom`) üzerinden komut enjeksiyonu ile root shell alınması

Baştan sona klasik bir "bilgi toplama → dosya yükleme → yanlış yapılandırılmış cron/sudo" zinciriydi, ama her adımda bir öncekinin bıraktığı ipucu bir sonrakine yön verdi.
