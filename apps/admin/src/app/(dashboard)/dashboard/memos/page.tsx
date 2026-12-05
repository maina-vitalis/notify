import type { Metadata } from "next";
import { MemosScreen } from "@/features/memos";

export const metadata: Metadata = {
  title: "Memos | TVET MEMO",
  description: "Oversee memos sent across your institution.",
};

export default function MemosPage() {
  return <MemosScreen />;
}
