import { ComponentType } from "react";
import { SvgProps } from "react-native-svg";
import slide1 from "../../../assets/welcome/screen1.svg";
import slide2 from "../../../assets/welcome/screen2.svg";
import slide3 from "../../../assets/welcome/screen3.svg";

export interface OnboardingSlide {
  key: string;
  Illustration: ComponentType<SvgProps>;
  title: string;
  body: string;
}

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    key: "institution",
    Illustration: slide1,
    title: "Every Memo,\nOne Place",
    body: "Everything your institution sends lands here, matched to your role and department.",
  },
  {
    key: "urgent",
    Illustration: slide3,
    title: "Never Miss\nWhat's Urgent",
    body: "Urgent memos arrive as push alerts. Prefer quiet? Switch to urgent-only in Settings.",
  },
  {
    key: "saved",
    Illustration: slide2,
    title: "Keep What\nMatters",
    body: "Bookmark any memo and find it again in the Saved tab, in seconds.",
  },
];
