import { FormOneriSecim } from '@/formlar/FormOneriSecim';

interface OneriInputProps {
  deger: string;
  onDegistir: (deger: string) => void;
  oneriler: readonly string[];
  placeholder?: string;
  'aria-label': string;
}

export function OneriInput({ deger, onDegistir, oneriler, placeholder, 'aria-label': ariaLabel }: OneriInputProps) {
  return (
    <FormOneriSecim
      value={deger}
      onChange={onDegistir}
      oneriler={oneriler}
      placeholder={placeholder}
      className="ap-master-excel-input ap-odeme-grup-input"
      aria-label={ariaLabel}
    />
  );
}
