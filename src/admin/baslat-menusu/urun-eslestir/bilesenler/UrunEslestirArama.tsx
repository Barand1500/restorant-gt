import { FormAcilirSecim } from '@/formlar/FormAcilirSecim';
import { FormAlani, formInputSinifi } from '@/formlar/FormAlani';
import {
  ESLESTIRME_DURUMLARI,
  PLATFORM_GRUPLARI,
  type EslestirmeDurumu,
  type PlatformGrubu,
} from '@/admin/baslat-menusu/urun-eslestir/tipler';

export interface UrunEslestirFiltre {
  stokAdi: string;
  eslestirme: EslestirmeDurumu;
  platform: PlatformGrubu | 'Tümü';
}

export function bosUrunEslestirFiltre(): UrunEslestirFiltre {
  return { stokAdi: '', eslestirme: 'tumu', platform: 'Getir' };
}

interface UrunEslestirAramaProps {
  filtre: UrunEslestirFiltre;
  onFiltreDegistir: (filtre: UrunEslestirFiltre) => void;
  onTemizle: () => void;
  onEslestir: () => void;
  eslestirAktif: boolean;
}

export function UrunEslestirArama({
  filtre,
  onFiltreDegistir,
  onTemizle,
  onEslestir,
  eslestirAktif,
}: UrunEslestirAramaProps) {
  return (
    <div className="ap-urun-eslestir-arama">
      <div className="ap-urun-eslestir-arama-alanlar">
        <FormAlani etiket="Stok Adı" className="ap-urun-eslestir-alan">
          <input
            type="search"
            className={formInputSinifi}
            placeholder="Ürün adı ara…"
            value={filtre.stokAdi}
            onChange={(e) => onFiltreDegistir({ ...filtre, stokAdi: e.target.value })}
            aria-label="Stok adı"
          />
        </FormAlani>

        <FormAlani etiket="Eşleştirme" className="ap-urun-eslestir-alan">
          <FormAcilirSecim
            value={filtre.eslestirme}
            onChange={(v) => onFiltreDegistir({ ...filtre, eslestirme: v as EslestirmeDurumu })}
            aria-label="Eşleştirme durumu"
            secenekler={ESLESTIRME_DURUMLARI.map((d) => ({ value: d.id, label: d.etiket }))}
          />
        </FormAlani>

        <FormAlani etiket="Platform" className="ap-urun-eslestir-alan">
          <FormAcilirSecim
            value={filtre.platform}
            onChange={(v) =>
              onFiltreDegistir({
                ...filtre,
                platform: v as UrunEslestirFiltre['platform'],
              })
            }
            aria-label="Platform grubu"
            secenekler={[
              { value: 'Tümü', label: 'Tümü' },
              ...PLATFORM_GRUPLARI.map((g) => ({ value: g, label: g })),
            ]}
          />
        </FormAlani>
      </div>

      <div className="ap-urun-eslestir-arama-tuslar">
        <button
          type="button"
          className="ap-eklenti-islem-btn ap-eklenti-islem-btn-ikincil"
          onClick={onTemizle}
        >
          Temizle
        </button>
        <button
          type="button"
          className="ap-eklenti-islem-btn ap-eklenti-islem-btn-birincil"
          disabled={!eslestirAktif}
          onClick={onEslestir}
        >
          Eşleştir
        </button>
      </div>
    </div>
  );
}
