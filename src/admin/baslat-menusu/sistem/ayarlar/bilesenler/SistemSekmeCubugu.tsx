import { useLayoutEffect, useRef, useState } from 'react';
import type { SistemSekmeId } from '@/admin/baslat-menusu/sistem/ayarlar/tipler';
import { SISTEM_SEKMELER } from '@/admin/baslat-menusu/sistem/ayarlar/tipler';
import { AdminIkon } from '@/admin/ortak/AdminIkon';

interface SistemSekmeCubuguProps {
  aktif: SistemSekmeId;
  onDegistir: (id: SistemSekmeId) => void;
  sekmeler?: { id: SistemSekmeId; ad: string; ikon: string }[];
}

export function SistemSekmeCubugu({
  aktif,
  onDegistir,
  sekmeler = SISTEM_SEKMELER,
}: SistemSekmeCubuguProps) {
  const kapsayiciRef = useRef<HTMLDivElement>(null);
  const butonRefler = useRef<Partial<Record<SistemSekmeId, HTMLButtonElement | null>>>({});
  const ilkOlcumYapildiRef = useRef(false);
  const [kaydirici, setKaydirici] = useState({ left: 0, top: 0, width: 0, height: 0, hazir: false, anim: false });

  useLayoutEffect(() => {
    const guncelle = () => {
      const kapsayici = kapsayiciRef.current;
      const aktifBtn = butonRefler.current[aktif];
      if (!kapsayici || !aktifBtn) return;

      const anim = ilkOlcumYapildiRef.current;
      ilkOlcumYapildiRef.current = true;
      setKaydirici({
        left: aktifBtn.offsetLeft,
        top: aktifBtn.offsetTop,
        width: aktifBtn.offsetWidth,
        height: aktifBtn.offsetHeight,
        hazir: true,
        anim,
      });
    };

    guncelle();
    const ro = new ResizeObserver(guncelle);
    if (kapsayiciRef.current) ro.observe(kapsayiciRef.current);
    const aktifEl = butonRefler.current[aktif];
    if (aktifEl) ro.observe(aktifEl);
    window.addEventListener('resize', guncelle);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', guncelle);
    };
  }, [aktif, sekmeler]);

  return (
    <div ref={kapsayiciRef} className="ap-sistem-sekmeler" role="tablist" aria-label="Ayar sekmeleri">
      {kaydirici.hazir && (
        <span
          className={`ap-sistem-sekme-kaydirici${kaydirici.anim ? '' : ' ap-sistem-sekme-kaydirici--ilksnap'}`}
          style={{
            width: `${kaydirici.width}px`,
            height: `${kaydirici.height}px`,
            transform: `translate(${kaydirici.left}px, ${kaydirici.top}px)`,
          }}
          aria-hidden="true"
        />
      )}
      {sekmeler.map((s) => (
        <button
          key={s.id}
          ref={(el) => {
            butonRefler.current[s.id] = el;
          }}
          type="button"
          role="tab"
          aria-selected={aktif === s.id}
          onClick={() => onDegistir(s.id)}
          className={`ap-sistem-sekme ${aktif === s.id ? 'ap-sistem-sekme-aktif' : ''}`}
        >
          <span className="ap-sistem-sekme-ikon" aria-hidden="true">
            <AdminIkon ad={s.ikon} boyut={15} />
          </span>
          <span>{s.ad}</span>
        </button>
      ))}
    </div>
  );
}

export function DurumAnahtari({
  etiket,
  aciklama,
  acik,
  onChange,
  renk = 'yesil',
  ikon,
  devreDisi = false,
  kompakt = false,
  sadeceToggle = false,
}: {
  etiket: string;
  aciklama?: string;
  acik: boolean;
  onChange: (v: boolean) => void;
  renk?: 'yesil' | 'turuncu' | 'mavi' | 'kirmizi';
  ikon?: string;
  devreDisi?: boolean;
  kompakt?: boolean;
  sadeceToggle?: boolean;
}) {
  if (sadeceToggle) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={acik}
        aria-label={etiket}
        disabled={devreDisi}
        onClick={() => onChange(!acik)}
        className={`ap-toggle ${acik ? 'ap-toggle-on' : ''} ${renk === 'turuncu' ? 'ap-toggle-turuncu' : ''} ${devreDisi ? 'cursor-not-allowed opacity-60' : ''}`}
      >
        <span className="ap-toggle-thumb" />
      </button>
    );
  }

  return (
    <div
      className={`ap-sistem-toggle ap-sistem-toggle-${renk} ${kompakt ? 'ap-sistem-toggle-kompakt' : ''} ${acik ? 'ap-sistem-toggle-aktif' : ''} ${devreDisi ? 'opacity-60' : ''}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {ikon && (
          <span className="ap-sistem-toggle-ikon">
            <AdminIkon ad={ikon} />
          </span>
        )}
        <div>
          <span className="ap-heading block text-sm font-semibold">{etiket}</span>
          {aciklama && <span className="ap-muted mt-0.5 block text-xs leading-relaxed">{aciklama}</span>}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={acik}
        aria-label={etiket}
        disabled={devreDisi}
        onClick={() => onChange(!acik)}
        className={`ap-toggle ${acik ? 'ap-toggle-on' : ''} ${renk === 'turuncu' ? 'ap-toggle-turuncu' : ''} ${devreDisi ? 'cursor-not-allowed' : ''}`}
      >
        <span className="ap-toggle-thumb" />
      </button>
    </div>
  );
}
