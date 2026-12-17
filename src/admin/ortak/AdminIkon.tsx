import type { LucideIcon } from 'lucide-react';
import {
  AlarmClock,
  AlertTriangle,
  AppWindow,
  Armchair,
  ArrowLeftRight,
  Asterisk,
  Ban,
  BarChart3,
  Bell,
  Bike,
  BookOpen,
  Building2,
  Bot,
  Calculator,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  ChefHat,
  CircleDollarSign,
  CircleDot,
  ClipboardList,
  Clock,
  Code2,
  Construction,
  Contrast,
  CreditCard,
  Database,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  FolderOpen,
  GitFork,
  Globe,
  Handshake,
  HelpCircle,
  Home,
  Hourglass,
  Info,
  KeyRound,
  Keyboard,
  Lightbulb,
  Link2,
  Lock,
  Mail,
  Map as MapIcon,
  MapPin,
  MessageSquare,
  Monitor,
  Moon,
  MousePointerClick,
  NotebookPen,
  Package,
  Palette,
  PauseCircle,
  Pencil,
  Phone,
  Plus,
  Printer,
  Puzzle,
  Receipt,
  RefreshCw,
  Rocket,
  Ruler,
  Save,
  Scale,
  Scissors,
  ScrollText,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Store,
  Sun,
  Sunrise,
  Tag,
  Ticket,
  Timer,
  Trash2,
  TrendingUp,
  Upload,
  User,
  Users,
  Utensils,
  WifiOff,
  Wrench,
  X,
  Zap,
} from 'lucide-react';

export type AdminIkonAdi =
  | 'veritabani'
  | 'kullanicilar'
  | 'kullanici'
  | 'kilit'
  | 'yetki'
  | 'ayarlar'
  | 'tamir'
  | 'sekmeler'
  | 'klavye'
  | 'log'
  | 'kaydet'
  | 'pano'
  | 'grafik'
  | 'paket'
  | 'takvim'
  | 'yildirim'
  | 'ev'
  | 'belge'
  | 'not'
  | 'eklenti'
  | 'fare'
  | 'kalkan'
  | 'engelle'
  | 'dunya'
  | 'roket'
  | 'monitor'
  | 'arama'
  | 'parilti'
  | 'insaat'
  | 'uyari'
  | 'bilgi'
  | 'ampul'
  | 'soru'
  | 'kapat'
  | 'onay'
  | 'onay-daire'
  | 'ekle'
  | 'sil'
  | 'duzenle'
  | 'yenile'
  | 'kes'
  | 'indir'
  | 'yukle'
  | 'baglanti'
  | 'goster'
  | 'gizle'
  | 'yildiz'
  | 'yildiz-bos'
  | 'degistir'
  | 'ay'
  | 'gunes'
  | 'gun-dogumu'
  | 'tema'
  | 'para'
  | 'masa'
  | 'trend'
  | 'aktif-nokta'
  | 'etiket'
  | 'defter'
  | 'sepet'
  | 'restoran'
  | 'yazici'
  | 'saat'
  | 'kronometre'
  | 'alarm'
  | 'terazi'
  | 'kart'
  | 'fis'
  | 'bildirim'
  | 'kurye'
  | 'mesaj'
  | 'mutfak'
  | 'magaza'
  | 'bina'
  | 'bayi'
  | 'konum'
  | 'harita'
  | 'agac'
  | 'lisans'
  | 'bekliyor'
  | 'duraklat'
  | 'palet'
  | 'anahtar'
  | 'telefon'
  | 'eposta'
  | 'bot'
  | 'cetvel'
  | 'pencere'
  | 'kitap'
  | 'klasor'
  | 'hesap-makinesi'
  | 'yildiz-kutu'
  | 'kod'
  | 'takvim-saat'
  | 'kalkan-uyari'
  | 'baglanti-yok';

