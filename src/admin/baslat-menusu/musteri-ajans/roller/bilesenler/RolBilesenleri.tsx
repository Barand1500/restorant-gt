import { useMemo, type ComponentType } from 'react';
import { Eye, Minus, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { YETKI_ETIKETLERI, type RolTanimi, type YetkiKodu, type YetkiTanimi } from '@/admin/baslat-menusu/musteri-ajans/roller/api';
import { AdminIkon } from '@/admin/ortak/AdminIkon';
import { adminGizliModuller, adminModulleri, MASTER_MENU_GORUNUR } from '@/admin/veri/adminMenuYapisi';
import { formInputSinifi } from '@/formlar/FormAlani';

const SISTEM_ROL_KODLARI = new Set([
  'SUPER_ADMIN',
  'AJANS_ADMIN',
  'MUSTERI_ADMIN',
  'EDITOR',
  'SEO_EDITOR',
  'GORUNTULEME',
]);

const YETKI_IKONLARI: Record<YetkiKodu, ComponentType<{ size?: number; className?: string }>> = {
  goruntuleme: Eye,
  ekleme: Plus,
  duzenleme: Pencil,
  silme: Trash2,
  kullanici_yonetimi: Users,
};

export interface YetkiSayfaTanimi {
  id: string;
  baslik: string;
}

export const YETKI_SAYFALARI: YetkiSayfaTanimi[] = (() => {
  const gorulen = new Set<string>();
  const sonuc: YetkiSayfaTanimi[] = [];
  for (const m of [...adminModulleri, ...adminGizliModuller]) {
    if (!MASTER_MENU_GORUNUR && m.id === 'master') continue;
    if (gorulen.has(m.id)) continue;
    gorulen.add(m.id);
    sonuc.push({ id: m.id, baslik: m.baslik });
  }
  return sonuc;
})();

export function rolSayfaYetkileriAl(rol: RolTanimi, sayfaId: string): YetkiKodu[] {
  return rol.sayfaYetkileri?.[sayfaId] ?? rol.yetkiler;
}

export type YetkiHucreDurum = 'tam' | 'kismi' | 'yok';

export function rolYetkiDurumu(
  rol: RolTanimi,
  sayfaId: string,
  yetkiKod: YetkiKodu,
  sayfalar: readonly YetkiSayfaTanimi[] = YETKI_SAYFALARI
): YetkiHucreDurum {
  if (sayfaId !== '__tumu__') {
    return rolSayfaYetkileriAl(rol, sayfaId).includes(yetkiKod) ? 'tam' : 'yok';
  }
  if (sayfalar.length === 0) return rol.yetkiler.includes(yetkiKod) ? 'tam' : 'yok';
  let sayac = 0;
  for (const s of sayfalar) {
    if (rolSayfaYetkileriAl(rol, s.id).includes(yetkiKod)) sayac += 1;
  }
  if (sayac === 0) return 'yok';
  if (sayac === sayfalar.length) return 'tam';
  return 'kismi';
}

export function rolSilinebilirMi(rol: RolTanimi): boolean {
  if (SISTEM_ROL_KODLARI.has(rol.kod)) return false;
  return rol.sistemRolu !== true;
}

interface RolMatrisiProps {
  roller: RolTanimi[];
  yetkiler: YetkiTanimi[];
  seciliSayfaId: string;
  onSayfaSec: (sayfaId: string) => void;
  sayfaArama: string;
  onSayfaAramaDegistir: (q: string) => void;
  duzenlenebilir?: boolean;
  onYetkiToggle?: (rolKod: string, yetkiKod: YetkiKodu, sayfaId: string) => void;
}

export function RolMatrisi({
  roller,
  yetkiler,
  seciliSayfaId,
  onSayfaSec,
  sayfaArama,
  onSayfaAramaDegistir,
  duzenlenebilir,
  onYetkiToggle,
}: RolMatrisiProps) {
  const filtreliSayfalar = useMemo(() => {
    const q = sayfaArama.trim().toLocaleLowerCase('tr');
    if (!q) return YETKI_SAYFALARI;
    return YETKI_SAYFALARI.filter((s) => s.baslik.toLocaleLowerCase('tr').includes(q));
  }, [sayfaArama]);

  return (
    <div className="ap-rol-matris-duzen">
      <aside className="ap-rol-sayfa-sidebar" aria-label="Sayfa seçimi">
        <div className="ap-rol-sayfa-arama-kutu">
          <input
            type="search"
            className="ap-rol-sayfa-arama"
            placeholder="Sayfa ara..."
            value={sayfaArama}
            onChange={(e) => onSayfaAramaDegistir(e.target.value)}
            aria-label="Sayfa ara"
          />
        </div>
        <div className="ap-scroll ap-rol-sayfa-liste">
          <button
            type="button"
            onClick={() => onSayfaSec('__tumu__')}
            className={`ap-rol-sayfa-btn${seciliSayfaId === '__tumu__' ? ' ap-rol-sayfa-btn--aktif' : ''}`}
          >
            Tüm sayfalar
          </button>
          {filtreliSayfalar.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSayfaSec(s.id)}
              className={`ap-rol-sayfa-btn${seciliSayfaId === s.id ? ' ap-rol-sayfa-btn--aktif' : ''}`}
            >
              {s.baslik}
            </button>
          ))}
        </div>
      </aside>

      <div className="ap-rol-matris-kutu">
        <table className="ap-rol-matris-tablo">
          <thead>
            <tr>
              <th>ROL</th>
              {yetkiler.map((y) => {
                const Ikon = YETKI_IKONLARI[y.kod];
                return (
                  <th key={y.kod} className="text-center">
                    <div className="flex flex-col items-center gap-1">
                      {Ikon && <Ikon size={13} className="opacity-70" />}
                      <span>{y.etiket.toLocaleUpperCase('tr')}</span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {roller.map((rol) => {
              const superAdmin = rol.kod === 'SUPER_ADMIN';
              const hucreDuzenlenebilir = duzenlenebilir && !superAdmin;
              const sistemRolu = !rolSilinebilirMi(rol);

              return (
                <tr key={rol.kod}>
                  <td>
                    <div className="ap-heading text-xs font-bold">{rol.baslik}</div>
                    <div className="ap-muted mt-0.5 text-[11px]">{rol.kod}</div>
                    {sistemRolu && (
                      <span className="ap-rol-sistem-rozet">
                        <AdminIkon ad="kilit" boyut={10} />
                        <span>SİSTEM ROLÜ</span>
                      </span>
                    )}
                  </td>
                  {yetkiler.map((y) => {
                    const durum = rolYetkiDurumu(rol, seciliSayfaId, y.kod);
                    const sinif =
                      durum === 'tam'
                        ? 'ap-rol-yetki-kutu ap-rol-yetki-kutu--aktif'
                        : durum === 'kismi'
                          ? 'ap-rol-yetki-kutu ap-rol-yetki-kutu--kismi'
                          : 'ap-rol-yetki-kutu';

                    return (
                      <td key={y.kod} className="text-center">
                        {hucreDuzenlenebilir ? (
                          <button
                            type="button"
                            onClick={() => onYetkiToggle?.(rol.kod, y.kod, seciliSayfaId)}
                            className={sinif}
                            title={
                              durum === 'tam'
                                ? 'Yetkiyi kaldır'
                                : durum === 'kismi'
                                  ? 'Tüm sayfalara ver'
                                  : 'Yetki ver'
                            }
                            aria-pressed={durum === 'tam'}
                          >
                            {durum === 'tam' ? (
                              <AdminIkon ad="onay" boyut={13} />
                            ) : durum === 'kismi' ? (
                              <Minus size={13} />
                            ) : (
                              <span aria-hidden>·</span>
                            )}
                          </button>
                        ) : (
                          <span
                            className={`${sinif} ap-rol-yetki-kutu--kilitli`}
                            aria-label={durum === 'tam' ? 'Etkin' : durum === 'kismi' ? 'Kısmi' : 'Pasif'}
                          >
                            {durum === 'tam' ? (
                              <AdminIkon ad="onay" boyut={13} />
                            ) : durum === 'kismi' ? (
                              <Minus size={13} />
                            ) : (
                              <span aria-hidden>·</span>
                            )}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export interface YeniRolTaslak {
  baslik: string;
  aciklama: string;
}

interface RolKartlariProps {
  roller: RolTanimi[];
  seciliKod: string | null;
  duzenlenebilir?: boolean;
  onSec?: (rol: RolTanimi) => void;
  onDuzenle?: (rol: RolTanimi) => void;
  yeniRolTaslak?: YeniRolTaslak | null;
  onYeniRolDegistir?: (taslak: YeniRolTaslak) => void;
  onYeniRolIptal?: () => void;
  onYeniRolOnayla?: () => void;
}

export function RolKartlari({
  roller,
  seciliKod,
  duzenlenebilir,
  onSec,
  onDuzenle,
  yeniRolTaslak,
  onYeniRolDegistir,
  onYeniRolIptal,
  onYeniRolOnayla,
}: RolKartlariProps) {
  return (
    <div className="ap-rol-kart-grid">
      {roller.map((rol) => {
        const secili = seciliKod === rol.kod;
        const sistemRolu = !rolSilinebilirMi(rol);
        const yetkiliSayfalar = YETKI_SAYFALARI.filter((s) => rolSayfaYetkileriAl(rol, s.id).length > 0);
        const toplamYetki = YETKI_SAYFALARI.reduce(
          (toplam, s) => toplam + rolSayfaYetkileriAl(rol, s.id).length,
          0
        );
        const kalanSayfa = Math.max(0, yetkiliSayfalar.length - 4);

        return (
          <div key={rol.kod} className={`ap-rol-kart${secili ? ' ap-rol-kart--secili' : ''}`}>
            <button
              type="button"
              onClick={() => onSec?.(rol)}
              disabled={!duzenlenebilir}
              className={`flex flex-1 flex-col text-left ${duzenlenebilir ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <div className="pr-8">
                <h3 className="ap-heading text-sm font-bold">{rol.baslik}</h3>
                <p className="ap-muted mt-0.5 text-[11px]">{rol.kod}</p>
              </div>

              {sistemRolu ? (
                <div className="ap-rol-kart-sistem-rozet">
                  <AdminIkon ad="kilit" boyut={11} />
                  <span>SİSTEM</span>
                </div>
              ) : (
                rol.aciklama && <p className="ap-muted mt-2 text-xs leading-relaxed">{rol.aciklama}</p>
              )}

              <div className="ap-rol-kart-ayrac" />

              <div className="flex flex-wrap gap-1.5">
                {rol.yetkiler.map((y) => (
                  <span key={y} className={`ap-rol-yetki-rozet ap-rol-yetki-rozet--${y}`}>
                    {YETKI_ETIKETLERI[y] ?? y.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>

              {yetkiliSayfalar.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {yetkiliSayfalar.slice(0, 4).map((s) => (
                    <span key={s.id} className="ap-rol-sayfa-rozet">
                      {s.baslik}
                    </span>
                  ))}
                  {kalanSayfa > 0 && <span className="ap-rol-sayfa-rozet">+{kalanSayfa} sayfa</span>}
                </div>
              )}

              <p className="ap-rol-kart-ozet">
                {yetkiliSayfalar.length} sayfa · {toplamYetki} yetki
              </p>
            </button>

            {duzenlenebilir && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDuzenle?.(rol);
                }}
                className="ap-rol-kart-duzenle-btn"
                title="Rolü düzenle"
                aria-label={`${rol.baslik} düzenle`}
              >
                <AdminIkon ad="duzenle" boyut={13} />
              </button>
            )}
          </div>
        );
      })}

      {yeniRolTaslak && (
        <div className="ap-rol-yeni-kart">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ap-accent)]">
              YENİ ROL
            </span>
            <button
              type="button"
              onClick={onYeniRolIptal}
              className="ap-rol-kart-duzenle-btn !static"
              aria-label="Yeni rolü iptal et"
            >
              <AdminIkon ad="kapat" boyut={13} />
            </button>
          </div>

          <div className="space-y-2.5">
            <input
              className={formInputSinifi}
              placeholder="Rol adı"
              value={yeniRolTaslak.baslik}
              onChange={(e) => onYeniRolDegistir?.({ ...yeniRolTaslak, baslik: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && yeniRolTaslak.baslik.trim()) {
                  e.preventDefault();
                  onYeniRolOnayla?.();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  onYeniRolIptal?.();
                }
              }}
              autoFocus
            />
            <textarea
              className={`${formInputSinifi} min-h-[68px] resize-y`}
              placeholder="Kısa açıklama (isteğe bağlı)"
              value={yeniRolTaslak.aciklama}
              onChange={(e) => onYeniRolDegistir?.({ ...yeniRolTaslak, aciklama: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (yeniRolTaslak.baslik.trim()) {
                    onYeniRolOnayla?.();
                  }
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  onYeniRolIptal?.();
                }
              }}
            />
            <p className="ap-muted text-[11px]">Rol adını yazın — kod otomatik oluşur</p>
          </div>

          <div className="ap-rol-kart-ayrac" />
          <p className="ap-muted text-[11px]">Matristen sayfa bazlı yetkileri işaretleyin</p>
        </div>
      )}
    </div>
  );
}
