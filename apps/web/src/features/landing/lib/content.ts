import {
  BellRing,
  Bookmark,
  Building2,
  MailCheck,
  Moon,
  Target,
} from "lucide-react";
import type { Audience, Faq, Feature, Step } from "../types/landing.types";

export const heroHighlights = [
  "Targeted by role and department",
  "Instant push notifications",
] as const;

export const features: Feature[] = [
  {
    icon: Target,
    title: "Reach exactly the right people",
    body: "Send a memo to the whole institution, specific roles, specific departments, or only where they overlap.",
  },
  {
    icon: BellRing,
    title: "Push alerts that land instantly",
    body: "Every published memo arrives as a notification, so nothing important waits on a notice board.",
  },
  {
    icon: Building2,
    title: "Built around your departments",
    body: "Admins set up departments and roles once; every memo after that is routed automatically.",
  },
  {
    icon: MailCheck,
    title: "Verified members only",
    body: "Sign-up is verified by email code, and admins decide who joins the institution.",
  },
  {
    icon: Bookmark,
    title: "Save what matters",
    body: "Bookmark memos you need again: exam timetables, fee deadlines, meeting notices.",
  },
  {
    icon: Moon,
    title: "Light and dark, by design",
    body: "A calm, distraction-free reader that follows your phone's theme.",
  },
];

export const priorities = [
  { label: "Low", body: "General information, read when convenient." },
  { label: "Standard", body: "Day-to-day notices for the people they concern." },
  { label: "Urgent", body: "Time-critical alerts that should be seen right away." },
] as const;

export const steps: Step[] = [
  {
    title: "Your institution joins",
    body: "An admin sets up departments and invites staff from the Notify admin portal.",
    screenshot: "Admin portal: departments and members",
  },
  {
    title: "Members sign up on mobile",
    body: "Students and staff download the app, verify their email and join their institution.",
    screenshot: "Sign-up and email verification",
  },
  {
    title: "Memos reach the right phones",
    body: "Authorised staff write a memo, pick who it is for and a priority. Notify delivers it instantly.",
    screenshot: "Writing and targeting a memo",
  },
];

export const audiences: Audience[] = [
  {
    role: "Leadership",
    title: "Principals, deputies and deans",
    points: [
      "Address the whole institution in seconds",
      "Mark critical notices as urgent",
      "Know your message reached every phone",
    ],
  },
  {
    role: "Departments",
    title: "Heads of department and trainers",
    points: [
      "Message only your department",
      "Combine role and department targeting",
      "Stop relying on group chats",
    ],
  },
  {
    role: "Trainees",
    title: "Students",
    points: [
      "One inbox for every official memo",
      "Alerts for what concerns you only",
      "Save memos to find them later",
    ],
  },
];

export const faqs: Faq[] = [
  {
    question: "Who can send memos?",
    answer:
      "Institution leadership, heads of department and trainers, as configured by the institution's admin. Trainees receive memos.",
  },
  {
    question: "How does targeting work?",
    answer:
      "A memo can go to everyone, to chosen roles, to chosen departments, or to people who match both a role and a department.",
  },
  {
    question: "How does my institution get started?",
    answer:
      "Get in touch and we will set up your institution. Your admin then creates departments and invites members from the admin portal.",
  },
  {
    question: "Is my data private?",
    answer:
      "Each institution's memos and members are kept separate, and only verified members of an institution can read its memos.",
  },
];
