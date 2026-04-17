import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

const buttonClasses = {
  primary:
    "bg-primary text-white shadow-glow hover:translate-y-[-1px] hover:opacity-95",
  secondary:
    "bg-card text-foreground ring-1 ring-border hover:bg-muted/70",
  ghost:
    "bg-transparent text-foreground hover:bg-muted/60"
};

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-2xl px-4 py-2.5 text-sm font-semibold transition duration-200",
        buttonClasses[variant],
        className
      )}
      {...props}
    />
  );
}

type ButtonLinkProps = {
  href: string;
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
  children: React.ReactNode;
};

export function ButtonLink({
  href,
  className,
  variant = "primary",
  children
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center rounded-2xl px-4 py-2.5 text-sm font-semibold transition duration-200",
        buttonClasses[variant],
        className
      )}
    >
      {children}
    </Link>
  );
}
