import type { TrialClass } from "@/lib/booking-types";

type ClassIconProps = Pick<TrialClass, "icon"> & { className?: string };

export function ClassIcon({ icon, className = "h-11 w-11" }: ClassIconProps) {
  if (icon === "volcano") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 48 48">
        <path d="M6 40h36L29 20H19L6 40Z" fill="currentColor" opacity=".22" />
        <path
          d="m10 40 11-18h6l11 18M20 22l4 6 4-6"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <path
          d="M19 15c0-2 2-3 3-4-1-3 1-6 4-6 3 0 5 3 4 6 2 1 3 3 2 5"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </svg>
    );
  }
  if (icon === "orbit") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="7" fill="currentColor" />
        <ellipse
          cx="24"
          cy="24"
          fill="none"
          rx="19"
          ry="9"
          stroke="currentColor"
          strokeWidth="2.5"
          transform="rotate(-25 24 24)"
        />
        <circle cx="40" cy="16" r="3" fill="currentColor" />
        <path
          d="M12 7 9 14l7-2"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 48 48">
      <path d="M39 8C20 9 10 18 11 33c8 6 23 1 28-25Z" fill="currentColor" opacity=".2" />
      <path
        d="M8 41c6-10 13-17 27-27M17 30c1-6 0-8-2-11M24 23c5 0 8 1 11 3"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}
