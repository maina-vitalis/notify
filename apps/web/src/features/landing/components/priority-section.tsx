import { Container } from "@/components/layout/container";
import { ScreenshotPlaceholder } from "@/components/shared/screenshot-placeholder";
import { cn } from "@/lib/utils";
import { priorities } from "../lib/content";
import { SectionHeading } from "@/components/shared/section-heading";

export function PrioritySection() {
  return (
    <section className="border-y border-border/60 bg-muted/40 py-24">
      <Container className="grid items-center gap-16 lg:grid-cols-2">
        <div className="flex flex-col gap-10">
          <SectionHeading
            align="left"
            eyebrow="Priority"
            title="Urgent looks urgent"
            description="Every memo carries a priority, so readers can tell at a glance what needs their attention now."
          />
          <ol className="flex flex-col">
            {priorities.map((p, i) => (
              <li key={p.label} className="flex gap-6 border-t border-border py-5">
                <span className="w-6 text-sm font-semibold text-muted-foreground tabular-nums">
                  0{i + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <span
                    className={cn(
                      "font-semibold",
                      p.label === "Urgent" && "text-destructive",
                    )}
                  >
                    {p.label}
                  </span>
                  <span className="text-sm text-muted-foreground">{p.body}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex justify-center">
          <ScreenshotPlaceholder label="Inbox with low, standard and urgent memos" />
        </div>
      </Container>
    </section>
  );
}
