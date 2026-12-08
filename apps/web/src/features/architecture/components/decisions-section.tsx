import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { decisions, featureTree } from "../lib/content";
import { CodeBlock } from "./code-block";

export function DecisionsSection() {
  return (
    <section className="py-24">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="Engineering decisions"
          title="Choices that shaped the codebase"
        />
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {decisions.map((d) => (
            <div key={d.title} className="flex flex-col gap-2 border-t border-border pt-5">
              <h3 className="font-semibold">{d.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{d.body}</p>
            </div>
          ))}
        </div>
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h3 className="text-xl font-semibold">One shape for every feature</h3>
            <p className="text-muted-foreground">
              The mobile app and both portals organise code the same way. Screens compose
              components, components call hooks, and hooks are the only place that talks to the
              API and owns the cache.
            </p>
          </div>
          <CodeBlock code={featureTree} />
        </div>
      </Container>
    </section>
  );
}