const IKON_HARITASI: Record<AdminIkonAdi, LucideIcon> = {
  veritabani: Database,
  kullanicilar: Users,
  kullanici: User,
  kilit: Lock,
  yetki: ShieldCheck,
  ayarlar: Settings,
  tamir: Wrench,
  sekmeler: FolderKanban,
  klavye: Keyboard,
  log: ScrollText,
  kaydet: Save,
  pano: ClipboardList,
  grafik: BarChart3,
  paket: Package,
  takvim: Calendar,
  yildirim: Zap,
  ev: Home,
  belge: FileText,
  not: NotebookPen,
  eklenti: Puzzle,
  fare: MousePointerClick,
  kalkan: Shield,
  engelle: Ban,
  dunya: Globe,
  roket: Rocket,
  monitor: Monitor,
  arama: Search,
  parilti: Sparkles,
  insaat: Construction,
  uyari: AlertTriangle,
  bilgi: Info,
  ampul: Lightbulb,
  soru: HelpCircle,
  kapat: X,
  onay: Check,
  'onay-daire': CheckCircle2,
  ekle: Plus,
  sil: Trash2,
  duzenle: Pencil,
  yenile: RefreshCw,
  kes: Scissors,
  indir: Download,
  yukle: Upload,
  baglanti: Link2,
  goster: Eye,
  gizle: EyeOff,
  yildiz: Star,
  'yildiz-bos': Star,
  degistir: ArrowLeftRight,
  ay: Moon,
  gunes: Sun,
  'gun-dogumu': Sunrise,
  tema: Contrast,
  para: CircleDollarSign,
  masa: Armchair,
  trend: TrendingUp,
  'aktif-nokta': CircleDot,
  etiket: Tag,
  defter: BookOpen,
  sepet: ShoppingCart,
  restoran: Utensils,
  yazici: Printer,
  saat: Clock,
  kronometre: Timer,
  alarm: AlarmClock,
  terazi: Scale,
  kart: CreditCard,
  fis: Receipt,
  bildirim: Bell,
  kurye: Bike,
  mesaj: MessageSquare,
  mutfak: ChefHat,
  magaza: Store,
  bina: Building2,
  bayi: Handshake,
  konum: MapPin,
  harita: MapIcon,
  agac: GitFork,
  lisans: Ticket,
  bekliyor: Hourglass,
  duraklat: PauseCircle,
  palet: Palette,
  anahtar: KeyRound,
  telefon: Phone,
  eposta: Mail,
  bot: Bot,
  cetvel: Ruler,
  pencere: AppWindow,
  kitap: BookOpen,
  klasor: FolderOpen,
  'hesap-makinesi': Calculator,
  'yildiz-kutu': Asterisk,
  kod: Code2,
  'takvim-saat': CalendarClock,
  'kalkan-uyari': ShieldAlert,
  'baglanti-yok': WifiOff,
};

