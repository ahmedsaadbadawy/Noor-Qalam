import React from 'react';
import {
  Sparkles,
  Mountain,
  Sun,
  LayoutGrid,
  Palette,
  BookOpen,
  PenTool,
  Compass,
  Scale,
  Star,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Play,
  Pause,
  CirclePause,
  RotateCcw,
  Undo2,
  Redo2,
  Lightbulb,
  Shuffle,
  Check,
  CheckCircle2,
  Circle,
  AlertCircle,
  AlertTriangle,
  PlusCircle,
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  Zap,
  Flame,
  Trophy,
  Award,
  Medal,
  BarChart3,
  Layers,
  Calendar,
  Leaf,
  Images,
  LayoutDashboard,
  Folder,
  Save,
  Download,
  Upload,
  Trash2,
  X,
  Type,
  Frame,
  Landmark,
  BookMarked,
  Anchor,
  Ship,
  Wind,
  Shield,
  Droplets,
  Coins,
  Moon,
  Eye,
  Calculator,
  Stethoscope,
  Building2,
  Gauge,
  History,
  ListOrdered,
  Clock,
  Search,
  Settings,
  RefreshCw,
  FileJson,
  ChevronLeft,
  ChevronRight,
  Move,
  Maximize2,
  Minimize2,
  Grid,
  SlidersHorizontal,
  Info,
  HelpCircle,
  Menu,
  ShieldCheck,
  BadgeCheck,
  Flag,
  SkipBack,
  SkipForward,
  Heart,
  Handshake,
  Users,
  HandHeart,
  Github,
  Linkedin,
  Phone,
} from 'lucide-react';

export type IconName =
  | 'auto_awesome'
  | 'landscape'
  | 'wb_sunny'
  | 'wb_incandescent'
  | 'grid_view'
  | 'palette'
  | 'menu_book'
  | 'draw'
  | 'explore'
  | 'balance'
  | 'stars'
  | 'star'
  | 'star_outline'
  | 'arrow_back'
  | 'arrow_forward'
  | 'arrow_upward'
  | 'arrow_downward'
  | 'play_arrow'
  | 'pause'
  | 'pause_circle'
  | 'restart_alt'
  | 'undo'
  | 'redo'
  | 'lightbulb'
  | 'tips_and_updates'
  | 'shuffle'
  | 'check'
  | 'check_circle'
  | 'radio_button_unchecked'
  | 'error'
  | 'warning'
  | 'add_circle'
  | 'add_circle_outline'
  | 'lock'
  | 'unlock'
  | 'volume_up'
  | 'volume_off'
  | 'bolt'
  | 'flare'
  | 'flame'
  | 'emoji_events'
  | 'workspace_premium'
  | 'military_tech'
  | 'leaderboard'
  | 'layers'
  | 'today'
  | 'spa'
  | 'collections'
  | 'dashboard'
  | 'folder'
  | 'save'
  | 'download'
  | 'upload'
  | 'delete'
  | 'close'
  | 'title'
  | 'text_fields'
  | 'crop_portrait'
  | 'account_balance'
  | 'auto_stories'
  | 'anchor'
  | 'sailing'
  | 'cyclone'
  | 'shield'
  | 'water_drop'
  | 'coins'
  | 'nights_stay'
  | 'visibility'
  | 'calculate'
  | 'medical_services'
  | 'mosque'
  | 'speed'
  | 'history_edu'
  | 'stairs'
  | 'timeline'
  | 'schedule'
  | 'search'
  | 'settings'
  | 'refresh'
  | 'file_json'
  | 'chevron_left'
  | 'chevron_right'
  | 'move'
  | 'maximize'
  | 'fullscreen'
  | 'fullscreen_exit'
  | 'grid'
  | 'sliders'
  | 'info'
  | 'help'
  | 'menu'
  | 'verified_user'
  | 'verified'
  | 'flag'
  | 'skip_previous'
  | 'skip_next'
  | 'favorite'
  | 'handshake'
  | 'person_search'
  | 'volunteer_activism'
  | 'github'
  | 'linkedin'
  | 'phone';

