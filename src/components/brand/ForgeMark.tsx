import type { SVGProps } from "react";

type ForgeMarkProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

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
      <rect width="32" height="32" rx="7" fill="#1a0800" />
      <rect x="0" y="8" width="2.5" height="16" fill="#ff4801" />
      <path
        fill="#fffbf5"
        d="M9.5 8.5h13v3H13v2.75h8v3H13V23.5H9.5V8.5z"
      />
    </svg>
  );
}
