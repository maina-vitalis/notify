import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { memoFlow } from "../lib/content";

export function MemoFlowSection() {
  return (
    <section className="py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <SectionHeading
          align="left"
          eyebrow="How it works"
          title="The life of a memo"
          description="From the author's phone to every recipient's lock screen, in six steps."
          className="lg:sticky lg:top-28 lg:self-start"
        />
        <ol className="flex flex-col">
          {memoFlow.map((step, i) => (
            <li key={step.title} className="flex gap-6 border-t border-border py-6 last:border-b">
              <span className="w-6 pt-0.5 text-sm font-semibold text-muted-foreground tabular-nums">
                0{i + 1}
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
