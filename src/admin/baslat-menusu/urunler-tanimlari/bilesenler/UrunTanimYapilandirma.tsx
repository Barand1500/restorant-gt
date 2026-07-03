import { useState } from 'react';
import { AdminSekmeler } from '@/admin/ortak/AdminFormBilesenleri';
import { UrunSecenekPanel, UrunSecimPanel } from '@/admin/baslat-menusu/urunler-tanimlari/bilesenler/UrunSecimPanelleri';
import type { UrunTanimi } from '@/admin/baslat-menusu/urunler-tanimlari/tipler';

type YapilandirmaSekme = 'seviye1' | 'seviye2' | 'secenekler';

interface UrunTanimYapilandirmaProps {
  urun: UrunTanimi;
  onDegistir: (urun: UrunTanimi) => void;
}

export function UrunTanimYapilandirma({ urun, onDegistir }: UrunTanimYapilandirmaProps) {
  const [sekme, setSekme] = useState<YapilandirmaSekme>('secenekler');

  const seviye1Sayisi = urun.seviye1.length;
  const seviye2Sayisi = urun.seviye2.length;
  const secenekSayisi = urun.secenekler.length;

  return (
    <section className="ap-urun-yapilandirma">
      <header className="ap-urun-yapilandirma-baslik">
        <div>
          <h2 className="ap-heading text-sm font-semibold">Menü Yapılandırması</h2>
          <p className="ap-muted text-xs">Combo ve menü ürünleri için seçim katmanları ve seçenekler</p>
        </div>
        <AdminSekmeler
          sekmeler={[
            { id: 'seviye1', etiket: `1. Seviye${seviye1Sayisi ? ` (${seviye1Sayisi})` : ''}` },
            { id: 'seviye2', etiket: `2. Seviye${seviye2Sayisi ? ` (${seviye2Sayisi})` : ''}` },
            { id: 'secenekler', etiket: `Seçenekler${secenekSayisi ? ` (${secenekSayisi})` : ''}` },
          ]}
          aktif={sekme}
          onDegistir={setSekme}
        />
      </header>

      <div className="ap-urun-yapilandirma-icerik">
        {sekme === 'seviye1' && (
          <UrunSecimPanel
            baslik="1. Seviye Seçim"
            aciklama="Menü veya combo ürünlerde birinci seçim katmanı"
            satirlar={urun.seviye1}
            onDegistir={(seviye1) => onDegistir({ ...urun, seviye1 })}
          />
        )}
        {sekme === 'seviye2' && (
          <UrunSecimPanel
            baslik="2. Seviye Seçim"
            aciklama="İkinci seçim katmanı (porsiyon, lavaş vb.)"
            satirlar={urun.seviye2}
            onDegistir={(seviye2) => onDegistir({ ...urun, seviye2 })}
          />
        )}
        {sekme === 'secenekler' && <UrunSecenekPanel urun={urun} onDegistir={onDegistir} />}
      </div>
    </section>
  );
}
