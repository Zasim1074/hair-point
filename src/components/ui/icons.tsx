import type { SVGProps } from "react";

/* Lucide and Simple Icons drawings. Licences are in public/icons/NOTICE.txt. */

const line = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;
type Props = SVGProps<SVGSVGElement>;

export const ChevronDownIcon = (props: Props) => (
  <svg {...line} {...props}>
    <path d="m6 9 6 6 6-6"/>
  </svg>
);

export const ChevronLeftIcon = (props: Props) => (
  <svg {...line} {...props}>
    <path d="m15 18-6-6 6-6"/>
  </svg>
);

export const ChevronRightIcon = (props: Props) => (
  <svg {...line} {...props}>
    <path d="m9 18 6-6-6-6"/>
  </svg>
);

export const CloseIcon = (props: Props) => (
  <svg {...line} {...props}>
    <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
  </svg>
);

export const CopyIcon = (props: Props) => (
  <svg {...line} {...props}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
  </svg>
);
