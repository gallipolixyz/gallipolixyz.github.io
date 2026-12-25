# TÜBİTAK BİLGE: Türkçe Yapay Zekâ Modellerinde Yeni Bir Adım

![](/blogs/img/bilge/bilge_1.png)

Yapay zekâ denildiğinde aklımıza ilk gelen araçlardan biri şüphesiz ChatGPT. Ancak yapay zekâ dünyası yalnızca sohbet botlarından ibaret değil. Arka planda çalışan dil modelleri, geliştiricilerin kendi uygulamalarını oluşturabilmeleri için önemli bir altyapı sunuyor.

TÜBİTAK BİLGEM tarafından geliştirilen **BİLGE**, tam olarak bu noktada karşımıza çıkıyor.

Peki BİLGE nedir, ne amaçla geliştirildi ve diğer büyük dil modellerinden ayrılan özellikleri nelerdir?

---

## BİLGE Nedir? ChatGPT'nin Yerli Rakibi mi?

![](/blogs/img/bilge/bilge_2.png)

Öncelikle bir noktayı netleştirelim: BİLGE, ChatGPT gibi doğrudan kullanıcıların sohbet edebileceği bir uygulama veya sohbet botu değil.

BİLGE, Türkçeyi merkeze alan açık model ailesidir. Temel amacı; yazılımcıların, araştırmacıların ve kurumların kendi ihtiyaçlarına uygun yapay zekâ uygulamaları geliştirebilmeleri için bir altyapı sunmaktır.

Örneğin bir yazılımcı BİLGE modellerini kullanarak kendi Türkçe sohbet asistanını, belge analiz sistemini veya akıllı arama uygulamasını geliştirebilir.

Yani TÜBİTAK burada doğrudan son kullanıcıya bir uygulama sunmak yerine, geliştiricilerin kendi uygulamalarını oluşturabilecekleri modelleri paylaşıyor.

---

## BİLGE'nin Modelleri Neler?

![](/blogs/img/bilge/bilge_3.png)

BİLGE ailesinde 1 milyar, 9 milyar ve 27 milyar parametre boyutlarında farklı modeller bulunuyor. Ancak bu modellerin kullanım amaçları birbirinden farklı.

* **BİLGE 1B:** Türkçe öncelikli olarak sıfırdan eğitilmiş temel model. Daha sınırlı donanım kaynaklarına yönelik bir seçenek.
* **BİLGE 9B:** Yine sıfırdan eğitilmiş, Türkçe odaklı temel dil modeli. Kurumların kendi verileriyle yapay zekâ uygulamaları geliştirebilmesine olanak tanıyor.
* **BİLGE 27B:** Gemma 3 mimarisini temel alan iki farklı modelden oluşuyor. Bunlardan biri talimatları takip edebilen genel amaçlı model, diğeri ise İngilizce-Türkçe çeviri konusunda uzmanlaşmış model.

Burada 27B ifadesinin 27 milyar parametre anlamına geldiğini belirtelim.

Peki 27 milyar parametreli bir model kulağa küçük mü geliyor?

Aslında hiç de öyle değil. Model boyutları karşılaştırılırken milyarlarca parametre ifadesini görmek yanıltıcı olabiliyor. 27B sınıfındaki bir model, sıradan bir kullanıcının kişisel bilgisayarında rahatlıkla çalıştırabileceği bir model değil. Örneğin BİLGE'nin 27B çeviri modeli için önerilen GPU belleği 96 GB ve üzeri.

Dolayısıyla açık kaynaklı olması, her bilgisayarda sorunsuz çalışabileceği anlamına gelmiyor.

---

## BİLGE'yi Diğer Modellerden Ayıran Ne? Türkçe Tokenizer!

![](/blogs/img/bilge/bilge_4.png)

Bence BİLGE'nin en dikkat çekici özelliklerinden biri burada başlıyor.

Dil modelleri, kendilerine verilen metinleri doğrudan kelimeler hâlinde işlemez. Öncelikle metinleri daha küçük parçalara ayırırlar. Bu parçalara **token**, metni bu parçalara ayıran sisteme ise **tokenizer (sözcük bölücü)** denir.

Örneğin İngilizce ağırlıklı verilerle geliştirilmiş bir model, İngilizce kelimeleri genellikle daha verimli parçalara ayırabilir. Ancak aynı model Türkçe bir metinle karşılaştığında kelimeleri birkaç farklı parçaya bölebilir.

Bunun temel nedenlerinden biri Türkçenin sondan eklemeli bir dil olmasıdır. Bir kelimeye farklı ekler getirerek çok sayıda yeni kelime ve anlam oluşturabiliyoruz.

Örneğin:

* Ev
* Evler
* Evlerimiz
* Evlerimizden

Bu kelimeler arasındaki ilişkiyi anlamak için dilin yapısını doğru şekilde ele almak gerekiyor.

