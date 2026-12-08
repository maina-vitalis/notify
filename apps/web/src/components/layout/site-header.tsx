"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { navItems, siteConfig } from "@/config/site";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { Container } from "./container";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" className="text-sm font-semibold tracking-[0.25em]">
          {siteConfig.name.toUpperCase()}
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href={siteConfig.links.download}
            className={cn(
              buttonVariants({ size: "lg" }),
              "hidden rounded-full px-4 sm:inline-flex",
            )}
          >
            Get the app
          </a>

          <Sheet>
            <SheetTrigger
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "md:hidden")}
              aria-label="Open menu"
            >
              <Menu className="size-4" />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle className="tracking-[0.25em]">
                  {siteConfig.name.toUpperCase()}
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {navItems.map((item) => (
                  <SheetClose
                    key={item.href}
                    render={<a href={item.href} />}
                    className="rounded-lg px-3 py-3 text-base hover:bg-muted"
                  >
                    {item.label}
                  </SheetClose>
                ))}
                <SheetClose
                  render={<a href={siteConfig.links.download} />}
                  className={cn(buttonVariants({ size: "lg" }), "mt-4 h-11 rounded-full")}
                >
                  Get the app
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}
