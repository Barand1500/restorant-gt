import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, Delete, Search } from 'lucide-react';
import { AltPanel } from '@/admin/ortak/AltPanel';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import { genelIfadeHesapla, sayiFormatla, sayiOku } from './hesapMakinesiYardimci';

type HesapModu = 'hizli' | 'normal';
type IslemSembol = '+' | '-' | '*' | '/';

interface HesapMakinesiPaneliProps {
  acik: boolean;
  onKapat: () => void;
}

const ISLEM_GORUNUM: Record<IslemSembol, string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

function normalDisplayFormatla(ham: string): string {
  if (!ham) return '0';
  if (ham === 'Hata') return 'Hata';
  if (ham.includes('.')) {
    const [tam, ondalik] = ham.split('.');
    const eksi = tam.startsWith('-');
    const rakamlar = eksi ? tam.slice(1) : tam;
    const formatliTam = Number(rakamlar || '0').toLocaleString('tr-TR');
    return `${eksi ? '-' : ''}${formatliTam},${ondalik}`;
  }
  if (ham === '-') return '-';
  const sayi = Number(ham);
  if (!Number.isFinite(sayi)) return 'Hata';
  return sayi.toLocaleString('tr-TR', { maximumFractionDigits: 8 });
}

function hesaplaIkili(a: number, b: number, op: IslemSembol): number {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '*':
      return a * b;
    case '/':
      return b === 0 ? Number.NaN : a / b;
  }
}

