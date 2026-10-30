import { cssInterop } from "react-native-css-interop";
import type { LucideIcon } from "lucide-react-native";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  CloudOff,
  CreditCard,
  Eye,
  EyeOff,
  Folder,
  KeyRound,
  Layers,
  ListFilter,
  Lock,
  Mail,
  Paperclip,
  PenLine,
  RotateCw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Signature,
  SlidersHorizontal,
  User,
  WifiOff,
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

export {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  CloudOff,
  CreditCard,
  Eye,
  EyeOff,
  Folder,
  KeyRound,
  Layers,
  ListFilter,
  Lock,
  Mail,
  Paperclip,
  PenLine,
  RotateCw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Signature,
  SlidersHorizontal,
  User,
  WifiOff,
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
