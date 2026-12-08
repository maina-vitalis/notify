import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/layout/container";

export function ArchitectureHero() {
  return (
    <section className="pt-16 pb-12 md:pt-24">
      <Container className="flex max-w-3xl flex-col items-start gap-6">
        <Badge variant="outline" className="h-7 rounded-full px-3 text-xs">
          Personal project · case study
        </Badge>
        <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance md:text-6xl">
          How Notify is built
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">
          Notify is a memo and notification platform for TVET institutions, built end to end
          as a personal project: a mobile app, a backend API, two web portals and this site,
          all in one TypeScript monorepo.
        </p>
      </Container>
    </section>
  );
}
