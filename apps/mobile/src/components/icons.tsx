import { cssInterop } from "react-native-css-interop";
import type { LucideIcon } from "lucide-react-native";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RotateCw,
  Shield,
  ShieldCheck,
  User,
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

export {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RotateCw,
  Shield,
  ShieldCheck,
  User,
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
