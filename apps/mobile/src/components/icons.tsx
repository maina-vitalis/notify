import { cssInterop } from "react-native-css-interop";
import type { LucideIcon } from "lucide-react-native";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Bell,
  Building,
  Check,
  ChevronRight,
  Clock,
  CloudOff,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck,
  Folder,
  HardDrive,
  Info,
  KeyRound,
  Layers,
  ListFilter,
  Lock,
  LogOut,
  Mail,
  Moon,
  Paperclip,
  PenLine,
  Radio,
  RotateCw,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Signature,
  SlidersHorizontal,
  Smartphone,
  Sun,
  User,
  WifiOff,
  Bookmark,
  BookmarkCheck,
} from "lucide-react-native";

export function iconWithClassName(icon: LucideIcon) {
  cssInterop(icon, {
    className: {
      target: "style",
      nativeStyleToProp: {
        color: true,
        opacity: true,
      },
    },
  });
}

iconWithClassName(Mail);
iconWithClassName(Lock);
iconWithClassName(Eye);
iconWithClassName(EyeOff);
iconWithClassName(Check);
iconWithClassName(Shield);
iconWithClassName(User);
iconWithClassName(ArrowLeft);
iconWithClassName(RotateCw);
iconWithClassName(KeyRound);
iconWithClassName(ShieldCheck);
iconWithClassName(Search);
iconWithClassName(SlidersHorizontal);
iconWithClassName(ListFilter);
iconWithClassName(WifiOff);
iconWithClassName(CloudOff);
iconWithClassName(Folder);
iconWithClassName(PenLine);
iconWithClassName(Signature);
iconWithClassName(Paperclip);
iconWithClassName(ChevronRight);
iconWithClassName(CreditCard);
iconWithClassName(Clock);
iconWithClassName(Layers);
iconWithClassName(Settings);
iconWithClassName(Bell);
iconWithClassName(LogOut);
iconWithClassName(HardDrive);
iconWithClassName(Smartphone);
iconWithClassName(FileCheck);
iconWithClassName(Info);
iconWithClassName(ExternalLink);
iconWithClassName(Radio);
iconWithClassName(ShieldAlert);
iconWithClassName(Moon);
iconWithClassName(Sun);
iconWithClassName(Building);
iconWithClassName(Bookmark);
iconWithClassName(BookmarkCheck);
iconWithClassName(ArrowRight);
iconWithClassName(ChevronLeft);

export {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Bell,
  Building,
  Check,
  ChevronRight,
  Clock,
  CloudOff,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck,
  Folder,
  HardDrive,
  Info,
  KeyRound,
  Layers,
  ListFilter,
  Lock,
  LogOut,
  Mail,
  Moon,
  Paperclip,
  PenLine,
  Radio,
  RotateCw,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Signature,
  SlidersHorizontal,
  Smartphone,
  Sun,
  User,
  WifiOff,
  Bookmark,
  BookmarkCheck,
  // Convenience aliases matching previous naming
  ArrowLeft as ArrowLeftIcon,
  Mail as MailIcon,
  Lock as LockIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  Check as CheckmarkIcon,
  Shield as ShieldIcon,
  User as UserIcon,
  RotateCw as RotateCwIcon,
  KeyRound as KeyRoundIcon,
  ShieldCheck as ShieldCheckIcon,
};
