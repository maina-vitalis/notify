import type { LucideIcon } from "lucide-react-native";
import { Bell, Bookmark, Building } from "@/components/icons";

export interface OnboardingSlide {
  key: string;
  icon: LucideIcon;
  title: string;
  body: string;
}

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    key: "institution",
    icon: Building,
    title: "Every memo, one place",
    body: "Everything your institution sends lands here, matched to your role and department.",
  },
  {
    key: "urgent",
    icon: Bell,
    title: "Never miss what's urgent",
    body: "Urgent memos arrive as push alerts. Prefer quiet? Switch to urgent-only in Settings.",
  },
  {
    key: "saved",
    icon: Bookmark,
    title: "Keep what matters",
    body: "Bookmark any memo and find it again in the Saved tab.",
  },
];