export function HesapMakinesiPaneli({ acik, onKapat }: HesapMakinesiPaneliProps) {
  const [mod, setMod] = useState<HesapModu>('normal');
  const [aramaAcik, setAramaAcik] = useState(false);
  const [kartArama, setKartArama] = useState('');

  // Normal hesap makinesi durumu
  const [ekran, setEkran] = useState('0');
  const [biriken, setBiriken] = useState<number | null>(null);
  const [bekleyenOp, setBekleyenOp] = useState<IslemSembol | null>(null);
  const [yeniGirisBekle, setYeniGirisBekle] = useState(false);
  const [gecmisSatir, setGecmisSatir] = useState('');
  const [kopyalandi, setKopyalandi] = useState(false);

  // Hizli islemler durumu
  const [ifadeGirdi, setIfadeGirdi] = useState('');
  const [ifadeSonuc, setIfadeSonuc] = useState<string | null>(null);

  const [kdvTutar, setKdvTutar] = useState('');
  const [kdvOran, setKdvOran] = useState('20');
  const [kdvSonuc, setKdvSonuc] = useState<string | null>(null);

  const [iskTutar, setIskTutar] = useState('');
  const [iskOran, setIskOran] = useState('10');
  const [iskSonuc, setIskSonuc] = useState<string | null>(null);

  const [karMaliyet, setKarMaliyet] = useState('');
  const [karOran, setKarOran] = useState('25');
  const [karSonuc, setKarSonuc] = useState<string | null>(null);

  const [birimFiyat, setBirimFiyat] = useState('');
  const [birimAdet, setBirimAdet] = useState('1');
  const [birimIsk, setBirimIsk] = useState('0');
  const [birimSonuc, setBirimSonuc] = useState<string | null>(null);

  const [degEski, setDegEski] = useState('');
  const [degYeni, setDegYeni] = useState('');
  const [degSonuc, setDegSonuc] = useState<string | null>(null);

  const [topTutar, setTopTutar] = useState('');
  const [topAdet, setTopAdet] = useState('12');
  const [topSonuc, setTopSonuc] = useState<string | null>(null);

  const [kopyaAnahtar, setKopyaAnahtar] = useState<string | null>(null);

  const panoyaKopyala = useCallback((metin: string, anahtar: string) => {
    if (!metin) return;
    void navigator.clipboard?.writeText(metin).catch(() => {});
    setKopyaAnahtar(anahtar);
    window.setTimeout(() => setKopyaAnahtar((onceki) => (onceki === anahtar ? null : onceki)), 1200);
  }, []);

  const tumunuTemizle = useCallback(() => {
    setEkran('0');
    setBiriken(null);
    setBekleyenOp(null);
    setYeniGirisBekle(false);
    setGecmisSatir('');
  }, []);

  const girisTemizle = useCallback(() => {
    setEkran('0');
    setYeniGirisBekle(false);
  }, []);

  const geriSil = useCallback(() => {
    if (yeniGirisBekle || ekran === 'Hata') {
      setEkran('0');
      setYeniGirisBekle(false);
      return;
    }
    if (ekran.length <= 1 || (ekran.length === 2 && ekran.startsWith('-'))) {
      setEkran('0');
      return;
    }
    setEkran(ekran.slice(0, -1));
  }, [ekran, yeniGirisBekle]);

  const rakamBas = useCallback(
    (rakam: string) => {
      if (ekran === 'Hata' || yeniGirisBekle) {
        setEkran(rakam);
        setYeniGirisBekle(false);
        return;
      }
      if (ekran === '0') {
        setEkran(rakam);
        return;
      }
      if (ekran.replace('-', '').replace('.', '').length >= 14) return;
      setEkran(`${ekran}${rakam}`);
    },
    [ekran, yeniGirisBekle]
  );

  const virgulBas = useCallback(() => {
    if (ekran === 'Hata' || yeniGirisBekle) {
      setEkran('0.');
      setYeniGirisBekle(false);
      return;
    }
    if (!ekran.includes('.')) {
      setEkran(`${ekran}.`);
    }
  }, [ekran, yeniGirisBekle]);

  const isaretDegistir = useCallback(() => {
    if (ekran === '0' || ekran === 'Hata') return;
    setEkran((e) => (e.startsWith('-') ? e.slice(1) : `-${e}`));
  }, [ekran]);

  const yuzdeBas = useCallback(() => {
    const mevcut = Number(ekran);
    if (!Number.isFinite(mevcut)) return;
    const yeni = biriken !== null && (bekleyenOp === '+' || bekleyenOp === '-') ? (biriken * mevcut) / 100 : mevcut / 100;
    const yuvarli = Math.round(yeni * 100000000) / 100000000;
    setEkran(String(yuvarli));
    setYeniGirisBekle(false);
  }, [ekran, biriken, bekleyenOp]);

  const operatorBas = useCallback(
    (op: IslemSembol) => {
      const mevcut = Number(ekran);
      if (!Number.isFinite(mevcut)) {
        tumunuTemizle();
        return;
      }

      if (biriken !== null && bekleyenOp && !yeniGirisBekle) {
        const sonuc = hesaplaIkili(biriken, mevcut, bekleyenOp);
        if (!Number.isFinite(sonuc)) {
          setEkran('Hata');
          setBiriken(null);
          setBekleyenOp(null);
          setGecmisSatir('');
          setYeniGirisBekle(true);
          return;
        }
        const yuvarli = Math.round(sonuc * 100000000) / 100000000;
        setBiriken(yuvarli);
        setEkran(String(yuvarli));
        setGecmisSatir(`${sayiFormatla(yuvarli)} ${ISLEM_GORUNUM[op]}`);
      } else {
        setBiriken(mevcut);
        setGecmisSatir(`${sayiFormatla(mevcut)} ${ISLEM_GORUNUM[op]}`);
      }

      setBekleyenOp(op);
      setYeniGirisBekle(true);
    },
    [ekran, biriken, bekleyenOp, yeniGirisBekle, tumunuTemizle]
  );

  const esittirBas = useCallback(() => {
    if (biriken === null || !bekleyenOp) return;
    const mevcut = Number(ekran);
    if (!Number.isFinite(mevcut)) return;

    const sonuc = hesaplaIkili(biriken, mevcut, bekleyenOp);
    if (!Number.isFinite(sonuc)) {
      setEkran('Hata');
      setBiriken(null);
      setBekleyenOp(null);
      setGecmisSatir('');
      setYeniGirisBekle(true);
      return;
    }

    const yuvarli = Math.round(sonuc * 100000000) / 100000000;
    setGecmisSatir(`${sayiFormatla(biriken)} ${ISLEM_GORUNUM[bekleyenOp]} ${sayiFormatla(mevcut)} =`);
    setEkran(String(yuvarli));
    setBiriken(null);
    setBekleyenOp(null);
    setYeniGirisBekle(true);
  }, [biriken, bekleyenOp, ekran]);

  useEffect(() => {
    if (!acik) return;
    const tusBas = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onKapat();
        return;
      }

      if (mod !== 'normal') return;
      const aktif = document.activeElement;
      if (aktif && (aktif.tagName === 'INPUT' || aktif.tagName === 'TEXTAREA')) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        rakamBas(e.key);
      } else if (e.key === ',' || e.key === '.') {
        e.preventDefault();
        virgulBas();
      } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        e.preventDefault();
        operatorBas(e.key);
      } else if (e.key === '%') {
        e.preventDefault();
        yuzdeBas();
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        esittirBas();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        geriSil();
      } else if (e.key === 'Delete') {
        e.preventDefault();
        tumunuTemizle();
      }
    };

    window.addEventListener('keydown', tusBas);
    return () => window.removeEventListener('keydown', tusBas);
  }, [acik, mod, onKapat, rakamBas, virgulBas, operatorBas, yuzdeBas, esittirBas, geriSil, tumunuTemizle]);

  // Hizli Islem hesaplayicilari
  const ifadeHesaplaTetikle = () => {
    const sonuc = genelIfadeHesapla(ifadeGirdi);
    setIfadeSonuc(sonuc === null ? 'Geçersiz ifade' : sayiFormatla(sonuc));
  };

  const kdvHesapla = (yon: 'ekle' | 'cikar') => {
    const tutar = sayiOku(kdvTutar);
    const oran = sayiOku(kdvOran);
    if (tutar === null || oran === null) {
      setKdvSonuc('Geçerli sayı girin');
      return;
    }
    const carpan = 1 + oran / 100;
    if (yon === 'ekle') {
      const kdv = tutar * (oran / 100);
      const toplam = tutar * carpan;
      setKdvSonuc(`KDV Dahil: ${sayiFormatla(toplam)} (KDV: ${sayiFormatla(kdv)})`);
    } else {
      const matrah = carpan === 0 ? 0 : tutar / carpan;
      const kdv = tutar - matrah;
      setKdvSonuc(`KDV Hariç: ${sayiFormatla(matrah)} (KDV: ${sayiFormatla(kdv)})`);
    }
  };

  const iskontoHesaplaTetikle = () => {
    const tutar = sayiOku(iskTutar);
    const oran = sayiOku(iskOran);
    if (tutar === null || oran === null) {
      setIskSonuc('Geçerli sayı girin');
      return;
    }
    const indirim = tutar * (oran / 100);
    const net = tutar - indirim;
    setIskSonuc(`Net: ${sayiFormatla(net)} (İndirim: ${sayiFormatla(indirim)})`);
  };

  const karMarjiHesapla = () => {
    const maliyet = sayiOku(karMaliyet);
    const oran = sayiOku(karOran);
    if (maliyet === null || oran === null) {
      setKarSonuc('Geçerli sayı girin');
      return;
    }
    const satis = maliyet * (1 + oran / 100);
    const kar = satis - maliyet;
    setKarSonuc(`Satış: ${sayiFormatla(satis)} (Kâr: ${sayiFormatla(kar)})`);
  };

  const birimMiktarHesapla = () => {
    const fiyat = sayiOku(birimFiyat);
    const adet = sayiOku(birimAdet);
    const isk = sayiOku(birimIsk) ?? 0;
    if (fiyat === null || adet === null) {
      setBirimSonuc('Geçerli sayı girin');
      return;
    }
    const brut = fiyat * adet;
    const net = brut * (1 - isk / 100);
    setBirimSonuc(`Toplam: ${sayiFormatla(net)}`);
  };

  const yuzdeDegisimHesapla = () => {
    const eski = sayiOku(degEski);
    const yeni = sayiOku(degYeni);
    if (eski === null || yeni === null || eski === 0) {
      setDegSonuc('Geçerli değer girin');
      return;
    }
    const fark = yeni - eski;
    const oran = (fark / Math.abs(eski)) * 100;
    const isaret = oran > 0 ? '+' : '';
    setDegSonuc(`${isaret}%${sayiFormatla(oran)} (${isaret}${sayiFormatla(fark)})`);
  };

  const birimFiyatBul = () => {
    const tutar = sayiOku(topTutar);
    const adet = sayiOku(topAdet);
    if (tutar === null || adet === null || adet === 0) {
      setTopSonuc('Geçerli sayı girin');
      return;
    }
    setTopSonuc(`Birim Fiyat: ${sayiFormatla(tutar / adet)}`);
  };

  const kartFiltre = useMemo(() => {
    const q = kartArama.trim().toLocaleLowerCase('tr-TR');
    return (anahtarKelimeler: string) => !q || anahtarKelimeler.toLocaleLowerCase('tr-TR').includes(q);
  }, [kartArama]);

  const gosterilenDeger = normalDisplayFormatla(ekran);

  return (
    <AltPanel
      acik={acik}
      onKapat={onKapat}
      baslik="Hesap Makinesi"
      panelSinif="ap-hesap-makinesi-panel"
      ustAksiyon={
        <div className="ap-hm-ust-aksiyonlar">
          <div className="ap-hm-mod-switch" role="tablist" aria-label="Hesap makinesi modu">
            <button
              type="button"
              role="tab"
              aria-selected={mod === 'hizli'}
              onClick={() => setMod('hizli')}
              className={`ap-hm-mod-btn${mod === 'hizli' ? ' ap-hm-mod-btn--aktif' : ''}`}
            >
              Hızlı İşlemler
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mod === 'normal'}
              onClick={() => {
                setMod('normal');
                setAramaAcik(false);
                setKartArama('');
              }}
              className={`ap-hm-mod-btn${mod === 'normal' ? ' ap-hm-mod-btn--aktif' : ''}`}
            >
              Normal
            </button>
          </div>

          {mod === 'hizli' && (
            <button
              type="button"
              onClick={() => setAramaAcik((v) => !v)}
              className={`ap-hm-ikon-btn${aramaAcik ? ' ap-hm-ikon-btn--aktif' : ''}`}
              title="İşlem ara"
              aria-label="İşlem ara"
            >
              <Search size={13} />
            </button>
          )}

          <button type="button" onClick={onKapat} className="ap-favori-kapat-btn" aria-label="Hesap makinesini kapat">
            <AdminIkon ad="kapat" boyut={14} />
          </button>
        </div>
      }
    >
      {mod === 'normal' ? (
        <div className="ap-hm-normal">
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(gosterilenDeger).catch(() => {});
              setKopyalandi(true);
              window.setTimeout(() => setKopyalandi(false), 1100);
            }}
            className="ap-hm-ekran"
            title="Sonucu kopyala"
          >
            <span className="ap-hm-gecmis">{kopyalandi ? 'Kopyalandı' : gecmisSatir || '\u00A0'}</span>
            <span className="ap-hm-deger">{gosterilenDeger}</span>
          </button>

          <div className="ap-hm-tuslar">
            <button type="button" className="ap-hm-tus ap-hm-tus--ikincil" onClick={tumunuTemizle}>
              C
            </button>
            <button type="button" className="ap-hm-tus ap-hm-tus--ikincil" onClick={girisTemizle}>
              CE
            </button>
            <button type="button" className="ap-hm-tus ap-hm-tus--ikincil" onClick={geriSil} aria-label="Geri sil">
              <Delete size={15} />
            </button>
            <button type="button" className="ap-hm-tus ap-hm-tus--ikincil" onClick={yuzdeBas}>
              %
            </button>

            <button type="button" className="ap-hm-tus" onClick={() => rakamBas('7')}>
              7
            </button>
            <button type="button" className="ap-hm-tus" onClick={() => rakamBas('8')}>
              8
            </button>
            <button type="button" className="ap-hm-tus" onClick={() => rakamBas('9')}>
              9
            </button>
            <button type="button" className="ap-hm-tus ap-hm-tus--op" onClick={() => operatorBas('/')}>
              ÷
            </button>

            <button type="button" className="ap-hm-tus" onClick={() => rakamBas('4')}>
              4
            </button>
            <button type="button" className="ap-hm-tus" onClick={() => rakamBas('5')}>
              5
            </button>
            <button type="button" className="ap-hm-tus" onClick={() => rakamBas('6')}>
              6
            </button>
            <button type="button" className="ap-hm-tus ap-hm-tus--op" onClick={() => operatorBas('*')}>
              ×
            </button>

            <button type="button" className="ap-hm-tus" onClick={() => rakamBas('1')}>
              1
            </button>
            <button type="button" className="ap-hm-tus" onClick={() => rakamBas('2')}>
              2
            </button>
            <button type="button" className="ap-hm-tus" onClick={() => rakamBas('3')}>
              3
            </button>
            <button type="button" className="ap-hm-tus ap-hm-tus--op" onClick={() => operatorBas('-')}>
              −
            </button>

            <button type="button" className="ap-hm-tus ap-hm-tus--ikincil" onClick={isaretDegistir}>
              ±
            </button>
            <button type="button" className="ap-hm-tus" onClick={() => rakamBas('0')}>
              0
            </button>
            <button type="button" className="ap-hm-tus" onClick={virgulBas}>
              ,
            </button>
            <button type="button" className="ap-hm-tus ap-hm-tus--op" onClick={() => operatorBas('+')}>
              +
            </button>
          </div>

          <button type="button" className="ap-hm-esittir-btn" onClick={esittirBas}>
            =
          </button>

          <p className="ap-hm-ipucu">Klavye İle Yazın veya Tuşlara Tıklayın · Enter = · ESC Kapatır</p>
        </div>
      ) : (
        <div className="ap-hm-hizli">
          {aramaAcik && (
            <div className="ap-hm-arama-kutu">
              <input
                type="text"
                value={kartArama}
                onChange={(e) => setKartArama(e.target.value)}
                placeholder="İşlem ara (KDV, iskonto, kar...)"
                className="ap-hm-input"
                autoFocus
              />
            </div>
          )}

          {kartFiltre('genel ifade yuzde hesaplama') && (
            <div className="ap-hm-kart">
              <p className="ap-hm-kart-baslik">Genel İfade</p>
              <p className="ap-hm-kart-alt">1000+%10, 500*2, (100+50)*2</p>
              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  ifadeHesaplaTetikle();
                }}
              >
                <input
                  type="text"
                  value={ifadeGirdi}
                  onChange={(e) => setIfadeGirdi(e.target.value)}
                  placeholder="Örn: 1000+%10"
                  className="ap-hm-input flex-1"
                />
                <button type="submit" className="ap-hm-ifade-esittir">
                  =
                </button>
              </form>
              {ifadeSonuc && (
                <div className="ap-hm-sonuc">
                  <span>{ifadeSonuc}</span>
                  <button
                    type="button"
                    className="ap-hm-kopyala"
                    onClick={() => panoyaKopyala(ifadeSonuc, 'ifade')}
                    title="Kopyala"
                  >
                    {kopyaAnahtar === 'ifade' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              )}
            </div>
          )}

          {kartFiltre('kdv ekle cikar vergi') && (
            <form
              className="ap-hm-kart"
              onSubmit={(e) => {
                e.preventDefault();
                kdvHesapla('ekle');
              }}
            >
              <p className="ap-hm-kart-baslik">KDV</p>
              <div className="grid grid-cols-[1fr_84px] gap-2">
                <label className="ap-hm-alan">
                  <span>Tutar</span>
                  <input
                    type="text"
                    value={kdvTutar}
                    onChange={(e) => setKdvTutar(e.target.value)}
                    placeholder="1.000"
                    className="ap-hm-input"
                  />
                </label>
                <label className="ap-hm-alan">
                  <span>KDV %</span>
                  <input
                    type="text"
                    value={kdvOran}
                    onChange={(e) => setKdvOran(e.target.value)}
                    className="ap-hm-input"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button type="submit" className="ap-hm-kart-btn">
                  KDV Ekle
                </button>
                <button type="button" className="ap-hm-kart-btn" onClick={() => kdvHesapla('cikar')}>
                  KDV Çıkar
                </button>
              </div>
              {kdvSonuc && (
                <div className="ap-hm-sonuc">
                  <span>{kdvSonuc}</span>
                  <button type="button" className="ap-hm-kopyala" onClick={() => panoyaKopyala(kdvSonuc, 'kdv')}>
                    {kopyaAnahtar === 'kdv' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              )}
            </form>
          )}

          {kartFiltre('iskonto indirim') && (
            <form
              className="ap-hm-kart"
              onSubmit={(e) => {
                e.preventDefault();
                iskontoHesaplaTetikle();
              }}
            >
              <p className="ap-hm-kart-baslik">İskonto</p>
              <div className="grid grid-cols-[1fr_84px] gap-2">
                <label className="ap-hm-alan">
                  <span>Tutar</span>
                  <input
                    type="text"
                    value={iskTutar}
                    onChange={(e) => setIskTutar(e.target.value)}
                    placeholder="1.000"
                    className="ap-hm-input"
                  />
                </label>
                <label className="ap-hm-alan">
                  <span>İskonto</span>
                  <input
                    type="text"
                    value={iskOran}
                    onChange={(e) => setIskOran(e.target.value)}
                    className="ap-hm-input"
                  />
                </label>
              </div>
              <button type="submit" className="ap-hm-kart-btn w-full">
                İskonto Hesapla
              </button>
              {iskSonuc && (
                <div className="ap-hm-sonuc">
                  <span>{iskSonuc}</span>
                  <button type="button" className="ap-hm-kopyala" onClick={() => panoyaKopyala(iskSonuc, 'isk')}>
                    {kopyaAnahtar === 'isk' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              )}
            </form>
          )}

          {kartFiltre('kar marji maliyet satis fiyati') && (
            <form
              className="ap-hm-kart"
              onSubmit={(e) => {
                e.preventDefault();
                karMarjiHesapla();
              }}
            >
              <p className="ap-hm-kart-baslik">Kar Marjı</p>
              <div className="grid grid-cols-[1fr_84px] gap-2">
                <label className="ap-hm-alan">
                  <span>Maliyet</span>
                  <input
                    type="text"
                    value={karMaliyet}
                    onChange={(e) => setKarMaliyet(e.target.value)}
                    placeholder="800"
                    className="ap-hm-input"
                  />
                </label>
                <label className="ap-hm-alan">
                  <span>Kar %</span>
                  <input
                    type="text"
                    value={karOran}
                    onChange={(e) => setKarOran(e.target.value)}
                    className="ap-hm-input"
                  />
                </label>
              </div>
              <button type="submit" className="ap-hm-kart-btn w-full">
                Satış Fiyatı
              </button>
              {karSonuc && (
                <div className="ap-hm-sonuc">
                  <span>{karSonuc}</span>
                  <button type="button" className="ap-hm-kopyala" onClick={() => panoyaKopyala(karSonuc, 'kar')}>
                    {kopyaAnahtar === 'kar' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              )}
            </form>
          )}

          {kartFiltre('birim miktar fiyat adet tutar') && (
            <form
              className="ap-hm-kart"
              onSubmit={(e) => {
                e.preventDefault();
                birimMiktarHesapla();
              }}
            >
              <p className="ap-hm-kart-baslik">Birim × Miktar</p>
              <div className="grid grid-cols-[1fr_68px_68px] gap-2">
                <label className="ap-hm-alan">
                  <span>Fiyat</span>
                  <input
                    type="text"
                    value={birimFiyat}
                    onChange={(e) => setBirimFiyat(e.target.value)}
                    placeholder="250"
                    className="ap-hm-input"
                  />
                </label>
                <label className="ap-hm-alan">
                  <span>Adet</span>
                  <input
                    type="text"
                    value={birimAdet}
                    onChange={(e) => setBirimAdet(e.target.value)}
                    className="ap-hm-input"
                  />
                </label>
                <label className="ap-hm-alan">
                  <span>İsk.</span>
                  <input
                    type="text"
                    value={birimIsk}
                    onChange={(e) => setBirimIsk(e.target.value)}
                    className="ap-hm-input"
                  />
                </label>
              </div>
              <button type="submit" className="ap-hm-kart-btn w-full">
                Tutar Hesapla
              </button>
              {birimSonuc && (
                <div className="ap-hm-sonuc">
                  <span>{birimSonuc}</span>
                  <button type="button" className="ap-hm-kopyala" onClick={() => panoyaKopyala(birimSonuc, 'birim')}>
                    {kopyaAnahtar === 'birim' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              )}
            </form>
          )}

          {kartFiltre('yuzde degisim artis azalis') && (
            <form
              className="ap-hm-kart"
              onSubmit={(e) => {
                e.preventDefault();
                yuzdeDegisimHesapla();
              }}
            >
              <p className="ap-hm-kart-baslik">Yüzde Değişim</p>
              <div className="grid grid-cols-2 gap-2">
                <label className="ap-hm-alan">
                  <span>Eski Değer</span>
                  <input
                    type="text"
                    value={degEski}
                    onChange={(e) => setDegEski(e.target.value)}
                    placeholder="1000"
                    className="ap-hm-input"
                  />
                </label>
                <label className="ap-hm-alan">
                  <span>Yeni Değer</span>
                  <input
                    type="text"
                    value={degYeni}
                    onChange={(e) => setDegYeni(e.target.value)}
                    placeholder="1250"
                    className="ap-hm-input"
                  />
                </label>
              </div>
              <button type="submit" className="ap-hm-kart-btn w-full">
                Değişimi Hesapla
              </button>
              {degSonuc && (
                <div className="ap-hm-sonuc">
                  <span>{degSonuc}</span>
                  <button type="button" className="ap-hm-kopyala" onClick={() => panoyaKopyala(degSonuc, 'deg')}>
                    {kopyaAnahtar === 'deg' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              )}
            </form>
          )}

          {kartFiltre('toplamdan birim fiyat bul bolme') && (
            <form
              className="ap-hm-kart"
              onSubmit={(e) => {
                e.preventDefault();
                birimFiyatBul();
              }}
            >
              <p className="ap-hm-kart-baslik">Toplamdan Birim Fiyat</p>
              <div className="grid grid-cols-[1fr_84px] gap-2">
                <label className="ap-hm-alan">
                  <span>Toplam Tutar</span>
                  <input
                    type="text"
                    value={topTutar}
                    onChange={(e) => setTopTutar(e.target.value)}
                    placeholder="5000"
                    className="ap-hm-input"
                  />
                </label>
                <label className="ap-hm-alan">
                  <span>Adet</span>
                  <input
                    type="text"
                    value={topAdet}
                    onChange={(e) => setTopAdet(e.target.value)}
                    className="ap-hm-input"
                  />
                </label>
              </div>
              <button type="submit" className="ap-hm-kart-btn w-full">
                Birim Fiyatı Bul
              </button>
              {topSonuc && (
                <div className="ap-hm-sonuc">
                  <span>{topSonuc}</span>
                  <button type="button" className="ap-hm-kopyala" onClick={() => panoyaKopyala(topSonuc, 'top')}>
                    {kopyaAnahtar === 'top' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </AltPanel>
  );
}
