import { cn } from "@/lib/utils";

/** A plain monospace block for folder trees and short snippets. */
export function CodeBlock({ code, className }: { code: string; className?: string }) {
  return (
    <pre
      className={cn(
        "overflow-x-auto rounded-3xl border border-border bg-card p-6 font-mono text-xs leading-relaxed sm:text-sm",
        className,
      )}
    >
      <code>{code}</code>
    </pre>
  );
}
