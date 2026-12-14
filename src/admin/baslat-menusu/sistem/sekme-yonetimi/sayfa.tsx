import { useCallback, useEffect, useMemo, useState } from 'react';
import { useModulAksiyonlari, useAdminLogMesaji } from '@/kancalar/useModulAksiyonlari';
import { AdminModulKabuk, AdminPanelKarti } from '@/admin/ortak/AdminBilesenleri';
import { FormAcilirSecim } from '@/formlar/FormAcilirSecim';
import { FormAlani } from '@/formlar/FormAlani';
import {
  VARSAYILAN_SEKME_AYARLARI,
  sekmeAyarlariLogOzeti,
  sekmeAyarlariOku,
  type SekmePanelAyarlari,
} from '@/admin/baslat-menusu/sistem/sekme-yonetimi/yardimci';
import { sekmeAyarlariKaliciKaydet } from '@/admin/ortak/api/kullaniciAyarlariApi';

function ToggleSatir({
  etiket,
  aciklama,
  acik,
  onDegistir,
  pasif,
  yakinda,
}: {
  etiket: string;
  aciklama?: string;
  acik: boolean;
  onDegistir: (v: boolean) => void;
  pasif?: boolean;
  yakinda?: boolean;
}) {
  return (
    <label
      className={`flex items-center justify-between gap-3 rounded-lg border border-[var(--ap-border)] bg-[var(--ap-input-bg)]/40 px-3.5 py-2.5 ${
        pasif ? 'opacity-60' : 'cursor-pointer'
      }`}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="ap-heading text-xs font-semibold">{etiket}</p>
          {yakinda && (
            <span className="rounded-full border border-[var(--ap-border)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--ap-text-muted)]">
              Yakında
            </span>
          )}
        </div>
        {aciklama && <p className="ap-muted mt-0.5 text-[11px]">{aciklama}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={acik}
        disabled={pasif}
        onClick={() => {
          if (!pasif) onDegistir(!acik);
        }}
        className={`ap-toggle ${acik ? 'ap-toggle-on' : ''} ${pasif ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        <span className="ap-toggle-thumb" />
      </button>
    </label>
  );
}

export function SekmeYonetimiSayfasi() {
  const logMesajiAyarla = useAdminLogMesaji();
  const [ayarlar, setAyarlar] = useState<SekmePanelAyarlari>(() => sekmeAyarlariOku());
  const [sonKayitli, setSonKayitli] = useState<SekmePanelAyarlari>(() => sekmeAyarlariOku());
  const kirli = useMemo(() => JSON.stringify(ayarlar) !== JSON.stringify(sonKayitli), [ayarlar, sonKayitli]);

  const kaydet = useCallback(async () => {
    const kaydedilecek = { ...ayarlar, hoverOnizleme: false };
    await sekmeAyarlariKaliciKaydet(kaydedilecek);
    setAyarlar(kaydedilecek);
    setSonKayitli(kaydedilecek);
    logMesajiAyarla(sekmeAyarlariLogOzeti(kaydedilecek));
    window.dispatchEvent(new CustomEvent('ap-sekme-ayarlari-guncellendi'));
  }, [ayarlar, logMesajiAyarla]);

  useModulAksiyonlari({ kaydet }, { kaydet: kirli }, kirli);

  useEffect(() => {
    const handler = () => {
      const guncel = sekmeAyarlariOku();
      setAyarlar(guncel);
      setSonKayitli(guncel);
    };
    window.addEventListener('ap-sekme-ayarlari-guncellendi', handler);
    return () => window.removeEventListener('ap-sekme-ayarlari-guncellendi', handler);
  }, []);

  return (
    <AdminModulKabuk
      baslik="Sekme Yönetimi"
      aciklama="Üst sekme çubuğunun boyutunu ve davranışını ayarlayın."
      onizleGoster={false}
    >
      <AdminPanelKarti baslik="Sekme Ayarları" altBaslik="Değişiklikler, Kaydet ile uygulanır">
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-input-bg)]/40 px-4 py-3">
            <p className="ap-heading text-xs font-semibold">Hızlı Bilgi</p>
            <p className="ap-muted mt-0.5 text-xs leading-relaxed">
              Sekmeleri ortadan sürükleyip bırakınca yan yana açılır; kenara bırakırsanız sırası değişir.
            </p>
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-2">
            {/* Sol Sütun: Görünüm */}
            <section className="space-y-4 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface)] p-4">
              <h3 className="ap-heading text-sm font-semibold">Görünüm</h3>

              <div>
                <p className="ap-muted mb-2 text-xs font-medium">Sekme Görünümü</p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'ikon-isim', ad: 'İkon + İsim' },
                      { id: 'isim', ad: 'Sadece İsim' },
                      { id: 'ikon', ad: 'Sadece İkon' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setAyarlar((a) => ({ ...a, sekmeGorunumModu: m.id }))}
                      className={`rounded-lg border border-[var(--ap-border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--ap-hover)] ${
                        ayarlar.sekmeGorunumModu === m.id ? 'ap-secenek-btn--aktif' : ''
                      }`}
                    >
                      {m.ad}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="ap-muted mb-2 text-xs font-medium">Sekme Yerleşimi</p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'dikdortgen', ad: 'Dikdörtgen', aciklama: 'Üst çubukta yatay' },
                      { id: 'kare', ad: 'Kare', aciklama: 'Üst çubukta kare' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setAyarlar((a) => ({ ...a, sekmeYerlesim: m.id }))}
                      className={`rounded-lg border border-[var(--ap-border)] px-3 py-1.5 text-left text-xs hover:bg-[var(--ap-hover)] ${
                        ayarlar.sekmeYerlesim === m.id ? 'ap-secenek-btn--aktif' : ''
                      }`}
                    >
                      <span className="block font-semibold">{m.ad}</span>
                      <span className="ap-muted block text-[10px]">{m.aciklama}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="ap-muted mb-2 text-xs font-medium">Sekme Boyutu</p>
                <div className="flex flex-wrap gap-2">
                  {(['kucuk', 'orta', 'buyuk'] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setAyarlar((a) => ({ ...a, sekmeYukseklik: b }))}
                      className={`rounded-lg border border-[var(--ap-border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--ap-hover)] ${
                        ayarlar.sekmeYukseklik === b ? 'ap-secenek-btn--aktif' : ''
                      }`}
                    >
                      {b === 'kucuk' ? 'Küçük' : b === 'buyuk' ? 'Büyük' : 'Orta'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-input-bg)]/35 p-3">
                <p className="ap-muted mb-2 text-xs font-medium">Arama Görünümü</p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'ikon', ad: 'Sadece ikon (Windows tarzı)' },
                      { id: 'input', ad: 'Arama kutusu' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setAyarlar((a) => ({ ...a, sekmeAramaGorunum: m.id }))}
                      className={`rounded-lg border border-[var(--ap-border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--ap-hover)] ${
                        ayarlar.sekmeAramaGorunum === m.id ? 'ap-secenek-btn--aktif' : ''
                      }`}
                    >
                      {m.ad}
                    </button>
                  ))}
                </div>
              </div>

              {ayarlar.baslatMenuTasarim === 'modern' && (
                <div className="rounded-xl border border-dashed border-[var(--ap-border)] bg-[var(--ap-hover)]/20 p-3.5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="ap-heading text-xs font-semibold">Modern Başlat Menüsü</p>
                    <span className="rounded-full border border-[var(--ap-accent)]/40 bg-[var(--ap-accent)]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--ap-accent)]">
                      Modern Mod
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="ap-muted mb-1.5 text-[11px] font-medium">Kategori Görünümü</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            { id: 'kare', ad: 'Kare kutular' },
                            { id: 'dikdortgen', ad: 'Uzun dikdörtgen' },
                          ] as const
                        ).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setAyarlar((a) => ({ ...a, baslatMenuKategoriGorunum: m.id }))}
                            className={`rounded-lg border border-[var(--ap-border)] px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--ap-hover)] ${
                              ayarlar.baslatMenuKategoriGorunum === m.id ? 'ap-secenek-btn--aktif' : ''
                            }`}
                          >
                            {m.ad}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="ap-muted mb-1.5 text-[11px] font-medium">Modül Kutusu Boyutu</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            { id: 'kucuk', ad: 'Küçük' },
                            { id: 'orta', ad: 'Orta' },
                            { id: 'buyuk', ad: 'Büyük (tam ekran)' },
                          ] as const
                        ).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setAyarlar((a) => ({ ...a, baslatMenuKutuBoyutu: m.id }))}
                            className={`rounded-lg border border-[var(--ap-border)] px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--ap-hover)] ${
                              ayarlar.baslatMenuKutuBoyutu === m.id ? 'ap-secenek-btn--aktif' : ''
                            }`}
                          >
                            {m.ad}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Sağ Sütun: Davranış */}
            <section className="space-y-3 rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface)] p-4">
              <h3 className="ap-heading text-sm font-semibold">Davranış</h3>

              <FormAlani etiket="Varsayılan açılış">
                <FormAcilirSecim
                  value={ayarlar.varsayilanAcilis}
                  onChange={(v) =>
                    setAyarlar((a) => ({
                      ...a,
                      varsayilanAcilis: v as SekmePanelAyarlari['varsayilanAcilis'],
                    }))
                  }
                  aria-label="Varsayılan açılış"
                  secenekler={[
                    { value: 'tek-sekme', label: 'Aynı modül için mevcut sekmeyi kullan' },
                    { value: 'yeni-sekme', label: 'Her seferinde yeni sekme aç' },
                  ]}
                />
              </FormAlani>

              <ToggleSatir
                etiket="Üzerine gelince önizleme"
                aciklama="Sekme üzerinde ekran görüntüsü önizlemesi"
                acik={false}
                pasif
                yakinda
                onDegistir={() => {}}
              />
              <ToggleSatir
                etiket="Yan yana bölme (Chrome)"
                aciklama="Birleştirilen sekmeleri iki panelde açar"
                acik={ayarlar.yanYanaAcilabilir}
                onDegistir={(yanYanaAcilabilir) => setAyarlar((a) => ({ ...a, yanYanaAcilabilir }))}
              />
              <ToggleSatir
                etiket="Sürükleyerek pencereye ayır"
                aciklama="Sekmeyi ayrı pencereye taşır"
                acik={ayarlar.surukleAyirPencere}
                onDegistir={(surukleAyirPencere) => setAyarlar((a) => ({ ...a, surukleAyirPencere }))}
              />
              <ToggleSatir
                etiket="Sekmelerde arama"
                aciklama="Alt çubukta modül arama gösterir"
                acik={ayarlar.sekmeAramaAktif}
                onDegistir={(sekmeAramaAktif) => setAyarlar((a) => ({ ...a, sekmeAramaAktif }))}
              />
              <ToggleSatir
                etiket="Sekme değiştirince otomatik kaydet"
                aciklama="Geçişte aktif sekmedeki değişiklikleri kaydeder"
                acik={ayarlar.sekmeDegistirinceOtomatikKaydet}
                onDegistir={(sekmeDegistirinceOtomatikKaydet) =>
                  setAyarlar((a) => ({ ...a, sekmeDegistirinceOtomatikKaydet }))
                }
              />
            </section>
          </div>

          {/* Alt Geniş Kart: Başlat Menüsü */}
          <section className="rounded-xl border border-[var(--ap-border)] bg-[var(--ap-surface)] p-4">
            <h3 className="ap-heading mb-3 text-sm font-semibold">Başlat Menüsü</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  { id: 'klasik', ad: 'Klasik', aciklama: 'Mevcut sol panel tasarımı' },
                  { id: 'modern', ad: 'Modern', aciklama: 'Yenilenmiş kart ve arama düzeni' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAyarlar((a) => ({ ...a, baslatMenuTasarim: t.id }))}
                  className={`ap-baslat-tasarim-secim rounded-lg border border-[var(--ap-border)] p-3 text-left transition hover:bg-[var(--ap-hover)] ${
                    ayarlar.baslatMenuTasarim === t.id ? 'ap-secenek-btn-kart--aktif' : ''
                  }`}
                >
                  <div
                    className={`ap-baslat-tasarim-onizleme ap-baslat-tasarim-onizleme-${t.id} mb-2`}
                    aria-hidden
                  />
                  <p className="ap-heading text-sm font-medium">{t.ad}</p>
                  <p className="ap-muted text-xs">{t.aciklama}</p>
                </button>
              ))}
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setAyarlar({ ...VARSAYILAN_SEKME_AYARLARI })}
              className="rounded-lg border border-[var(--ap-border)] bg-[var(--ap-input-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ap-accent)] transition hover:bg-[var(--ap-hover)]"
            >
              Varsayılana sıfırla
            </button>
          </div>
        </div>
      </AdminPanelKarti>
    </AdminModulKabuk>
  );
}
