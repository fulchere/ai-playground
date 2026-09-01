import type { SVGProps } from "react";

type ForgeMarkProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

/** Accent tick mark — no letter-in-square treatment. */
export function ForgeMark({ size = 20, className, ...props }: ForgeMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      role="img"
      aria-label="ForgeKit"
      className={className}
      {...props}
    >
      <rect x="0" y="6" width="4" height="20" rx="1" fill="currentColor" className="text-accent" />
      <rect x="8" y="6" width="24" height="4" rx="1" fill="currentColor" className="text-foreground/90" />
      <rect x="8" y="14" width="18" height="4" rx="1" fill="currentColor" className="text-foreground/70" />
      <rect x="8" y="22" width="12" height="4" rx="1" fill="currentColor" className="text-foreground/50" />
    </svg>
  );
}
