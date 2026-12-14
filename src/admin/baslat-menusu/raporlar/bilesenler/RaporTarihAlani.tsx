import { FormTarihSecici } from '@/formlar/FormTarihSecici';

interface RaporTarihAlaniProps {
  deger: string;
  onDegistir: (iso: string) => void;
  ariaLabel?: string;
}

export function RaporTarihAlani({ deger, onDegistir, ariaLabel }: RaporTarihAlaniProps) {
  return (
    <FormTarihSecici
      value={deger}
      onChange={onDegistir}
      aria-label={ariaLabel}
      temizlenebilir={false}
      kapsayiciSinif="ap-rapor-tarih-alan-secici"
    />
  );
}
