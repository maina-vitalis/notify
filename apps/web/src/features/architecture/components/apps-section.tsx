import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { apps, repoTree } from "../lib/content";
import { CodeBlock } from "./code-block";

export function AppsSection() {
  return (
    <section className="border-y border-border/60 bg-muted/40 py-24">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="The monorepo"
          title="Five apps, one repository"
          description="Turborepo runs builds, lint and type checks across every app; pnpm workspaces share one install."
        />
        <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr]">
          <CodeBlock code={repoTree} className="self-start" />
          <div className="grid gap-3 sm:grid-cols-2">
            {apps.map((app) => (
              <div key={app.path} className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6">
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold">{app.name}</h3>
                  <code className="text-xs text-muted-foreground">{app.path}</code>
                </div>
                <p className="text-sm text-muted-foreground">{app.role}</p>
                <div className="mt-auto flex flex-wrap gap-1.5">
                  {app.stack.map((tech) => (
                    <Badge key={tech} variant="secondary">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
