import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/layout/container";
import { features } from "../lib/content";
import { SectionHeading } from "@/components/shared/section-heading";

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 py-24">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow="Features"
          title="Everything an institution needs to be heard"
          description="Simple for the people sending memos, effortless for the people reading them."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="rounded-3xl">
              <CardContent className="flex flex-col gap-4 p-6">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-secondary">
                  <Icon className="size-5" />
                </div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
