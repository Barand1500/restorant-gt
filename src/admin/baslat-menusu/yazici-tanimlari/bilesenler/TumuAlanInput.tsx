import { FormAlani, formInputSinifi } from '@/formlar/FormAlani';
import { FormOneriSecim } from '@/formlar/FormOneriSecim';
import { YAZICI_TUMU } from '@/admin/baslat-menusu/yazici-tanimlari/tipler';

interface TumuAlanInputProps {
  etiket: string;
  deger: string;
  placeholder?: string;
  onDegistir: (deger: string) => void;
  oneriler?: readonly string[];
}

export function TumuAlanInput({ etiket, deger, placeholder, onDegistir, oneriler }: TumuAlanInputProps) {
  const tumuMu = deger === YAZICI_TUMU;

  return (
    <div className="ap-yazici-alan-satir">
      <FormAlani etiket={etiket} className="ap-yazici-alan flex-1 min-w-0">
        {oneriler && oneriler.length > 0 ? (
          <FormOneriSecim
            value={deger}
            onChange={onDegistir}
            oneriler={oneriler}
            placeholder={placeholder ?? 'Tümü için *'}
            aria-label={etiket}
          />
        ) : (
          <input
            className={formInputSinifi}
            value={deger}
            onChange={(e) => onDegistir(e.target.value)}
            placeholder={placeholder ?? 'Tümü için *'}
            aria-label={etiket}
          />
        )}
      </FormAlani>
      <button
        type="button"
        className={`ap-yazici-tumu-tus ${tumuMu ? 'ap-yazici-tumu-tus-aktif' : ''}`}
        onClick={() => onDegistir(YAZICI_TUMU)}
        title="Tümü (*)"
      >
        Tümü
      </button>
    </div>
  );
}
