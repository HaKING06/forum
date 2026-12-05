# HaKING Forum

**Teknoloji, yazılım ve oyun üzerine Türkçe bir topluluk.** Kaynaklı gündemi takip et, teknik bir sorunu çözmek için deneyimini paylaş veya bir oyundaki Türkçe yama uyumluluğunu diğer üyelerle karşılaştır.

**[Forumu aç](https://forum.haking.tr/)** · [Gündem Masası](https://forum.haking.tr/gundem) · [Üye ol](https://forum.haking.tr/register)

[![HaKING Forum ana sayfası. Koyu temada konu listesi ve kategoriler.](docs/anasayfa.jpg)](https://forum.haking.tr/)

<sub>Canlı ana sayfadan alınan ekran görüntüsü · Koyu tema</sub>

## Forumda ne yapabilirsin?

| Eğer… | Buradan başla |
| --- | --- |
| Teknoloji ve oyun gündemini kaynaklarıyla takip etmek istiyorsan | [Gündem Masası](https://forum.haking.tr/gundem) ve [Haberler](https://forum.haking.tr/category/1) |
| Bir hata veya donanım sorununu çözmeye çalışıyorsan | [Sorular ve Çözümler](https://forum.haking.tr/category/4) · [Teknik soru şablonu](https://forum.haking.tr/topic/49) |
| Bir araç, oyun veya iş akışı hakkında deneyimini paylaşmak istiyorsan | [Yazılım](https://forum.haking.tr/category/3), [Oyunlar](https://forum.haking.tr/category/5) ve [Tartışmalar](https://forum.haking.tr/category/2) |
| Bir Türkçe yamanın kendi sürümünde çalışıp çalışmadığını merak ediyorsan | [Türkçe Yamalar](https://forum.haking.tr/category/6) · [Uyumluluk karnesi](https://forum.haking.tr/topic/36) |

0.9.0 ile ana sayfadaki **Türkçe yama testi**, Steam, Steam Deck ve PC Game Pass için kontrol listesi ve rapor şablonu sunar.

Herkese açık konuları ziyaretçi olarak okuyabilirsin. Konu açmak, yanıt yazmak ve diğer üyelerle sohbet etmek için [hesap oluştur](https://forum.haking.tr/register).

## Teknik bir soruyu birlikte çöz

1. **Sorunu tarif et.** Cihaz modelini, yazılım veya oyun sürümünü ve aldığın hata mesajını ekle.
2. **Denediğin adımları yaz.** Böylece diğer üyeler aynı önerileri tekrarlamadan karşılaştırılabilir yanıtlar verebilir.
3. **Sonucu konuya ekle.** Çalışan adımı ve hangi sürümde işe yaradığını belirt. Aynı sorunu arayan biri de sonuca ulaşabilsin.

Konu açarken izin verirsen **HaKING AI** kaynaklı bir ilk yanıt sunabilir. Örnekte, Windows güncellemesinin kurulmasıyla yeni Arama arayüzünün aşamalı olarak açılması arasındaki fark Microsoft’un sürüm notlarına dayanarak açıklanıyor. [Canlı yanıtı ve kaynağını incele](https://forum.haking.tr/topic/39)

<details>
<summary>Açık temada gerçek bir soru ve HaKING AI yanıtını göster</summary>

[![Windows Arama sorusu ve Microsoft kaynaklı HaKING AI yanıtı.](docs/kaynakli-yanit.jpg)](https://forum.haking.tr/topic/39)

</details>

## Depo yapısı

Bu depo, canlı forumun NodeBB arayüzü için üretilen HaKING Forum dosyalarını içerir.

| Yol | İçerik |
| --- | --- |
| [forum.css](forum.css) | Renk paletleri, açık ve koyu tema ile forum bileşenlerinin stilleri |
| [forum.js](forum.js) | Tema tercihi, kurulum menüsü ve konu oluşturucudaki forum seçenekleri |
| [brand/](brand/) | PNG marka varlıkları |
| [docs/](docs/) | Canlı forumdan alınmış README ekran görüntüleri |
| [CHANGELOG.md](CHANGELOG.md) · [VERSION](VERSION) | Bu deponun sürüm geçmişi ve güncel sürümü |

Arayüz dosyaları yayın sırasında NodeBB uygulamasındaki varlıklarla eşitlenir ve NodeBB derlemesine alınır. Bu depoyu incelerken davranışın tamamını görmek için değişiklikleri NodeBB üzerinde deneyin.

## Lisans ve marka

Bu depodaki arayüz kaynak kodu [GNU General Public License v3.0](LICENSE) kapsamında yayımlanır. HaKING Forum adı, logoları ve ekran görüntüleri arayüz kodu lisansının kapsamı dışındadır. Bunların depoda bulunması, ayrı bir marka kullanım izni vermez.

[Hakkımızda](https://forum.haking.tr/hakkinda) · [Topluluk kuralları](https://forum.haking.tr/topluluk-kurallari) · [Gizlilik](https://forum.haking.tr/gizlilik) · [Destek e-postası](mailto:forum@haking.tr)
