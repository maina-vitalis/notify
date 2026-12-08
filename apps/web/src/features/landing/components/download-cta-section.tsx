import { Container } from "@/components/layout/container";
import { DownloadButton } from "./download-button";

export function DownloadCtaSection() {
  return (
    <section id="download" className="scroll-mt-20 pb-24">
      <Container>
        <div className="flex flex-col items-center gap-8 rounded-[2.5rem] bg-primary px-6 py-20 text-center text-primary-foreground">
          <p className="text-xs font-semibold tracking-[0.3em] uppercase opacity-60">
            Get Notify
          </p>
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            Never miss another memo.
          </h2>
          <p className="max-w-lg opacity-70">
            Download the app, verify your email and join your institution in under a minute.
          </p>
          {/* inverted buttons so they stand out on the primary panel */}
          <DownloadButton className="justify-center [&_a]:bg-primary-foreground [&_a]:text-primary [&_a:hover]:bg-primary-foreground/90" />
        </div>
      </Container>
    </section>
  );
}