/** Veritabanı veya önbellekte kalmış eski emoji değerlerini flat ikona çevirir */
const EMOJI_IKON_HARITASI: Record<string, AdminIkonAdi> = {
  '\u{2328}': 'klavye',
  '\u{2328}\u{FE0F}': 'klavye',
  '\u{2715}': 'kapat',
  '\u{1F3E2}': 'bina',
  '\u{1F91D}': 'bayi',
  '\u{1F4CD}': 'konum',
  '\u{2705}': 'onay-daire',
  '\u{23F3}': 'bekliyor',
  '\u{23F8}\u{FE0F}': 'duraklat',
  '\u{23F8}': 'duraklat',
  '\u{1F4E6}': 'paket',
  '\u{1F3EA}': 'magaza',
  '\u{2139}\u{FE0F}': 'bilgi',
  '\u{2139}': 'bilgi',
  '\u{2699}\u{FE0F}': 'ayarlar',
  '\u{2699}': 'ayarlar',
  '\u{1F464}': 'kullanici',
  '\u{1F4DC}': 'log',
  '\u{1F50D}': 'arama',
  '\u{1F9E9}': 'eklenti',
  '\u{1F37D}\u{FE0F}': 'restoran',
  '\u{1F37D}': 'restoran',
  '\u{1F465}': 'kullanicilar',
  '\u{1F3AB}': 'lisans',
  '\u{1F512}': 'kilit',
  '\u{2713}': 'onay',
  '\u{270F}\u{FE0F}': 'duzenle',
  '\u{270F}': 'duzenle',
  '\u{1F319}': 'ay',
  '\u{1F6D2}': 'sepet',
  '\u{1F4CA}': 'grafik',
  '\u{1F4C5}': 'takvim',
  '\u{1F4B0}': 'para',
  '\u{1FA91}': 'masa',
  '\u{1F4C8}': 'trend',
  '\u{1F7E2}': 'aktif-nokta',
  '\u{1F3F7}\u{FE0F}': 'etiket',
  '\u{1F3F7}': 'etiket',
  '\u{1F4D2}': 'defter',
  '\u{1F4CB}': 'pano',
  '\u{1F5D1}\u{FE0F}': 'sil',
  '\u{1F5D1}': 'sil',
  '\u{2728}': 'parilti',
  '\u{1F527}': 'tamir',
  '\u{23F1}': 'kronometre',
  '\u{23F1}\u{FE0F}': 'kronometre',
  '\u{1F4DE}': 'telefon',
  '\u{2709}\u{FE0F}': 'eposta',
  '\u{2709}': 'eposta',
  '\u{2605}': 'yildiz',
  '\u{2606}': 'yildiz-bos',
  '\u{1F5B1}\u{FE0F}': 'fare',
  '\u{1F5B1}': 'fare',
  '\u{1F3E0}': 'ev',
  '\u{1F6E1}\u{FE0F}': 'kalkan',
  '\u{1F6E1}': 'kalkan',
  '\u{1F916}': 'bot',
  '\u{1F4E5}': 'indir',
  '\u{1F4E4}': 'yukle',
  '\u{1F310}': 'dunya',
  '\u{26A1}': 'yildirim',
  '\u{1F6AB}': 'engelle',
  '\u{2702}\u{FE0F}': 'kes',
  '\u{2702}': 'kes',
  '\u{1F4C4}': 'belge',
  '\u{2795}': 'ekle',
  '\u{1F4BE}': 'kaydet',
  '\u{1F504}': 'yenile',
  '\u{1F313}': 'tema',
  '\u{1F550}': 'saat',
  '\u{1F305}': 'gun-dogumu',
  '\u{2600}\u{FE0F}': 'gunes',
  '\u{2600}': 'gunes',
  '\u{1F5A8}\u{FE0F}': 'yazici',
  '\u{1F5A8}': 'yazici',
  '\u{23F0}': 'alarm',
  '\u{2696}\u{FE0F}': 'terazi',
  '\u{2696}': 'terazi',
  '\u{2B50}': 'yildiz',
  '\u{1F4B3}': 'kart',
  '\u{1F517}': 'baglanti',
  '\u{1F9FE}': 'fis',
  '\u{1F514}': 'bildirim',
  '\u{1F6F5}': 'kurye',
  '\u{1F4AC}': 'mesaj',
  '\u{1F5C4}\u{FE0F}': 'veritabani',
  '\u{1F5C4}': 'veritabani',
  '\u{1F435}': 'goster',
  '\u{1F648}': 'gizle',
  '\u{1F511}': 'anahtar',
  '\u{1F3A8}': 'palet',
  '\u{1F373}': 'mutfak',
  '\u{1F6A7}': 'insaat',
  '\u{1F4DD}': 'not',
  '\u{1F4C6}': 'takvim',
  '\u{1F680}': 'roket',
  '\u{1F5A5}\u{FE0F}': 'monitor',
  '\u{1F5A5}': 'monitor',
  '\u{26A0}\u{FE0F}': 'uyari',
  '\u{26A0}': 'uyari',
  '\u{1F4A1}': 'ampul',
  '\u{1F5FA}\u{FE0F}': 'harita',
  '\u{1F5FA}': 'harita',
  '\u{1F333}': 'agac',
  '\u{1F510}': 'yetki',
  '\u{1F5C2}\u{FE0F}': 'sekmeler',
  '\u{1F5C2}': 'sekmeler',
  '\u{2753}': 'soru',
  '\u{1F4D0}': 'cetvel',
  '\u{1F500}': 'degistir',
  '\u{1FA9F}': 'pencere',
  '\u{1F4D6}': 'kitap',
  '\u{2733}\u{FE0F}': 'yildiz-kutu',
  '\u{2733}': 'yildiz-kutu',
  '\u{1F4C2}': 'klasor',
  '\u{1F9EE}': 'hesap-makinesi',
  '\u{2194}': 'degistir',
};

export function adminIkonCoz(ad?: string): AdminIkonAdi {
  if (!ad) return 'belge';
  const temiz = ad.trim();
  if (temiz in IKON_HARITASI) return temiz as AdminIkonAdi;
  if (temiz in EMOJI_IKON_HARITASI) return EMOJI_IKON_HARITASI[temiz];
  return 'belge';
}

interface AdminIkonProps {
  ad?: string;
  boyut?: number | string;
  className?: string;
  strokeWidth?: number;
}

export function AdminIkon({ ad, boyut = '1em', className = '', strokeWidth = 1.75 }: AdminIkonProps) {
  const anahtar = adminIkonCoz(ad);
  const Bilesen = IKON_HARITASI[anahtar] ?? FileText;
  const dolgu = anahtar === 'yildiz' ? 'currentColor' : 'none';
  return (
    <Bilesen
      size={boyut}
      strokeWidth={strokeWidth}
      fill={dolgu}
      className={`inline-block shrink-0 align-middle ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
