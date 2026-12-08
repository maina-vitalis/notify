import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { stack } from "../lib/content";

export function StackSection() {
  return (
    <section className="border-y border-border/60 bg-muted/40 py-24">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="Tech stack"
          title="What it runs on, and why"
        />
        <div className="grid gap-4 lg:grid-cols-3">
          {stack.map((group) => (
            <div key={group.area} className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-6">
              <p className="text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase">
                {group.area}
              </p>
              <dl className="flex flex-col gap-4">
                {group.items.map((item) => (
                  <div key={item.name} className="flex flex-col gap-1">
                    <dt className="text-sm font-semibold">{item.name}</dt>
                    <dd className="text-sm text-muted-foreground">{item.why}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
