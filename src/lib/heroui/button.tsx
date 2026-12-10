"use client";

import { Button as HButton, type ButtonRootProps } from "@heroui/react";
import type { ElementType, ReactNode } from "react";

const variantMap: Record<string, ButtonRootProps["variant"]> = {
  light: "ghost",
  bordered: "outline",
  flat: "tertiary",
  faded: "tertiary",
  shadow: "primary",
};

const colorToVariant: Record<string, ButtonRootProps["variant"]> = {
  danger: "danger",
  primary: "primary",
  secondary: "secondary",
};

/** HeroUI v2 prop compatibility on v3 Button. */
export function Button({
  color,
  variant,
  isLoading,
  startContent,
  endContent,
  children,
  as,
  href,
  title,
  ...props
}: Omit<ButtonRootProps, "variant" | "children"> & {
  color?: string;
  variant?: string;
  isLoading?: boolean;
  startContent?: ReactNode;
  endContent?: ReactNode;
  children?: ReactNode;
  as?: ElementType;
  href?: string;
  title?: string;
}) {
  const mapped =
    (variant && variantMap[variant]) ??
    (color ? colorToVariant[color] : undefined) ??
    (variant as ButtonRootProps["variant"]);
  const resolved = mapped || undefined;
  if (as && href) {
    const Comp = as;
    return (
      <Comp href={href} title={title} className={props.className}>
        {startContent}
        {children}
        {endContent}
      </Comp>
    );
  }
  return (
    <HButton variant={resolved} isPending={isLoading} aria-label={title} {...props}>
      {startContent}
      {children}
      {endContent}
    </HButton>
  );
}