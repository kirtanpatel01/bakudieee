import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

export type DisplayVariant =
  | "xl"
  | "lg"
  | "md"
  | "body"
  | "annotation"
  | "label"
  | "hero"
  | "lead"
  | "aside"
  | "micro";

export interface DisplayTextProps {
  variant?: DisplayVariant;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  children: ReactNode;
}

const variantClasses: Record<DisplayVariant, string> = {
  xl: "type-display-xl",
  lg: "type-display-lg",
  md: "type-display-md",
  body: "role-body",
  annotation: "type-annotation",
  label: "type-label",
  hero: "role-hero",
  lead: "role-lead",
  aside: "role-aside",
  micro: "role-micro",
};

const defaultElement: Record<DisplayVariant, NonNullable<DisplayTextProps["as"]>> = {
  xl: "h1",
  lg: "h2",
  md: "h3",
  body: "p",
  annotation: "span",
  label: "p",
  hero: "h1",
  lead: "p",
  aside: "p",
  micro: "p",
};

export function DisplayText({
  variant = "md",
  as,
  className,
  children,
}: DisplayTextProps) {
  const Component = as ?? defaultElement[variant];

  return (
    <Component className={cn(variantClasses[variant], className)}>
      {children}
    </Component>
  );
}
