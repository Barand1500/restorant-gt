import { SilOnayModal } from '@/admin/ortak/SilOnayModal';
import type { RolTanimi } from '@/admin/baslat-menusu/musteri-ajans/roller/api';

interface RolSilModalProps {
  acik: boolean;
  rol: RolTanimi | null;
  onKapat: () => void;
  onOnayla: () => void;
}

export function RolSilModal({ acik, rol, onKapat, onOnayla }: RolSilModalProps) {
  if (!rol) return null;

  return (
    <SilOnayModal
      acik={acik}
      baslik="Bu rolü silmek istiyor musunuz?"
      vurguMetin={`${rol.baslik} (${rol.kod})`}
      aciklama="rolü silinecektir. Değişikliğin kalıcı olması için Kaydet'e basmanız gerekir."
      onKapat={onKapat}
      onOnayla={() => {
        onOnayla();
        onKapat();
      }}
    />
  );
}
