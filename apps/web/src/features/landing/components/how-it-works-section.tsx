import { Container } from "@/components/layout/container";
import { ScreenshotPlaceholder } from "@/components/shared/screenshot-placeholder";
import { steps } from "../lib/content";
import { SectionHeading } from "@/components/shared/section-heading";

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-24">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow="How it works"
          title="Up and running in three steps"
        />
        <div className="grid gap-12 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <div key={step.title} className="flex flex-col items-center gap-6 text-center">
              <ScreenshotPlaceholder label={step.screenshot} className="max-w-[240px]" />
              <div className="flex flex-col items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-full border border-border text-xs font-semibold">
                  {i + 1}
                </span>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="max-w-xs text-sm text-muted-foreground">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
