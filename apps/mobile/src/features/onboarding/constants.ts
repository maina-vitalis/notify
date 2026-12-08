export interface OnboardingSlide {
  key: string;
  /** A require()'d image asset. */
  image: number;
  title: string;
  body: string;
}

// placeholder art until the final illustrations land
const PLACEHOLDER_ART = require("@/assets/welcome/image1.png");

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    key: "institution",
    image: PLACEHOLDER_ART,
    title: "Every Memo,\nOne Place",
    body: "Everything your institution sends lands here, matched to your role and department.",
  },
  {
    key: "urgent",
    image: PLACEHOLDER_ART,
    title: "Never Miss\nWhat's Urgent",
    body: "Urgent memos arrive as push alerts. Prefer quiet? Switch to urgent-only in Settings.",
  },
  {
    key: "saved",
    image: PLACEHOLDER_ART,
    title: "Keep What\nMatters",
    body: "Bookmark any memo and find it again in the Saved tab, in seconds.",
  },
];
