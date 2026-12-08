import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/layout/container";
import { ScreenshotPlaceholder } from "@/components/shared/screenshot-placeholder";
import { heroHighlights } from "../lib/content";
import { DownloadButton } from "./download-button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-16 pb-24 md:pt-24">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)] [background-size:24px_24px]" />

      <Container className="grid items-center gap-16 lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col items-start gap-8">
          <Badge variant="outline" className="h-7 rounded-full px-3 text-xs">
            Now available for TVET institutions
          </Badge>

          <h1 className="text-5xl leading-[1.05] font-semibold tracking-tight text-balance md:text-6xl lg:text-7xl">
            Every memo.
            <br />
            <span className="text-muted-foreground">Right on time.</span>
          </h1>

          <p className="max-w-xl text-lg text-pretty text-muted-foreground">
            Notify replaces notice boards and scattered group chats with one app that
            puts official memos on the right phones, the moment they are published.
          </p>

          <DownloadButton />

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {heroHighlights.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-4 text-foreground" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex justify-center">
          <ScreenshotPlaceholder
            label="Memo inbox"
            className="absolute top-12 -left-2 hidden w-56 -rotate-6 opacity-70 sm:block lg:left-0"
          />
          <ScreenshotPlaceholder label="Memo detail with urgent priority" className="relative z-10" />
        </div>
      </Container>
    </section>
  );
}
