import type { ReactNode } from 'react';

interface FormAlaniProps {
  etiket: string;
  aciklama?: string;
  className?: string;
  children: ReactNode;
}

export function FormAlani({ etiket, aciklama, className, children }: FormAlaniProps) {
  return (
    <div className={className ? `ap-form-alani ${className}` : 'ap-form-alani'}>
      <fieldset className="ap-form-fieldset">
        <legend className="ap-form-legend">{etiket}</legend>
        <div className="ap-form-fieldset-icerik">{children}</div>
      </fieldset>
      {aciklama && <p className="ap-form-alani-aciklama ap-muted">{aciklama}</p>}
    </div>
  );
}

export const formInputSinifi =
  'ap-input w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[var(--ap-accent)] focus:ring-1 focus:ring-[var(--ap-accent)]';

export const formSelectSinifi = formInputSinifi;
