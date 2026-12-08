import type { LucideIcon } from "lucide-react";

export type Feature = {
  icon: LucideIcon;
  title: string;
  body: string;
};

export type Step = {
  title: string;
  body: string;
  screenshot: string;
};

export type Audience = {
  role: string;
  title: string;
  points: string[];
};

export type Faq = {
  question: string;
  answer: string;
};