interface IconProps {
  name: IconName | string;
  size?: number;
  className?: string;
  strokeWidth?: number;
  filled?: boolean;
  'aria-hidden'?: boolean;
}

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string; strokeWidth?: number; fill?: string; 'aria-hidden'?: boolean }>> = {
  auto_awesome: Sparkles,
  landscape: Mountain,
  wb_sunny: Sun,
  wb_incandescent: Sun,
  grid_view: LayoutGrid,
  palette: Palette,
  menu_book: BookOpen,
  draw: PenTool,
  explore: Compass,
  balance: Scale,
  stars: Sparkles,
  star: Star,
  star_outline: Star,
  arrow_back: ArrowLeft,
  arrow_forward: ArrowRight,
  arrow_upward: ArrowUp,
  arrow_downward: ArrowDown,
  play_arrow: Play,
  pause: Pause,
  pause_circle: CirclePause,
  restart_alt: RotateCcw,
  undo: Undo2,
  redo: Redo2,
  lightbulb: Lightbulb,
  tips_and_updates: Lightbulb,
  shuffle: Shuffle,
  check: Check,
  check_circle: CheckCircle2,
  radio_button_unchecked: Circle,
  error: AlertCircle,
  warning: AlertTriangle,
  add_circle: PlusCircle,
  add_circle_outline: PlusCircle,
  lock: Lock,
  unlock: Unlock,
  volume_up: Volume2,
  volume_off: VolumeX,
  bolt: Zap,
  flare: Sparkles,
  flame: Flame,
  emoji_events: Trophy,
  workspace_premium: Award,
  military_tech: Medal,
  leaderboard: BarChart3,
  layers: Layers,
  today: Calendar,
  spa: Leaf,
  collections: Images,
  dashboard: LayoutDashboard,
  folder: Folder,
  save: Save,
  download: Download,
  upload: Upload,
  delete: Trash2,
  close: X,
  title: Type,
  text_fields: Type,
  crop_portrait: Frame,
  account_balance: Landmark,
  auto_stories: BookMarked,
  anchor: Anchor,
  sailing: Ship,
  cyclone: Wind,
  shield: Shield,
  water_drop: Droplets,
  coins: Coins,
  nights_stay: Moon,
  visibility: Eye,
  calculate: Calculator,
  medical_services: Stethoscope,
  mosque: Building2,
  speed: Gauge,
  history_edu: History,
  stairs: ListOrdered,
  timeline: Clock,
  schedule: Clock,
  search: Search,
  settings: Settings,
  refresh: RefreshCw,
  file_json: FileJson,
  chevron_left: ChevronLeft,
  chevron_right: ChevronRight,
  move: Move,
  maximize: Maximize2,
  fullscreen: Maximize2,
  fullscreen_exit: Minimize2,
  grid: Grid,
  sliders: SlidersHorizontal,
  info: Info,
  help: HelpCircle,
  menu: Menu,
  verified_user: ShieldCheck,
  verified: BadgeCheck,
  flag: Flag,
  skip_previous: SkipBack,
  skip_next: SkipForward,
  favorite: Heart,
  handshake: Handshake,
  person_search: Users,
  volunteer_activism: HandHeart,
  github: Github,
  linkedin: Linkedin,
  phone: Phone,
};

export const Icon: React.FC<IconProps> = ({
  name,
  size = 18,
  className = '',
  strokeWidth = 2,
  filled,
  'aria-hidden': ariaHidden = true,
}) => {
  const Component = ICON_MAP[name] || Sparkles;
  const shouldFill = filled ?? (name === 'star' || name === 'play_arrow');
  return (
    <Component
      size={size}
      strokeWidth={strokeWidth}
      fill={shouldFill ? 'currentColor' : 'none'}
      className={`shrink-0 ${className}`}
      aria-hidden={ariaHidden}
    />
  );
};
