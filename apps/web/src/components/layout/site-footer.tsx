import { navItems, siteConfig } from "@/config/site";
import { Separator } from "@/components/ui/separator";
import { Container } from "./container";
import { CurrentYear } from "./current-year";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 py-12">
      <Container className="flex flex-col gap-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div className="max-w-xs space-y-3">
            <p className="text-sm font-semibold tracking-[0.25em]">
              {siteConfig.name.toUpperCase()}
            </p>
            <p className="text-sm text-muted-foreground">{siteConfig.tagline}</p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm">
            <div className="space-y-3">
              <p className="font-medium">Product</p>
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="block text-muted-foreground hover:text-foreground"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="space-y-3">
              <p className="font-medium">Institutions</p>
              <a
                href={siteConfig.links.adminPortal}
                className="block text-muted-foreground hover:text-foreground"
              >
                Admin portal
              </a>
              <a
                href={siteConfig.links.contactEmail}
                className="block text-muted-foreground hover:text-foreground"
              >
                Contact us
              </a>
            </div>
          </div>
        </div>

        <Separator />

        <p className="text-xs text-muted-foreground">
          © <CurrentYear /> {siteConfig.name}. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
