import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { ScreenshotPlaceholder } from "@/components/shared/screenshot-placeholder";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/shared/section-heading";

export function AdminPortalSection() {
  return (
    <section className="py-24">
      <Container className="flex flex-col items-center gap-12">
        <SectionHeading
          eyebrow="For administrators"
          title="A web portal to run it all"
          description="Manage departments, members and roles, and review every memo your institution sends, from any browser."
        />
        <a
          href={siteConfig.links.adminPortal}
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-full px-5")}
        >
          Open the admin portal
          <ArrowRight className="size-4" />
        </a>
        <ScreenshotPlaceholder
          variant="wide"
          label="Admin portal dashboard"
          className="max-w-5xl"
        />
      </Container>
    </section>
  );
}
