# HTB Oopsie
Yazar Notu : Write-up okumanın önemli yanlarından birinin de diğer insanların farklı çözüm yöntemlerini görerek farklı bakış açıları kazanmak olduğunu düşündüğüm için kendi yazdığım write-up’ları da çözüme giden en kısa yolu göstermekten ziyade, denediğim yöntemleri ve başımdan geçenleri de anlatarak yazıyorum, şimdiden keyifli okumalar.

OOPSİE :

Öncelikle verilen ip’ye nmap taraması yaparak başlıyoruz ve

![](/blogs/img/oopsie/yayin-media/image1.png)

80 portunda Apache tabanlı bir web sayfası barındırıyor.

(Question)Q1: With what kind of tool can intercept web traffic?
(Web trafiğini yakalamak ve incelemek için ne tür bir araç kullanılabilir?)

(Answer)A1: proxy

(örnek burpsuite, zaproxy)

Web sayfasını ziyaret ettiğimizde böyle bir sayfa karşılıyor bizi

![](/blogs/img/oopsie/yayin-media/image2.png)

Q2: What is the path to the directory on the webserver that returns a login page?
(Web sunucusunda giriş sayfasını döndüren dizinin yolu nedir?)

Önce login ve admin-login gibi endpoint’leri denedim ancak bir sonuç alamadım sonrasında gobuster ile bir dizin taraması yaptım.

![](/blogs/img/oopsie/yayin-media/image3.png)

Bulduğum birkaç dizinin içerisinde herhangi bir login sayfası gözükmüyordu, farklı wordlistler ile de denememe rağmen herhangi bir sonuç alamadım.

![](/blogs/img/oopsie/yayin-media/image4.png)

Artı olarak bulduğum dizinleri görüntüleme yetkim de yoktu zaten.

Sonrasında bir şeyler bulabilir miyim diye web sitesindeki network kısmından tek tek yüklenen dosyalara bakmaya başladım

![](/blogs/img/oopsie/yayin-media/image5.png)

Hepsini tek tek yeni sekmede açıp ziyaret ettikleri url’leri ve içeriklerini inceliyordum

İlk dikkatimi çeken email-decode.min.js olmuştu

![](/blogs/img/oopsie/yayin-media/image6.png)

Ancak ziyaret ettiğimde url’deki dizinleri geriye dönük her seferinde bir sonraki dizine kadar silerek cdn-cgi kısmına kadar incelediğimde her basamakta not found alıyordum ve cdn-cgi dizinine de erişim iznim yoktu yine

![](/blogs/img/oopsie/yayin-media/image7.png)

Sonrasında script.js dosyasına baktım ve

![](/blogs/img/oopsie/yayin-media/image8.png)

Sayfa boş olmasına rağmen endpoint’te login kısmını görmüştüm ve sondaki script.js kısmını silerek

![](/blogs/img/oopsie/yayin-media/image9.png)

Login ekranına ulaştım

A2: /cdn-cgi/login

Login sayfasına ulaştığımda ilk aklıma gelen tabi ki de sql injection denemekti ancak yeltenmeden önce “login as guest” ibaresi dikkatimi çekti ve tıkladım (yukarıdaki fotoğrafta)

![](/blogs/img/oopsie/yayin-media/image10.png)

Beni bu sayfa karşıladı biraz sekmelerde gezindikten sonra

![](/blogs/img/oopsie/yayin-media/image11.png)

Uploads kısmında görüntülemek için super admin yetkisi gerektiğini belirten bir ibare vardı.

Ardından Account tab’ını ziyaret ettim ve şu bilgileri gördüm

![](/blogs/img/oopsie/yayin-media/image12.png)

Access ID’yi gördükten sonra ilk aklıma gelen tabi ki de bu kimlik bilgisinin cookie üzerinden yönetilip yönetilmediğiydi ve cookie kısmını incelemeye başladım

![](/blogs/img/oopsie/yayin-media/image13.png)

Ardından Cookie üzerinden kontrol edildiğini gördüm ve birkaç cookie denemesi yaptığımda her seferinde 302 redirect alıyordum ve logout olarak beni anasayfaya atıyordu, bu kısımda 0’dan (genelde admin id 0 olur) başlayarak denemenin tarayıcı üzerinden uzun süreceğine karar verdim ve burpsuite’e geçmeye karar verdim.

