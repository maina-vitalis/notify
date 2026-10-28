import { cssInterop } from "react-native-css-interop";
import type { LucideIcon } from "lucide-react-native";
import {
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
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

export {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  Shield,
  User,
  // Convenience aliases matching previous naming
  Mail as MailIcon,
  Lock as LockIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  Check as CheckmarkIcon,
  Shield as ShieldIcon,
  User as UserIcon,
};
