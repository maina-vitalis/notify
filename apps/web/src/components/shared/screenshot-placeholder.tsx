import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  /** What the real screenshot should show, so it is easy to swap later. */
  label: string;
  variant?: "phone" | "wide";
  className?: string;
};

/** Stand-in for an app screenshot; replace with next/image once real captures exist. */
export function ScreenshotPlaceholder({ label, variant = "phone", className }: Props) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-border bg-card shadow-sm",
        variant === "phone"
          ? "aspect-[9/19] w-full max-w-[280px] rounded-[2.5rem] p-2.5"
          : "aspect-video w-full rounded-3xl p-2.5",
        className,
      )}
    >
      {variant === "phone" ? (
        <div className="absolute top-4 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-foreground/90" />
      ) : null}
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-3 bg-muted bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [background-size:16px_16px] p-6 text-center",
          variant === "phone" ? "rounded-[2rem]" : "rounded-2xl",
        )}
      >
        <ImageIcon className="size-6 text-muted-foreground" />
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          Screenshot placeholder
        </p>
        <p className="max-w-[18ch] text-sm text-foreground/80">{label}</p>
      </div>
    </div>
  );
}