Önce bu redirect olayının neyden kaynaklandığını anlamak adına küçük birkaç deneme yaptım, cookie değeri halihazırda 2233 (guest id) değerine ayarlıydı isteği burpsuitte bu şekilde gönderdiğimde aynı sayfa geliyordu ancak 1 düşürüp 2232 olarak gönderdiğimde yine 302 redirect alıyordum sonra tekrar 2233’e ayarlayıp gönderdiğimde yine sayfa geliyordu.

Buradan şu sonuca varabiliriz ; Sunucu taraflı bir oturum kontrol mekanizmasından ziyade sunucu geçersiz cookie’lerde anasayfaya yönlendirecek şekilde ayarlanmıştı yani diğer denediğim cookie’ler aslında geçersizdi, o yüzden geçerli olanı bulana kadar denemeye devam ettim.

Q3: What can be modified in Firefox to get access to the upload page?
(Dosya yükleme sayfasına erişim sağlamak için Firefox'ta ne değiştirilebilir?)

A3: cookie

![](/blogs/img/oopsie/yayin-media/image14.png)

Burp suite’ten 2000’den 2233’e kadar cookie değerlerini deneyecek bir sniper attack başlattım.

![](/blogs/img/oopsie/yayin-media/image15.png)

Ancak yine ana değerimiz 2233 hariç tüm değerler 302 döndürüyordu bu yüzden 0’dan 2233’e kadar hızlıca denemek için (burp suite community edition’da uzun sürüyor) ffuf’a geçmeye karar verdim .

![](/blogs/img/oopsie/yayin-media/image16.png)

Ancak 0’dan 2233’e kadar tüm değerleri denememe rağmen yine hiçbir sonuç alamadım.

Bu noktada sitede gözden kaçırdığım birşeyler mi var diye bakmak adına siteye geri döndüm ve incelemeye başladım.

![](/blogs/img/oopsie/yayin-media/image17.png)

Account tab’ına geri geldim ve url’deki değer dikkatimi çekti id=2 ve bunu 1’e düşürdüm.

![](/blogs/img/oopsie/yayin-media/image18.png)

Böylece adminin cookie’sini öğrenmiş olduk (34 bine kadar denemediğim sürece bulamayacakmışım zaten) ve cookie değerini değiştirip Uploads kısmını tekrar kontrol ettiğimde

Q4: What is the access ID of the admin user?
(admin kullanıcısının Access ID'si nedir?)

A4: 34322

![](/blogs/img/oopsie/yayin-media/image19.png)

Bizi bir dosya upload alanı karşılıyor. Burda ilk aklıma gelen yöntemi deneyip (url’deki dosya isimlerinde de php gördüğüm için bkz. admin.php) php shell yüklemeyi deniyorum.

Halihazırda çoğu ctf’te kullandığım en basit php shell komutu olan

![](/blogs/img/oopsie/yayin-media/image20.png)Komutundan oluşan php shell dosyamı upload ediyorum. (dilerseniz ihtiyacınıza göre hızlıca reverse shell’ler oluşturmak için kullanışlı revshells.com gibi siteleri de kullanabilirsiniz.)

Q5: On uploading a file, what directory does that file appear in on the server?
(Sunucuya bir dosya yüklendiğinde, bu dosya hangi dizinde yer alır?)

![](/blogs/img/oopsie/yayin-media/image21.png)

Ancak dosyayı yükledikten sonra tetiklemek için nereye yüklendiğini de bilmem gerekiyor ama dosya yüklendikten sonra sadece basit bir file uploaded ibaresi çıkıyordu herhangi bir upload yolu belirtmeden. Daha detaylı incelemek için burpsuite’ten dosya yüklenirken giden istekleri tek tek inceliyorum ancak yine belirli bir yükleme endpointi göremiyorum sonrasında baştaki gobuster taramasında bulduğum /uploads dizini aklıma geliyor ve

![](/blogs/img/oopsie/yayin-media/image22.png)

Ve shell dosyamın bu dizine yüklendiğini ve çalıştığını doğruluyorum. (en başta görüntüleme yetkimiz yoktu ancak artık admin’in cookie id’si ile ziyaret ettiğimiz için erişebiliyoruz.)

A5: /uploads

Q6: What is the file that contains the password that is shared with the robert user?
(Robert kullanıcısıyla ortak kullanılan parolanın bulunduğu dosya hangisidir?)

Ardından 6.sorunun cevabını aramak üzere biraz keşif yapıyorum, home dizininde robert adında bir kullanıcı buluyorum içerisinde user.txt adında bir dosya var ve bunu okuduğumda

![](/blogs/img/oopsie/yayin-media/image23.png)

![](/blogs/img/oopsie/yayin-media/image24.png)

Bu bulduğumuz muhtemelen user flag değeri (genelde ctf’lerde user flag user.txt, root flag ise root.txt dosyalarında bulunur.) ve aramaya devam ediyorum ve dizinlerde dikkatimi çeken birşey var mı diye bakıyorum. kök dizininde de dikkat çeken bir klasör ya da dosya göremedim sonrasında geri dönerek belki bir takım yapılandırma dosyaları olabilir diye web dizinini inceliyorum.

![](/blogs/img/oopsie/yayin-media/image25.png)

/var/www/html dizinindeki sitemiz olan /cdn-cgi klasörüne bakıyorum içinde login adında başka bir klasör var ve bunu görüntülediğimde

![](/blogs/img/oopsie/yayin-media/image26.png)

Şu dosyalara ulaşıyorum.

İçerilerine baktığımda admin ve index.php dosyaları sitenin anasayfasını getiriyor. Script .js dosyası ise boş dönüyor. Db.php’ye baktığımda ise başta o da boş gözüküyor ancak tarayıcıdan kaynağı görüntüle dediğimde şu tabloyla karşılaşıyorum.

![](/blogs/img/oopsie/yayin-media/image27.png)

Q7: What executible is run with the option "-group bugtracker" to identify all files owned by the bugtracker group?
(Bugtracker grubuna ait tüm dosyaları tespit etmek için -group bugtracker parametresiyle hangi çalıştırılabilir dosya kullanılır?)

Bu soruya istinaden bir arama işlevi canlandığı için find,which,where gibi komutlar aklıma geliyor ve find’i deniyorum.

![](/blogs/img/oopsie/yayin-media/image28.png)

A7: find

Dosyayı bulduktan sonra

Q8: Regardless of which user starts running the bugtracker executable, what's user privileges will use to run?
(Bugtracker çalıştırılabilir dosyasını hangi kullanıcı başlatırsa başlatsın, dosya hangi kullanıcının yetkileriyle çalışır?)

Hemen bunu öğrenmek için dosya izinlerini kontrol ediyorum ve

![](/blogs/img/oopsie/yayin-media/image29.png)

Dosyada suid biti ayarlı olduğunu görüyorum ve dosya sahibi root. (not: suid biti olması her zaman root yetkisiyle çalıştırılacağı anlamına gelmez, suid biti dosyanın sahibi kimse onun yetkileriyle çalışacağını belirtir.)

A8: root

Q9: What SUID stands for?
(SUID kısaltmasının açılımı nedir?)

A9: set owner user id

Q10: What is the name of the executable being called in an insecure manner?
(Güvenli olmayan bir yöntemle çağrılan çalıştırılabilir dosyanın adı nedir?)

Bu noktada soruya dair herhangi bir ipucu olmadığı için bize verilen dosyayı kurcalamaya karar veriyorum ne işe yaradığını anlamak için ancak url’den kullandığım shell dosya çalıştırmak için pek kullanışlı değil (shell etkileşimli olmadığı için çıktıları göremiyorum) bu yüzden tam etkileşimli bir shell alıyorum.

(Shell upgrade işlemi için inceleyebilirsiniz : <https://blog.ropnop.com/upgrading-simple-shells-to-fully-interactive-ttys/> )

Listener kuruyorum.

![](/blogs/img/oopsie/yayin-media/image30.png)

![](/blogs/img/oopsie/yayin-media/image31.png)

Ve ardından bulduğumuz şifre (Q6’daki db.php içerisinde) ile www-data (web sayfası için sistemde oluşturulan kullanıcı) kullanıcısına göre sistemde görece daha yetkili olan robert kullanıcısına geçiyoruz.

![](/blogs/img/oopsie/yayin-media/image32.png)

Ardından bize verilen suid biti ayarlı dosyayı (/usr/bin/bugtracker) çalıştırmayı deniyorum ve benden bir bug id istiyor ancak elimde bir bug id olmadığı için random bir değer girip davranışını izliyorum ve

![](/blogs/img/oopsie/yayin-media/image33.png)

/root/reports dizinine referans veriyor görüntülemeye çalıştığımda ise tabi ki yetkim olmadığı için görüntüleyemiyorum.

Verilen dosya bir ikili çalıştırılabilir dosya olduğu için içindeki çoğu değeri ascii formatında görüntüleyemeyiz muhtemelen ama okunabilir dizeleri incelemek adına Strings komutu ile dosyadaki okunabilir değerlere bakıyorum

![](/blogs/img/oopsie/yayin-media/image34.png)

Cat /root/reports/ komutunu görüyorum ve ilk olarak editör aracılığı ile bunu değiştirmek aklıma geliyor ve deniyorum

![](/blogs/img/oopsie/yayin-media/image35.png)

Ancak nano ile açtığımda değiştirilebilir bir formatta olmadığını görüyorum.

Bu noktada komut, dosyanın içinde /usr/bin/cat şeklinde (direkt komut dosyasına referans vererek) değil de direkt “cat /root/reports” şeklinde bulunduğu için cat komutu çalışınca bu komutu bizim PATH’imizden (robert kullanıcısının PATH’inden) çalıştırıyor. (PATH terminalde kullandığımız komutların çalıştırılacağı yolu belirten çevresel değişkendir, echo \$PATH ile görüntüleyebilirsiniz.) ve dosyada suid biti ayarlı olduğu için içerisinde çalışan komut root yetkileri ile çalışacaktır. bu sayede yalancı bir komut yolu ve komut ekleyerek bunu manipüle edebiliriz ve bu yetki yükseltmeye neden olur (bu yönteme PATH Hijacking deniyor.)

Bunun için cat yerine bash komutunu çalıştırmasını sağlayacağız ve bu sayede suid biti ayarlı dosyanın çalıştırdığı bash bize root yetkisiyle çalışan bir terminal sağlayacak.

Bunun için /tmp dizininde cat adında sahte bir komut dosyası oluşturup cat komutunun çalıştırıldığı PATH’i değiştirmemiz gerekiyor.

![](/blogs/img/oopsie/yayin-media/image36.png)

Oluşturduğumuz cat dosyasına bash komutunun dosya yolunu yazdık, ardından çalıştırma izni verdik (linuxta varsayılan olarak yeni oluşturulan ve internetten indirilen dosyalarda çalıştırma izni olmaz)

Ardından \$PATH değişkenini değiştirdik ve dosyamızı çalıştırdık.

Ve root terminali aldık.

![](/blogs/img/oopsie/yayin-media/image37.png)

Ardından root dizinine girip bi anlık dalgınlıkla root.txt’yi okumaya çalıştım ancak cat’i değiştirdiğimiz için tabi ki bu komut çalışmadı (bu da PATH’İ sonradan eski haline çevirmemiz gerektiğinin küçük bir hatırlatması)

Onun yerine pratik olması açısından nano ile dosyayı açtım ve root flag’i aldım.

![](/blogs/img/oopsie/yayin-media/image38.png)

User Flag : f2c74ee8db7983851ab2a96a44eb7981

(bunu daha önce user.txt dosyasında bulmuştuk soru 6da)

Root Flag : af13b0bee69f8a877c3faf667f7beacf

![](/blogs/img/oopsie/yayin-media/image39.png)

Zafiyet Neyden Kaynaklanıyordu? & Çıkarılması Gereken Dersler :

1-Cookie’ler üzerinden yönetilen oturum yapılandırması, Client-Side değiştirilebilir değerlere güvenilmesi. (Cookie manipülasyonu)

2-IDOR ile admin bilgilerine erişim (nesne bazlı yetkilendirme olmaması)

3- Uzantıları,dosya tipi ve içeriği kontrol edilmeyen bir file upload alanı (Unrestricted File Upload)

4-Yapılandırma dosyalarında açık bir şekilde saklanan credential’lar (db.php’de bulduğumuz robert kullanıcısının parolası)

5- Root kullanıcına ait suid biti ayarlanmış bir dosya (Privilege Escalation)

6-İkili dosya içindeki doğru referans verilmemiş komut ismi (PATH Hijacking)

Aslında burada sömürü tek bir zafiyetten kaynaklanmıyordu birden çok zafiyetin zincirleme kullanılması sonucu sistemde root yetkisine kadar çıkılabiliyordu.

Buraya kadar okuduysanız sonraki yazıları takip etmek için Linkedin’den Gallipoli sayfasını ve beni takibe alabilir, soru, görüş ve önerileriniz için linkedinde ilgili postun altına yorum bırakabilirsiniz, sonraki yazılarda görüşmek üzere.

Linkedin : [![Berat Öcal’ın LinkedIn profili](/blogs/img/oopsie/yayin-media/linkedin.png)](https://www.linkedin.com/in/beratocal7/)
