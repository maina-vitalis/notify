import type { Metadata } from "next";
import { ArchitectureScreen } from "@/features/architecture";

export const metadata: Metadata = {
  title: "How it's built",
  description: "Architecture, tech stack and engineering decisions behind Notify.",
};

export default function HowItsBuiltPage() {
  return <ArchitectureScreen />;
}
