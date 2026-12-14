import { useEffect, useState } from 'react';
import { FormAcilirSecim } from '@/formlar/FormAcilirSecim';
import { FormAlani } from '@/formlar/FormAlani';
import { FormTarihSecici } from '@/formlar/FormTarihSecici';
import type { LisansFormGirdi, MasterLisans } from '@/admin/baslat-menusu/master/lisanslar/api';
import type { MasterFirma } from '@/admin/baslat-menusu/master/firmalar/api';
import type { MasterPaket } from '@/admin/baslat-menusu/master/paketler/api';
import { paketParaBirimiSembol } from '@/admin/baslat-menusu/master/paketler/paraBirimi';
import { SistemModal } from '@/admin/ortak/SistemModal';

interface LisansKayitModalProps {
  acik: boolean;
  duzenlenen: MasterLisans | null;
  firmalar: MasterFirma[];
  paketler: MasterPaket[];
  kaydediliyor?: boolean;
  onKapat: () => void;
  onKaydet: (girdi: LisansFormGirdi) => void;
}

function isoTarih(iso: string | null | undefined): string {
  if (!iso) return '';
  return iso.slice(0, 10);
}

export function LisansKayitModal({
  acik,
  duzenlenen,
  firmalar,
  paketler,
  kaydediliyor,
  onKapat,
  onKaydet,
}: LisansKayitModalProps) {
  const [form, setForm] = useState<LisansFormGirdi>({
    firmaId: 0,
    paketId: 0,
    baslangicTarihi: new Date().toISOString().slice(0, 10),
    bitisTarihi: '',
  });
  const [hata, setHata] = useState('');

  const aktifFirmalar = firmalar.filter((f) => f.aktif);
  const aktifPaketler = paketler.filter((p) => p.aktif);

  useEffect(() => {
    if (!acik) return;
    if (duzenlenen) {
      setForm({
        firmaId: duzenlenen.firmaId,
        paketId: duzenlenen.paketId,
        baslangicTarihi: isoTarih(duzenlenen.baslangicTarihi),
        bitisTarihi: isoTarih(duzenlenen.bitisTarihi) || '',
      });
    } else {
      setForm({
        firmaId: aktifFirmalar[0]?.id ?? 0,
        paketId: aktifPaketler[0]?.id ?? 0,
        baslangicTarihi: new Date().toISOString().slice(0, 10),
        bitisTarihi: '',
      });
    }
    setHata('');
  }, [acik, duzenlenen, aktifFirmalar, aktifPaketler]);

  function kaydet() {
    if (!form.firmaId || !form.paketId) {
      setHata('Firma ve paket seçin');
      return;
    }
    onKaydet({
      ...form,
      bitisTarihi: form.bitisTarihi?.trim() || null,
    });
  }

  return (
    <SistemModal
      acik={acik}
      onKapat={onKapat}
      baslik={duzenlenen ? 'Lisans Düzenle' : 'Lisans Ata'}
      ikon="log"
      genislik="firma"
      baslikId="lisans-kayit-baslik"
      kapatmaDevreDisi={kaydediliyor}
      footer={
        <>
          <button type="button" className="ap-sistem-modal-btn" onClick={onKapat} disabled={kaydediliyor}>
            İptal
          </button>
          <button
            type="button"
            className="ap-sistem-modal-btn ap-sistem-modal-btn-birincil"
            onClick={kaydet}
            disabled={kaydediliyor || aktifFirmalar.length === 0 || aktifPaketler.length === 0}
          >
            {kaydediliyor ? 'Kaydediliyor…' : duzenlenen ? 'Güncelle' : 'Lisans Oluştur'}
          </button>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
          <FormAlani etiket="Firma *" className="sm:col-span-2">
            <FormAcilirSecim
              value={form.firmaId ? String(form.firmaId) : ''}
              onChange={(v) => setForm((f) => ({ ...f, firmaId: Number(v) }))}
              disabled={!!duzenlenen}
              placeholder="Firma seçin"
              aria-label="Firma"
              secenekler={aktifFirmalar.map((f) => ({ value: String(f.id), label: f.tabelaAdi ?? f.unvan }))}
            />
          </FormAlani>
          <FormAlani etiket="Paket *" className="sm:col-span-2">
            <FormAcilirSecim
              value={form.paketId ? String(form.paketId) : ''}
              onChange={(v) => setForm((f) => ({ ...f, paketId: Number(v) }))}
              placeholder="Paket seçin"
              aria-label="Paket"
              secenekler={aktifPaketler.map((p) => ({
                value: String(p.id),
                label: `${p.paketAdi} — ${paketParaBirimiSembol(p.paraBirimi)}${p.fiyat}`,
              }))}
            />
          </FormAlani>
          <FormAlani etiket="Başlangıç">
            <FormTarihSecici
              value={form.baslangicTarihi ?? ''}
              onChange={(baslangicTarihi) => setForm((f) => ({ ...f, baslangicTarihi }))}
              aria-label="Başlangıç"
            />
          </FormAlani>
          <FormAlani etiket="Bitiş (opsiyonel)">
            <FormTarihSecici
              value={form.bitisTarihi ?? ''}
              onChange={(bitisTarihi) => setForm((f) => ({ ...f, bitisTarihi }))}
              aria-label="Bitiş (opsiyonel)"
            />
          </FormAlani>
        </div>

      {hata && <p className="mt-3 text-sm text-red-400">{hata}</p>}
    </SistemModal>
  );
}
