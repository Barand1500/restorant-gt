import type { RehberKart } from '@/admin/ortak/AdminRehberModal';
import { masterSekmeRehberBul } from '@/admin/veri/adminMasterRehberleri';

export interface ModulRehber {
  baslik: string;
  altBaslik: string;
  bolumBaslik: string;
  kartlar: RehberKart[];
  ipucu?: string;
}

export const ADMIN_MODUL_REHBERLERI: Record<string, ModulRehber> = {
  master: {
    baslik: 'Master — Genel Bakış',
    altBaslik: 'Organizasyon ve lisans yönetimi',
    bolumBaslik: 'Master modülü',
    kartlar: [
      {
        ikon: 'sekmeler',
        baslik: 'Sekmeler',
        aciklama:
          'Sol menüden Modüller, Bayiler, Firmalar, Şubeler, Kullanıcılar, Paketler ve Lisanslar sekmelerine geçin. Her sekmenin kendi rehberi vardır.',
        renk: 'mavi',
      },
      {
        ikon: 'bayi',
        baslik: 'Hiyerarşi',
        aciklama: 'Bayi → Firma → Şube zinciri organizasyonu tanımlar. Kullanıcılar ve lisanslar bu yapıya bağlanır.',
        renk: 'mor',
      },
      {
        ikon: 'soru',
        baslik: 'Bu rehber',
        aciklama: 'Alt çubuktaki ? veya F1 ile açılan yardım, bulunduğunuz sekmeye göre değişir.',
        renk: 'turuncu',
      },
    ],
  },

  kullanicilar: {
    baslik: 'Kullanıcı Rehberi',
    altBaslik: 'Panel kullanıcıları',
    bolumBaslik: 'Kullanıcılar',
    kartlar: [
      {
        ikon: 'kullanici',
        baslik: 'Kullanıcı Ekleme',
        aciklama: 'E-posta, ad soyad ve rol ile yeni kullanıcı oluşturun. Şifre ilk girişte belirlenir.',
        renk: 'mor',
      },
      {
        ikon: 'yetki',
        baslik: 'Roller',
        aciklama: 'Her kullanıcıya ADMIN, EDITOR vb. rol atanır. Yetkiler Roller modülünden yönetilir.',
        renk: 'mavi',
      },
      {
        ikon: 'duraklat',
        baslik: 'Aktif / Pasif',
        aciklama: 'Pasif kullanıcılar panele giriş yapamaz.',
        renk: 'turuncu',
      },
    ],
  },

  roller: {
    baslik: 'Rol Rehberi',
    altBaslik: 'Yetki ve erişim kontrolü',
    bolumBaslik: 'Roller ve Yetkiler',
    kartlar: [
      {
        ikon: 'yetki',
        baslik: 'Rol Tanımları',
        aciklama: 'Her rol hangi modüllere erişebileceğini belirler. Sadece admin kullanıcılar düzenleyebilir.',
        renk: 'mor',
      },
      {
        ikon: 'onay-daire',
        baslik: 'Yetki Matrisi',
        aciklama: 'Modül bazlı okuma/yazma yetkilerini işaretleyin ve kaydedin.',
        renk: 'yesil',
      },
    ],
    ipucu: 'MÜŞTERİ rolü site müşterileri içindir; admin paneline erişemez.',
  },

  ayarlar: {
    baslik: 'Sistem Rehberi',
    altBaslik: 'Panel ve site durumu',
    bolumBaslik: 'Sistem Ayarları',
    kartlar: [
      {
        ikon: 'dunya',
        baslik: 'Site Durumu',
        aciklama: 'Site aktif/pasif ve bakım modu buradan yönetilir. Bakım modunda ziyaretçilere mesaj gösterilir.',
        renk: 'mavi',
      },
      {
        ikon: 'baglanti',
        baslik: 'Domain',
        aciklama: 'Özel domain tanımlayabilirsiniz. DNS ayarları sunucu tarafında yapılmalıdır.',
        renk: 'mor',
      },
      {
        ikon: 'log',
        baslik: 'Log Saklama',
        aciklama: 'İşlem loglarının kaç gün tutulacağını belirleyin.',
        renk: 'camgobegi',
      },
    ],
  },

  tanimlar: {
    baslik: 'Tanımlar Rehberi',
    altBaslik: 'Restoran operasyon ayarları',
    bolumBaslik: 'Tanımlar',
    kartlar: [
      {
        ikon: 'pano',
        baslik: 'Sekmeler',
        aciklama:
          'Sol menüden Tanımlar, Kullanıcılar, Masa Grupları, Barkod, Diğer, Paket Servisi Ücretleri, SMS Ayarları ve Restoran Durumu sekmelerine geçin.',
        renk: 'mavi',
      },
      {
        ikon: 'restoran',
        baslik: 'Restoran kapsamı',
        aciklama: 'Bu bölüm şube/restoran operasyon tanımlarını içerir; panel kullanıcı yönetiminden ayrıdır.',
        renk: 'mor',
      },
    ],
  },

  loglar: {
    baslik: 'Log Rehberi',
    altBaslik: 'İşlem geçmişi',
    bolumBaslik: 'Log Takibi',
    kartlar: [
      {
        ikon: 'log',
        baslik: 'Log Kayıtları',
        aciklama: 'Panelde yapılan işlemler (kaydet, sil, modül açma) otomatik loglanır.',
        renk: 'mavi',
      },
      {
        ikon: 'arama',
        baslik: 'Filtreleme',
        aciklama: 'Modül veya işlem tipine göre logları inceleyin.',
        renk: 'mor',
      },
    ],
    ipucu: 'Görev çubuğundaki tray ikonundan veya alt aksiyon çubuğundan Loglar modülüne ulaşabilirsiniz.',
  },

  'sekme-yonetimi': {
    baslik: 'Sekme Yönetimi Rehberi',
    altBaslik: 'Panel sekmelerini özelleştirin',
    bolumBaslik: 'Sekme Yönetimi',
    kartlar: [
      {
        ikon: 'cetvel',
        baslik: 'Sekme Boyutu',
        aciklama: 'Sekme genişliği ve yüksekliğini ayarlayın. Değişiklikler üst sekme çubuğunda anında yansır.',
        renk: 'mavi',
      },
      {
        ikon: 'degistir',
        baslik: 'Yan Yana Görünüm',
        aciklama: 'İlgili sekmeleri gruplayarak aynı anda iki modülü yan yana açabilirsiniz.',
        renk: 'mor',
      },
      {
        ikon: 'pencere',
        baslik: 'Ayrı Pencere',
        aciklama: 'Sekmeyi aşağı sürükleyerek yüzen pencere olarak ayırabilirsiniz.',
        renk: 'turuncu',
      },
    ],
    ipucu: 'Ayarlar tarayıcıda saklanır; farklı cihazlarda ayrı yapılandırma gerekir.',
  },

  'kisayol-ayarlari': {
    baslik: 'Kısayol Ayarları Rehberi',
    altBaslik: 'Klavye kısayollarını düzenleyin',
    bolumBaslik: 'Kısayol Ayarları',
    kartlar: [
      {
        ikon: 'klavye',
        baslik: 'Kısayol Atama',
        aciklama: 'Kaydet, önizle ve yardım gibi aksiyonlara özel tuş kombinasyonları tanımlayın.',
        renk: 'yesil',
      },
      {
        ikon: 'kitap',
        baslik: 'F1 Yardım',
        aciklama: 'Varsayılan F1 tuşu modül rehberini açar. İsterseniz farklı bir tuşa atayabilirsiniz.',
        renk: 'mavi',
      },
    ],
    ipucu: 'Çakışan kısayollar uyarı verir; kaydetmeden önce kontrol edin.',
  },

  'veri-yedekleme': {
    baslik: 'Yedekleme Rehberi',
    altBaslik: 'Veri güvenliği',
    bolumBaslik: 'Veri Yedekleme',
    kartlar: [
      {
        ikon: 'kaydet',
        baslik: 'Yedek Oluşturma',
        aciklama: 'Mevcut site verilerinin anlık yedeğini alın. JSON, SQL veya ZIP formatında indirilebilir.',
        renk: 'yesil',
      },
      {
        ikon: 'indir',
        baslik: 'Geri Yükleme',
        aciklama: 'Önceki yedek dosyasını seçerek verileri geri yükleyin. Dikkatli kullanın.',
        renk: 'turuncu',
      },
    ],
    ipucu: 'Düzenli yedek almayı alışkanlık haline getirin.',
  },

  'urunler-tanimlari': {
    baslik: 'Ürün Tanımları Rehberi',
    altBaslik: 'Ürün kartları ve seçenekler',
    bolumBaslik: 'Ürünler Tanımları',
    kartlar: [
      {
        ikon: 'restoran',
        baslik: 'Ürün Kartı',
        aciklama:
          'Sol listeden ürün seçin veya Yeni ile kart oluşturun. Kod, ad, fiyat, KDV ve grup bilgilerini doldurun.',
        renk: 'mavi',
      },
      {
        ikon: 'eklenti',
        baslik: 'Seviye & Seçenekler',
        aciklama:
          'Combo ve menü ürünlerinde 1./2. seviye seçimler ile ek seçenek satırlarını tanımlayın.',
        renk: 'mor',
      },
      {
        ikon: 'pano',
        baslik: 'Liste Görünümü',
        aciklama: 'Sağ üstteki Liste/Kart geçişi veya alt çubuktaki önizle ile tüm ürünleri tablo halinde görün.',
        renk: 'turuncu',
      },
    ],
  },

  'yazici-tanimlari': {
    baslik: 'Yazıcı Tanımları Rehberi',
    altBaslik: 'Çıktı yönlendirme kuralları',
    bolumBaslik: 'Yazıcı Tanımları',
    kartlar: [
      {
        ikon: 'mutfak',
        baslik: 'Mutfak Çıktıları',
        aciklama:
          'Bilgisayar, masa prefix, garson ve ürün eşleşmesine göre mutfak yazıcısı veya mutfak ekranı tanımlayın.',
        renk: 'turuncu',
      },
      {
        ikon: 'fis',
        baslik: 'Pusula & Adisyon',
        aciklama: 'Pusula ve resmi adisyon sekmelerinde bilgisayar + garson → yazıcı eşleştirmesi yapın.',
        renk: 'mavi',
      },
      {
        ikon: 'yildiz-kutu',
        baslik: 'Tümü (*)',
        aciklama: 'Alan yanındaki Tümü butonu veya * değeri, o alan için tüm kayıtları kapsar.',
        renk: 'mor',
      },
    ],
  },

  'tarilacak-urunler': {
    baslik: 'Tartılacak Ürünler Rehberi',
    altBaslik: 'Gramajla satılan ürünler',
    bolumBaslik: 'Tartılacak Ürünler',
    kartlar: [
      {
        ikon: 'terazi',
        baslik: 'Ürün işaretleme',
        aciklama: 'Satıra tıklayarak ürünü tartılı olarak işaretleyin. Kasada gramaj girişi açılır.',
        renk: 'mavi',
      },
      {
        ikon: 'arama',
        baslik: 'Arama ve filtre',
        aciklama: 'Ürün adı, stok kodu veya gruba göre arayın. Filtredekileri toplu seç/kaldır kullanın.',
        renk: 'mor',
      },
      {
        ikon: 'klasor',
        baslik: 'Grup seçimi',
        aciklama: 'Grup başlığındaki kutucukla o gruptaki tüm ürünleri tek seferde seçebilirsiniz.',
        renk: 'turuncu',
      },
    ],
  },

  'menu-tanimlari': {
    baslik: 'Menü Tanımları Rehberi',
    altBaslik: 'Menü grupları ve kategori hiyerarşisi',
    bolumBaslik: 'Menü Tanımları',
    kartlar: [
      {
        ikon: 'klasor',
        baslik: 'Menü ve Kategoriler',
        aciklama: 'Menü başlıklarını ve alt kategorileri oluşturup kasa ile QR menü sıralamasını belirleyin.',
        renk: 'mavi',
      },
      {
        ikon: 'restoran',
        baslik: 'Ürün Bağlantısı',
        aciklama: 'Tanımlı ürünleri ilgili menü gruplarına bağlayarak satış ekranlarını düzenli tutun.',
        renk: 'yesil',
      },
    ],
    ipucu: 'Değişiklikleri uyguladıktan sonra alt aksiyon çubuğundaki Kaydet ile kaydedin.',
  },

  'cari-tanimlari': {
    baslik: 'Cari Tanımları Rehberi',
    altBaslik: 'Müşteri ve tedarikçi hesap kartları',
    bolumBaslik: 'Cari Tanımları',
    kartlar: [
      {
        ikon: 'kullanici',
        baslik: 'Cari Kartlar',
        aciklama: 'Açık hesap müşterileri ve tedarikçiler için unvan, vergi ve iletişim bilgilerini kaydedin.',
        renk: 'mavi',
      },
      {
        ikon: 'kart',
        baslik: 'Bakiye ve Limit',
        aciklama: 'Cari hesaplara risk limiti tanımlayın ve açık hesap hareketlerini kolayca takip edin.',
        renk: 'turuncu',
      },
    ],
    ipucu: 'Cari kartları açık hesap tahsilatları ve e-fatura kesimlerinde doğrudan kullanılır.',
  },

  'happy-hour-fiyat-listeleri': {
    baslik: 'Happy Hour / Fiyat Listeleri Rehberi',
    altBaslik: 'Saatlik ve dönemsel özel fiyatlar',
    bolumBaslik: 'Happy Hour / Fiyat Listeleri',
    kartlar: [
      {
        ikon: 'alarm',
        baslik: 'Saat ve Gün Kuralı',
        aciklama: 'Belirli gün ve saat aralıklarında otomatik devreye giren indirim veya özel fiyat tarifeleri tanımlayın.',
        renk: 'turuncu',
      },
      {
        ikon: 'etiket',
        baslik: 'Tarife Yönetimi',
        aciklama: 'Farklı fiyat listeleri arasında geçiş yapın ve kapsanan ürün gruplarını seçin.',
        renk: 'mavi',
      },
    ],
    ipucu: 'Çakışan saat aralıklarında öncelik sırasını kontrol edin.',
  },

  favoriler: {
    baslik: 'Favoriler Rehberi',
    altBaslik: 'Kasa hızlı erişim ürünleri',
    bolumBaslik: 'Favoriler',
    kartlar: [
      {
        ikon: 'yildiz',
        baslik: 'Hızlı Erişim Tuşları',
        aciklama: 'En çok satılan ürünleri favori listesine ekleyerek sipariş ekranında tek dokunuşla erişim sağlayın.',
        renk: 'turuncu',
      },
      {
        ikon: 'sekmeler',
        baslik: 'Sıralama',
        aciklama: 'Favori gruplarını ve ürün dizilimini kasiyer kullanım alışkanlıklarına göre düzenleyin.',
        renk: 'mavi',
      },
    ],
    ipucu: 'Favorilere eklenen ürünler tüm bağlı satış terminallerinde hızlı sekmede görünür.',
  },

  'odeme-gruplari': {
    baslik: 'Ödeme Grupları Rehberi',
    altBaslik: 'Ödeme türleri ve tahsilat kanalları',
    bolumBaslik: 'Ödeme Grupları',
    kartlar: [
      {
        ikon: 'kart',
        baslik: 'Ödeme Tipleri',
        aciklama: 'Nakit, kredi kartı, yemek kartı ve online ödeme seçeneklerini gruplayıp aktif/pasif durumlarını yönetin.',
        renk: 'yesil',
      },
      {
        ikon: 'hesap-makinesi',
        baslik: 'Muhasebe Eşleşmesi',
        aciklama: 'Gün sonu ve tahsilat raporlarının doğru ayrışması için ödeme grup kodlarını eksiksiz girin.',
        renk: 'mavi',
      },
    ],
    ipucu: 'Pasif yapılan ödeme türleri yeni adisyon kapanışlarında listelenmez.',
  },

  'urun-eslestir': {
    baslik: 'Ürün Eşleştir Rehberi',
    altBaslik: 'Harici platform ve entegrasyon eşleşmeleri',
    bolumBaslik: 'Ürün Eşleştirme',
    kartlar: [
      {
        ikon: 'baglanti',
        baslik: 'Platform Eşleştirme',
        aciklama: 'Yemek sipariş portalları ve harici ERP kodlarıyla kendi ürün kartlarınızı birebir eşleştirin.',
        renk: 'mavi',
      },
      {
        ikon: 'onay-daire',
        baslik: 'Doğrulama',
        aciklama: 'Eşleşmemiş ürünleri filtreleyerek sipariş aktarım hatalarının önüne geçin.',
        renk: 'yesil',
      },
    ],
    ipucu: 'Yeni eklenen her ürünün entegrasyon kodunu burada eşleştirmeyi unutmayın.',
  },

  'e-fatura-ayarlari': {
    baslik: 'E-Fatura Ayarları Rehberi',
    altBaslik: 'E-Fatura ve E-Arşiv entegrasyonu',
    bolumBaslik: 'E-Fatura Ayarları',
    kartlar: [
      {
        ikon: 'fis',
        baslik: 'Entegratör Bilgileri',
        aciklama: 'Servis sağlayıcı kullanıcı adı, şifre, VKN/TCKN ve seri numarası ayarlarını yapılandırın.',
        renk: 'mavi',
      },
      {
        ikon: 'belge',
        baslik: 'Belge Kuralları',
        aciklama: 'E-Arşiv ve E-Fatura gönderim limitlerini, otomatik kesim ve test/canlı ortam seçeneklerini belirleyin.',
        renk: 'mor',
      },
    ],
    ipucu: 'Canlı ortama geçmeden önce test bağlantısı ile kimlik bilgilerini doğrulayın.',
  },

  'marslanacak-urunler': {
    baslik: 'Marşlanacak Ürünler Rehberi',
    altBaslik: 'Mutfak hazırlık ve marş bildirimleri',
    bolumBaslik: 'Marşlanacak Ürünler',
    kartlar: [
      {
        ikon: 'mutfak',
        baslik: 'Marş Kuralları',
        aciklama: 'Sipariş verildikten sonra mutfağa marş komutuyla gönderilecek ürünleri ve bekleme önceliklerini işaretleyin.',
        renk: 'turuncu',
      },
      {
        ikon: 'bildirim',
        baslik: 'Yazıcı ve Ekran Bildirimi',
        aciklama: 'Marş tetiklendiğinde ilgili mutfak yazıcısına veya Mutfak Ekranına (KDS) bildirim düşmesini sağlayın.',
        renk: 'mavi',
      },
    ],
    ipucu: 'Başlangıç ve ana yemek akışını ayırmak için marşlanacak ürünleri kategori bazlı seçebilirsiniz.',
  },

  'gun-sonu': {
    baslik: 'Gün Sonu Raporu Rehberi',
    altBaslik: 'Kasa kapanışı ve günlük mali özet',
    bolumBaslik: 'Gün Sonu Raporu',
    kartlar: [
      {
        ikon: 'ay',
        baslik: 'Kapanış Özeti',
        aciklama: 'Seçilen tarih ve vardiya için toplam ciro, ödeme dağılımı, indirimler ve KDV özetini inceleyin.',
        renk: 'mavi',
      },
      {
        ikon: 'yazici',
        baslik: 'Çıktı ve Karşılaştırma',
        aciklama: 'Gün sonu fişini yazdırabilir veya önceki günlerin kapanış kayıtlarıyla karşılaştırabilirsiniz.',
        renk: 'turuncu',
      },
    ],
    ipucu: 'Kasa kapanışı yapılmadan açık kalan masalar gün sonu toplamına dahil edilmez.',
  },

  'gunluk-toplamlar': {
    baslik: 'Günlük Toplamlar Rehberi',
    altBaslik: 'Tarih bazlı satış ve tahsilat',
    bolumBaslik: 'Günlük Toplamlar',
    kartlar: [
      {
        ikon: 'takvim',
        baslik: 'Tarih Aralığı Analizi',
        aciklama: 'Seçilen tarih aralığındaki her günün net satış, vergi, iade ve tahsilat tutarlarını yan yana görün.',
        renk: 'mavi',
      },
      {
        ikon: 'grafik',
        baslik: 'Ödeme Kırılımı',
        aciklama: 'Gün bazında nakit, kart ve diğer ödeme gruplarının ağırlığını inceleyin.',
        renk: 'yesil',
      },
    ],
    ipucu: 'Yoğun ve sakin günleri kıyaslamak için haftalık tarih aralığı seçebilirsiniz.',
  },

  'ozet-ciro': {
    baslik: 'Özet Ciro Raporu Rehberi',
    altBaslik: 'Dönemsel ciro ve tahsilat görünümü',
    bolumBaslik: 'Özet Ciro',
    kartlar: [
      {
        ikon: 'para',
        baslik: 'Net ve Brüt Ciro',
        aciklama: 'Belirli dönemdeki toplam ciroyu, ikram/iskonto düşüldükten sonraki net tutarla birlikte izleyin.',
        renk: 'yesil',
      },
      {
        ikon: 'trend',
        baslik: 'Şube ve Kanal Kırılımı',
        aciklama: 'Salon, paket servis ve gel-al kanallarının toplam ciroya katkısını karşılaştırın.',
        renk: 'mavi',
      },
    ],
    ipucu: 'Ödeme türlerine göre detaylı ayrım için ilgili satırların detayını açabilirsiniz.',
  },

  'masalara-gore-ciro': {
    baslik: 'Masalara Göre Ciro Rehberi',
    altBaslik: 'Bölge ve masa bazlı performans',
    bolumBaslik: 'Masalara Göre Ciro',
    kartlar: [
      {
        ikon: 'masa',
        baslik: 'Masa Performansı',
        aciklama: 'Her masanın ve salon bölgesinin ürettiği toplam ciro, adisyon sayısı ve ortalama sepet tutarını görün.',
        renk: 'mavi',
      },
      {
        ikon: 'arama',
        baslik: 'Bölge Filtresi',
        aciklama: 'Bahçe, teras veya iç salon gibi gruplara göre filtreleyerek masa verimliliğini analiz edin.',
        renk: 'mor',
      },
    ],
    ipucu: 'Düşük ciro üreten masaları tespit ederek yerleşim planını optimize edebilirsiniz.',
  },

  'personel-tahsilat-raporu': {
    baslik: 'Personel Tahsilat Raporu Rehberi',
    altBaslik: 'Garson ve kasiyer bazlı tahsilat',
    bolumBaslik: 'Personel Tahsilat Raporu',
    kartlar: [
      {
        ikon: 'kullanici',
        baslik: 'Personel Bazlı Özet',
        aciklama: 'Her personelin kapattığı adisyon sayısı, nakit/kart tahsilat toplamı ve bahşiş/indirim tutarlarını inceleyin.',
        renk: 'mavi',
      },
      {
        ikon: 'onay-daire',
        baslik: 'Vardiya Mutabakatı',
        aciklama: 'Kasiyer ve garsonların vardiya tesliminde kasa sayımıyla sistem kayıtlarını doğrulayın.',
        renk: 'yesil',
      },
    ],
    ipucu: 'Belirli bir personelin tekil hareketlerini görmek için personel filtresini kullanın.',
  },

  'faaliyet-raporu': {
    baslik: 'Faaliyet Raporu Rehberi',
    altBaslik: 'Genel işletme operasyon özeti',
    bolumBaslik: 'Faaliyet Raporu',
    kartlar: [
      {
        ikon: 'trend',
        baslik: 'Operasyon Göstergeleri',
        aciklama: 'Toplam satış, misafir sayısı, ortalama adisyon tutarı ve gider dengesini tek raporda izleyin.',
        renk: 'yesil',
      },
      {
        ikon: 'grafik',
        baslik: 'Kategori Payları',
        aciklama: 'Yiyecek, içecek ve yan ürün gruplarının toplam faaliyet içindeki oranlarını görün.',
        renk: 'turuncu',
      },
    ],
    ipucu: 'Üst yönetime sunulacak dönemsel özetler için tarih aralığını ay başından bugüne seçebilirsiniz.',
  },

  'aktif-masalar': {
    baslik: 'Aktif Masalar Rehberi',
    altBaslik: 'Anlık açık ve dolu masalar',
    bolumBaslik: 'Aktif Masalar',
    kartlar: [
      {
        ikon: 'aktif-nokta',
        baslik: 'Canlı Masa Durumu',
        aciklama: 'Şu anda açık olan tüm masaları, açılış saatini, sorumlu garsonu ve biriken adisyon tutarını izleyin.',
        renk: 'yesil',
      },
      {
        ikon: 'saat',
        baslik: 'Bekleme Süresi',
        aciklama: 'Uzun süredir işlem görmeyen veya kapanışı geciken masaları kolayca fark edin.',
        renk: 'turuncu',
      },
    ],
    ipucu: 'Anlık salon takibi için verileri düzenli olarak yenileyin.',
  },

  'fiyat-listesi': {
    baslik: 'Fiyat Listesi Raporu Rehberi',
    altBaslik: 'Güncel ürün satış fiyatları',
    bolumBaslik: 'Fiyat Listesi Raporu',
    kartlar: [
      {
        ikon: 'etiket',
        baslik: 'Fiyat Kontrolü',
        aciklama: 'Tüm ürünlerin güncel satış fiyatlarını, KDV oranlarını ve dahil oldukları fiyat gruplarını listeleyin.',
        renk: 'mavi',
      },
      {
        ikon: 'yazici',
        baslik: 'Dışa Aktarım ve Baskı',
        aciklama: 'Fiyat listesini yazdırarak veya dışa aktararak menü baskısı ve fiyat denetimi yapın.',
        renk: 'mor',
      },
    ],
    ipucu: 'Eksik veya sıfır fiyatlı ürünleri hızlıca yakalamak için listeyi fiyata göre sıralayın.',
  },

  'gider-gelir-kayitlari-raporu': {
    baslik: 'Gider-Gelir Kayıtları Raporu Rehberi',
    altBaslik: 'Kasa dışı gelir ve masraf hareketleri',
    bolumBaslik: 'Gider-Gelir Kayıtları',
    kartlar: [
      {
        ikon: 'defter',
        baslik: 'Gelir ve Masraf Kalemleri',
        aciklama: 'Kasadan yapılan nakit ödemeleri, tedarikçi çıkışlarını ve ek kasa girişlerini tarih sırasıyla inceleyin.',
        renk: 'turuncu',
      },
      {
        ikon: 'para',
        baslik: 'Net Kasa Dengesi',
        aciklama: 'Toplam gelir ve gider farkının kasa bakiyesine etkisini anlık görün.',
        renk: 'yesil',
      },
    ],
    ipucu: 'Açıklama ve kategori alanları eksiksiz tutulduğunda muhasebe mutabakatı hızlanır.',
  },

  'acik-hesap-listesi': {
    baslik: 'Açık Hesap Listesi Rehberi',
    altBaslik: 'Ödenmemiş cari ve veresiye hesaplar',
    bolumBaslik: 'Açık Hesap Listesi',
    kartlar: [
      {
        ikon: 'pano',
        baslik: 'Bekleyen Bakiyeler',
        aciklama: 'Açık hesaba atılmış adisyonları, cari müşteri bilgisini ve kalan borç tutarlarını takip edin.',
        renk: 'turuncu',
      },
      {
        ikon: 'takvim',
        baslik: 'Vade ve Tahsilat Takibi',
        aciklama: 'Tarih aralığı ve müşteri adına göre filtreleme yaparak gecikmiş alacakları tespit edin.',
        renk: 'mavi',
      },
    ],
    ipucu: 'Tahsilat alınan açık hesaplar ilgili cari kart üzerinden kapatılmalıdır.',
  },

  'silinen-siparisler': {
    baslik: 'Silinen Siparişler Rehberi',
    altBaslik: 'İptal ve silme denetim kayıtları',
    bolumBaslik: 'Silinen Siparişler',
    kartlar: [
      {
        ikon: 'sil',
        baslik: 'İptal Denetimi',
        aciklama: 'Hangi ürünün, hangi masadan, hangi personel tarafından ve hangi saatte silindiğini ayrıntılı görün.',
        renk: 'turuncu',
      },
      {
        ikon: 'kalkan',
        baslik: 'Suistimal Kontrolü',
        aciklama: 'Yetkili onaylı veya mutfak çıktısı sonrası yapılan iptalleri inceleyerek stok/kasa kaçağını önleyin.',
        renk: 'mor',
      },
    ],
    ipucu: 'Yüksek tutarlı iptallerin neden açıklamalarını düzenli olarak kontrol edin.',
  },

  'satis-raporu': {
    baslik: 'Satış Raporu Rehberi',
    altBaslik: 'Detaylı ürün ve adisyon satışları',
    bolumBaslik: 'Satış Raporu',
    kartlar: [
      {
        ikon: 'sepet',
        baslik: 'Ürün Bazlı Detay',
        aciklama: 'Satılan ürünlerin adet, birim fiyat, indirim ve toplam tutar kırılımlarını detaylı görüntüleyin.',
        renk: 'mavi',
      },
      {
        ikon: 'arama',
        baslik: 'Grup ve Tarih Filtresi',
        aciklama: 'Menü grubu, ödeme tipi veya tarih aralığına göre satış performansını süzün.',
        renk: 'yesil',
      },
    ],
    ipucu: 'En çok kazandıran ve en çok satılan ürünleri belirlemek için miktara göre sıralayabilirsiniz.',
  },

  'satis-toplamlari': {
    baslik: 'Satış Toplamları Rehberi',
    altBaslik: 'Kategori ve dönem toplamları',
    bolumBaslik: 'Satış Toplamları',
    kartlar: [
      {
        ikon: 'grafik',
        baslik: 'Toplu Özet',
        aciklama: 'Ürün ve kategori gruplarının toplam satış miktarlarını ve ciro paylarını özet tablo halinde görün.',
        renk: 'mavi',
      },
      {
        ikon: 'trend',
        baslik: 'Dönem Kıyaslama',
        aciklama: 'Farklı tarih aralıklarını inceleyerek mevsimsel ve kampanya etkilerini ölçün.',
        renk: 'mor',
      },
    ],
    ipucu: 'Satış Raporu kalem detayı sunarken Satış Toplamları grup bazında özet verir.',
  },

  'ozel-raporlar': {
    baslik: 'Özel Raporlar Rehberi',
    altBaslik: 'İşletmeye özel rapor şablonları',
    bolumBaslik: 'Özel Raporlar',
    kartlar: [
      {
        ikon: 'parilti',
        baslik: 'Hazır ve Özel Sorgular',
        aciklama: 'Standart raporların ötesinde işletmenize özel tanımlanmış özet ve analiz raporlarını çalıştırın.',
        renk: 'mor',
      },
      {
        ikon: 'takvim',
        baslik: 'Parametreli Çalıştırma',
        aciklama: 'Başlangıç/bitiş tarihi, şube veya kategori parametrelerini seçerek raporu üretin.',
        renk: 'mavi',
      },
    ],
    ipucu: 'Sık kullandığınız özel raporları favori sayfalarınıza ekleyerek hızlı açabilirsiniz.',
  },

  'ps-gun-sonu': {
    baslik: 'Paket Servisi Gün Sonu Rehberi',
    altBaslik: 'Paket servis kapanış ve kurye hesap özeti',
    bolumBaslik: 'Paket Servisi Gün Sonu',
    kartlar: [
      {
        ikon: 'kurye',
        baslik: 'Paket Ciro ve Ödeme Özeti',
        aciklama: 'Paket servis siparişlerinin günlük toplam tutarını, nakit/pos ve online platform kırılımlarıyla görün.',
        renk: 'mavi',
      },
      {
        ikon: 'onay-daire',
        baslik: 'Kurye Mutabakatı',
        aciklama: 'Kuryelerin üzerindeki açık tahsilat kalmadığından emin olarak paket gün sonunu kapatın.',
        renk: 'yesil',
      },
    ],
    ipucu: 'Salon ve paketi tek ekranda görmek için Paket-Restoran Birleşik Gün Sonu raporunu kullanın.',
  },

  'ps-eski-tahsilat-tarama': {
    baslik: 'Eski Tahsilat Tarama Rehberi',
    altBaslik: 'Geçmiş paket tahsilat kontrolleri',
    bolumBaslik: 'Eski Tahsilat Tarama',
    kartlar: [
      {
        ikon: 'arama',
        baslik: 'Geçmiş Kayıt Arama',
        aciklama: 'Önceki günlere ait paket servis siparişlerini, kurye teslim ve tahsilat kayıtlarını tarayın.',
        renk: 'mavi',
      },
      {
        ikon: 'uyari',
        baslik: 'Eksik Kapanış Tespiti',
        aciklama: 'Tahsilatı girilmemiş veya hatalı ödeme tipiyle kapatılmış geçmiş paket fişlerini tespit edin.',
        renk: 'turuncu',
      },
    ],
    ipucu: 'Müşteri adı, telefon veya sipariş numarası ile geçmiş tahsilatlara hızla ulaşabilirsiniz.',
  },

  'ps-satis-raporu': {
    baslik: 'Paket Servisi Satış Raporu Rehberi',
    altBaslik: 'Paket sipariş ve ürün detayları',
    bolumBaslik: 'Paket Servisi Satış Raporu',
    kartlar: [
      {
        ikon: 'sepet',
        baslik: 'Sipariş Hareketleri',
        aciklama: 'Telefon, web veya yemek portallarından gelen paket siparişlerinin ürün ve fiyat detaylarını inceleyin.',
        renk: 'mavi',
      },
      {
        ikon: 'kurye',
        baslik: 'Teslimat ve Kaynak Kırılımı',
        aciklama: 'Hangi satış kanalının ve kuryenin ne kadar sipariş teslim ettiğini filtreleyerek görün.',
        renk: 'yesil',
      },
    ],
    ipucu: 'Paket servis menüsü ile salon menüsü performansını ayrı izlemek için tarih filtresi uygulayın.',
  },

  'ps-satis-toplamlari': {
    baslik: 'Paket Servisi Satış Toplamları Rehberi',
    altBaslik: 'Paket servisi kategori özetleri',
    bolumBaslik: 'Paket Servisi Satış Toplamları',
    kartlar: [
      {
        ikon: 'grafik',
        baslik: 'Kanal ve Grup Toplamları',
        aciklama: 'Paket servisinde en çok tercih edilen ürün gruplarını ve satış adet toplamlarını özetleyin.',
        renk: 'mavi',
      },
      {
        ikon: 'paket',
        baslik: 'Paket Performansı',
        aciklama: 'Ortalama paket sipariş tutarını ve dönemsel büyüme eğilimini takip edin.',
        renk: 'turuncu',
      },
    ],
    ipucu: 'Kurye teslimat sürelerini kısaltmak için en çok satılan paket ürünlerini öne çıkarabilirsiniz.',
  },

  'ps-paket-restoran-birlesik-gun-sonu': {
    baslik: 'Paket-Restoran Birleşik Gün Sonu Rehberi',
    altBaslik: 'Salon ve paket servis toplam kapanış',
    bolumBaslik: 'Birleşik Gün Sonu',
    kartlar: [
      {
        ikon: 'restoran',
        baslik: 'Tüm Kanallar Tek Özet',
        aciklama: 'Salon adisyonları ile paket servisi gelirlerini tek gün sonu bilançosunda birleştirin.',
        renk: 'yesil',
      },
      {
        ikon: 'para',
        baslik: 'Toplam Kasa ve Ödeme Dağılımı',
        aciklama: 'İşletmenin gün sonu toplam nakit, kredi kartı, yemek kartı ve online tahsilat tutarını görün.',
        renk: 'mavi',
      },
    ],
    ipucu: 'İşletme sahibine günlük tek net kapanış raporu sunmak için idealdir.',
  },

  'rezervasyon-listesi': {
    baslik: 'Rezervasyon Listesi Rehberi',
    altBaslik: 'Masa rezervasyonları ve misafir planlama',
    bolumBaslik: 'Rezervasyon Listesi',
    kartlar: [
      {
        ikon: 'takvim',
        baslik: 'Tarih ve Saat Takibi',
        aciklama: 'Tarih aralığına göre gelecek ve geçmiş masa rezervasyonlarını, kişi sayısını ve saatini görüntüleyin.',
        renk: 'mavi',
      },
      {
        ikon: 'masa',
        baslik: 'Masa ve Durum Yönetimi',
        aciklama: 'Onaylı, bekleyen veya iptal edilen rezervasyonları filtreleyip salon hazırlığını planlayın.',
        renk: 'yesil',
      },
    ],
    ipucu: 'Yoğun akşam servisi öncesi misafir notlarını ve özel masa taleplerini kontrol edin.',
  },

  'arctos-db-ayarlari': {
    baslik: 'Arctos Db Ayarları Rehberi',
    altBaslik: 'Veritabanı bağlantı ve senkronizasyon',
    bolumBaslik: 'Arctos Db Ayarları',
    kartlar: [
      {
        ikon: 'veritabani',
        baslik: 'Sunucu ve Bağlantı',
        aciklama: 'Arctos veritabanı sunucu adresi, port, veritabanı adı ve kimlik doğrulama bilgilerini yapılandırın.',
        renk: 'mavi',
      },
      {
        ikon: 'baglanti',
        baslik: 'Bağlantı Testi ve Senkron',
        aciklama: 'Ayarları kaydettikten sonra bağlantı testi yaparak POS/ERP veri akışının sağlıklı olduğunu doğrulayın.',
        renk: 'yesil',
      },
    ],
    ipucu: 'Bağlantı parametrelerindeki değişiklikler kaydedildikten sonra aktif veri çekiminde kullanılır.',
  },

  'firma-donem-secimi': {
    baslik: 'Firma / Dönem Seçimi Rehberi',
    altBaslik: 'Aktif çalışma şirketi ve mali yıl',
    bolumBaslik: 'Firma / Dönem Seçimi',
    kartlar: [
      {
        ikon: 'bina',
        baslik: 'Aktif Firma Seçimi',
        aciklama: 'Birden fazla şirket veya şube veritabanı varsa işlem ve raporların çekileceği aktif firmayı seçin.',
        renk: 'mavi',
      },
      {
        ikon: 'takvim',
        baslik: 'Mali Dönem',
        aciklama: 'Raporların ve hareketlerin okunacağı çalışma dönemini belirleyerek kayıtları doğru yılla eşleştirin.',
        renk: 'mor',
      },
    ],
    ipucu: 'Firma veya dönem değiştirdikten sonra açık rapor sekmelerini yenilemeniz önerilir.',
  },

  'lisans-ayarlari': {
    baslik: 'Lisans Ayarları Rehberi',
    altBaslik: 'Ürün lisansı ve modül kapsamı',
    bolumBaslik: 'Lisans Ayarları',
    kartlar: [
      {
        ikon: 'anahtar',
        baslik: 'Lisans Anahtarı',
        aciklama: 'Mevcut lisans anahtarınızı görüntüleyin, yeni lisans kodu girerek aktivasyon veya yenileme yapın.',
        renk: 'turuncu',
      },
      {
        ikon: 'lisans',
        baslik: 'Bitiş Tarihi ve Modüller',
        aciklama: 'Lisans geçerlilik süresini, aktif terminal sayısını ve açık modül yetkilerini kontrol edin.',
        renk: 'yesil',
      },
    ],
    ipucu: 'Lisans yenileme sonrası modüller görünmezse sayfayı yenileyin veya çıkış yapıp tekrar girin.',
  },

  ozellestirme: {
    baslik: 'Özelleştirme Rehberi',
    altBaslik: 'İşletme bazlı görünüm ve çalışma tercihleri',
    bolumBaslik: 'Özelleştirme',
    kartlar: [
      {
        ikon: 'palet',
        baslik: 'Arayüz Tercihleri',
        aciklama: 'Restoran paneli başlık, logo, fiş alt metni ve kullanıcıya özel ekran davranışlarını düzenleyin.',
        renk: 'mor',
      },
      {
        ikon: 'ayarlar',
        baslik: 'Operasyon Seçenekleri',
        aciklama: 'Varsayılan filtreleri ve çalışma modu tercihlerini işletme düzeninize göre kaydedin.',
        renk: 'mavi',
      },
    ],
    ipucu: 'Tema ve vurgu rengi gibi panel ayarlarını Sistem → Ayarlar sayfasından da yönetebilirsiniz.',
  },

  'web-api-ayarlari': {
    baslik: 'Web Api Ayarları Rehberi',
    altBaslik: 'API uç noktaları ve güvenlik anahtarları',
    bolumBaslik: 'Web Api Ayarları',
    kartlar: [
      {
        ikon: 'dunya',
        baslik: 'API Adresi ve Port',
        aciklama: 'Dış sistemler ve mobil uygulamaların bağlanacağı Web API temel URL adresini tanımlayın.',
        renk: 'mavi',
      },
      {
        ikon: 'kod',
        baslik: 'Token ve Güvenlik',
        aciklama: 'API anahtarı, zaman aşımı ve yetkilendirme başlıklarını güncelleyerek iletişimi güvenceye alın.',
        renk: 'mor',
      },
    ],
    ipucu: 'API adresini değiştirdikten sonra entegrasyon test isteği ile erişimi kontrol edin.',
  },

  yapilacaklar: {
    baslik: 'Yapılacaklar Rehberi',
    altBaslik: 'Görev takibi ve özel gün takvimi',
    bolumBaslik: 'Yapılacaklar',
    kartlar: [
      {
        ikon: 'pano',
        baslik: 'Görev Yönetimi',
        aciklama: 'Sol menüden Görev Ekle ile yeni görev oluşturun, etiketleyin, önemli işaretleyin veya filtreleyin.',
        renk: 'mavi',
      },
      {
        ikon: 'takvim',
        baslik: 'Takvim & Özel Günler',
        aciklama: 'Takvim görünümünde aylık planınızı, görev tarih aralıklarını ve resmi/dini özel günleri takip edin.',
        renk: 'mor',
      },
    ],
    ipucu: 'Takvimdeki herhangi bir güne tıklayarak o tarihe doğrudan yeni görev ekleyebilirsiniz.',
  },
};

const VARSAYILAN_REHBER: ModulRehber = {
  baslik: 'Modül Rehberi',
  altBaslik: 'Bu modül hakkında genel bilgi',
  bolumBaslik: 'Yardım',
  kartlar: [
    {
      ikon: 'klavye',
      baslik: 'Kısayollar',
      aciklama: 'F1 ile bu rehberi açıp kapatabilirsiniz. ESC ile de kapanır.',
      renk: 'yesil',
    },
    {
      ikon: 'kaydet',
      baslik: 'Kaydetme',
      aciklama: 'Değişikliklerinizi alt aksiyon çubuğundaki Kaydet ile kaydedin.',
      renk: 'mavi',
    },
  ],
};

export function modulRehberBul(modulId: string): ModulRehber {
  if (ADMIN_MODUL_REHBERLERI[modulId]) return ADMIN_MODUL_REHBERLERI[modulId];

  if (modulId.startsWith('master-')) {
    const sekmeRehber = masterSekmeRehberBul(modulId.slice('master-'.length));
    if (sekmeRehber) return sekmeRehber;
  }

  return VARSAYILAN_REHBER;
}
