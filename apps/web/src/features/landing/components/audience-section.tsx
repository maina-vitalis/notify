import { Check } from "lucide-react";
import { Container } from "@/components/layout/container";
import { audiences } from "../lib/content";
import { SectionHeading } from "@/components/shared/section-heading";

export function AudienceSection() {
  return (
    <section id="roles" className="scroll-mt-20 py-24">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow="Who it's for"
          title="One app for the whole institution"
          description="From the principal's office to the newest trainee, everyone sees what concerns them."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          {audiences.map((a) => (
            <div
              key={a.role}
              className="flex flex-col gap-6 rounded-3xl border border-border p-8"
            >
              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase">
                  {a.role}
                </p>
                <h3 className="text-xl font-semibold">{a.title}</h3>
              </div>
              <ul className="flex flex-col gap-3">
                {a.points.map((point) => (
                  <li key={point} className="flex gap-3 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0" />
                    <span className="text-muted-foreground">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
