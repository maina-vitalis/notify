import { ArrowDown } from "lucide-react";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { cn } from "@/lib/utils";

function Node({ title, note, strong }: { title: string; note: string; strong?: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-2xl border px-4 py-3 text-center",
        strong ? "border-foreground bg-foreground text-background" : "border-border bg-card",
      )}
    >
      <span className="text-sm font-semibold">{title}</span>
      <span className={cn("text-xs", strong ? "opacity-70" : "text-muted-foreground")}>{note}</span>
    </div>
  );
}

function Down() {
  return <ArrowDown className="mx-auto size-4 text-muted-foreground" />;
}

/** Clients on top, the API in the middle, infrastructure underneath. */
export function SystemDiagram() {
  return (
    <section className="py-16">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="Architecture"
          title="Every client talks to one API"
          description="The API owns the data and the rules; the clients only display it. Slow work leaves the request and runs on a queue."
        />
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
          <p className="text-center text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase">
            Clients
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Node title="Mobile app" note="Expo · staff and trainees" />
            <Node title="Admin portal" note="Next.js · institution admins" />
            <Node title="Super-admin portal" note="Next.js · platform owner" />
          </div>
          <Down />
          <Node strong title="Notify API" note="NestJS · REST under /api/v1 · auth, memos, members" />
          <Down />
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            <Node title="PostgreSQL" note="data, via Drizzle" />
            <Node title="Redis + BullMQ" note="push job queue" />
            <Node title="Expo Push" note="iOS and Android alerts" />
            <Node title="Resend" note="email codes" />
          </div>
        </div>
      </Container>
    </section>
  );
}