İngilizce ağırlıklı tokenizer kullanan modellerde Türkçe kelimeler bazen birden fazla token'a bölünebilir. Bu durum her kelime için aynı değildir; kelimeye ve kullanılan tokenizer'a göre değişir.

BİLGE'nin 1B ve 9B modellerinde ise Türkçenin yapısı dikkate alınarak geliştirilmiş bir tokenizer kullanılıyor.

TÜBİTAK'ın paylaştığı bilgilere göre aynı Türkçe metin, bu tokenizer sayesinde yaklaşık yarı yarıya daha az token kullanılarak işlenebiliyor.

---

## Peki Daha Fazla Token Kullanılması Neden Bir Dezavantaj?

İlk bakışta birkaç token fazla kullanmanın çok önemli olmadığını düşünebilirsiniz. Ancak büyük dil modellerinde bu durumun birkaç önemli sonucu var.

**1. Daha fazla işlem yükü:** Modelin işlemesi gereken token sayısı arttıkça hesaplama ihtiyacı da artar. Bu durum yanıt sürelerini etkileyebilir.

**2. Daha fazla maliyet:** API üzerinden kullanılan modellerde ücretlendirme genellikle token miktarı üzerinden yapılır. Aynı metnin daha fazla token'a bölünmesi, kullanım maliyetini artırabilir.

**3. Daha az verimli bağlam kullanımı:** Modellerin bir seferde işleyebildiği metin miktarının bir sınırı vardır. Buna *context window* (bağlam penceresi) denir. Aynı metin daha fazla token tükettiğinde bu sınıra daha çabuk ulaşılır.

Kısacası Türkçeye uygun bir tokenizer kullanılması yalnızca kelimelerin daha düzgün işlenmesini sağlamaz; aynı zamanda kaynakların daha verimli kullanılmasına da yardımcı olur.

---

## Türkçe Yerelleştirme ve Çeviri Konusunda Ne Sunuyor?

BİLGE'nin bir diğer önemli tarafı Türkçe diline ve yerel bağlama odaklanması.

Genel amaçlı büyük dil modelleri çok geniş bir dil yelpazesinde başarılı sonuçlar üretebilse de Türkçe deyimler, kültürel ifadeler ve bazı yerel anlamlar söz konusu olduğunda her zaman beklenen sonucu veremeyebiliyor.

BİLGE'nin özellikle Türkçe odaklı geliştirilmiş modelleri bu noktada avantaj sağlamayı hedefliyor.

Özellikle 27B çeviri modeli, İngilizce ve Türkçe arasında çift yönlü çeviri yapmak üzere uzmanlaştırılmış durumda. Yalnızca kelimeleri çevirmek yerine cümlenin bağlamını ve kültürel ifadeleri korumaya odaklanıyor.

Bu da Türkçe yerelleştirme çalışmaları yapan geliştiriciler için önemli bir alternatif oluşturuyor.

---

## BİLGE'yi Kendi Bilgisayarımızda Kullanabilir miyiz?

Evet! BİLGE modellerinin önemli özelliklerinden biri de kendi altyapınızda çalıştırılabilmeleri.

Modelleri indirerek uygun donanım ve yazılımlarla kendi bilgisayarınızda veya sunucunuzda çalıştırabilirsiniz.

Bunun önemli avantajlarından biri de veri gizliliği. Modeli yerel olarak çalıştırdığınızda girdiğiniz verilerin harici bir yapay zekâ servisine gönderilmesi gerekmiyor. Böylece özellikle hassas verilerle çalışan kurumlar kendi altyapıları üzerinde çözümler geliştirebiliyor.

Ancak burada modelin donanım gereksinimlerini göz önünde bulundurmak gerekiyor. Her modelin bellek ve işlem gücü ihtiyacı farklı.

BİLGE modellerine ve teknik detaylarına TÜBİTAK'ın resmî internet sitesi üzerinden ulaşabilirsiniz:

* [TÜBİTAK BİLGE](https://www.bilge.gov.tr/)

---

## Sonuç

![](/blogs/img/bilge/bilge_5.webp)

BİLGE'yi ChatGPT ile yarıştırmak veya mevcut devasa yapay zekâ modellerinin yerini alacağını düşünmek şu aşamada doğru bir yaklaşım olmaz.

Asıl önemli olan, Türkçe odaklı modellerin geliştiricilerin kullanımına sunulması ve ülkemizde yapay zekâ ekosisteminin gelişmesine katkı sağlaması.

Özellikle Türkçeye özel tokenizer yaklaşımı, yerel kullanım imkânı ve farklı ihtiyaçlara yönelik model seçenekleri BİLGE'yi takip edilmeye değer bir proje hâline getiriyor.

Belki bugün doğrudan son kullanıcıların hayatına dokunan bir sohbet uygulaması değil. Ancak yarın geliştirilecek birçok Türkçe yapay zekâ uygulamasının arkasındaki altyapılardan biri olabilir.
