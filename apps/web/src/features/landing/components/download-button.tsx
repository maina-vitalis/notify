import { Download } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** The app download link; set the real URL in config/site.ts. */
export function DownloadButton({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <a
        href={siteConfig.links.download}
        className={cn(buttonVariants({ size: "lg" }), "h-14 gap-3 rounded-2xl px-6 text-base font-semibold")}
      >
        <Download className="size-5" />
        Download
      </a>
    </div>
  );
}
