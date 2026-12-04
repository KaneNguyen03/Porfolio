import * as React from "react";

import { cn } from "../../lib/utils";

const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  // biome-ignore lint/a11y/noLabelWithoutControl: This is a reusable UI component that can be used with or without controls
  <label
    ref={ref}
    className={cn(
      "font-mono text-[11px] uppercase leading-none tracking-[0.14em] text-muted",
      className,
    )}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };
