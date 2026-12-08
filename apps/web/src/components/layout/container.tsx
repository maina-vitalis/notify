import type * as React from "react";
import { cn } from "@/lib/utils";

/** Centres page content with the site's max width and side padding. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("mx-auto w-full max-w-6xl px-6", className)} {...props} />
  );
}
