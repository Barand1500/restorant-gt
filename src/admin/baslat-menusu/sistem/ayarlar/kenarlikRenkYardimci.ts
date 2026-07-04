import type { AdminTema } from '@/baglamlar/AdminTemaContext';

export type KenarlikRenk = 'mavi' | 'turuncu';

export const KENARLIK_RENK_SECENEKLERI: { id: KenarlikRenk; ad: string; renk: string }[] = [
  { id: 'mavi', ad: 'Mavi', renk: '#3b82f6' },
  { id: 'turuncu', ad: 'Turuncu', renk: '#FF6000' },
];

const STORAGE_KEY = 'restorant-kenarlik-renk';

const VARSAYILAN_MAVI: Record<AdminTema, string> = {
  koyu: '#3b82f6',
  acik: '#2563eb',
};

const TURUNCU = '#FF6000';

export function kenarlikRenkNormalize(deger: unknown): KenarlikRenk {
  return deger === 'turuncu' ? 'turuncu' : 'mavi';
}

export function kenarlikRenkOku(): KenarlikRenk {
  try {
    const ham = localStorage.getItem(STORAGE_KEY);
    return kenarlikRenkNormalize(ham);
  } catch {
    return 'mavi';
  }
}

export function kenarlikRenkKaydet(renk: KenarlikRenk) {
  localStorage.setItem(STORAGE_KEY, renk);
}

export function kenarlikRenkHex(renk: KenarlikRenk, tema: AdminTema): string {
  if (renk === 'turuncu') return TURUNCU;
  return VARSAYILAN_MAVI[tema];
}

export function kenarlikRenkCssDegiskeni(
  renk: KenarlikRenk,
  tema: AdminTema
): Record<string, string> {
  return { '--ap-accent': kenarlikRenkHex(renk, tema) };
}

export function kenarlikRenkYayinla(renk: KenarlikRenk) {
  kenarlikRenkKaydet(renk);
  window.dispatchEvent(new CustomEvent('ap-kenarlik-renk-guncellendi', { detail: renk }));
}
