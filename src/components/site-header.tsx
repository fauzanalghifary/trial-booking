"use client";

import Link from "next/link";
import { BrandMark } from "./brand-mark";

type SiteHeaderProps = {
  current: "booking" | "roster";
  onHomeClick?: () => void;
};

export function SiteHeader({ current, onHomeClick }: SiteHeaderProps) {
  const action =
    current === "booking"
      ? { href: "/roster", label: "Class roster" }
      : { href: "/", label: "Book a trial" };

  return (
    <header className="flex min-h-[82px] items-center justify-between gap-5 border-b border-ink/10 bg-white/90 px-[clamp(24px,5vw,76px)] backdrop-blur-[14px] max-[700px]:min-h-[70px] max-[700px]:px-5">
      <Link
        aria-label="Ottodot trial booking home"
        className="flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-[-1px] text-blue no-underline transition-opacity hover:opacity-75 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
        href="/"
        onClick={onHomeClick}
      >
        <BrandMark />
        <span>ottodot</span>
      </Link>
      <Link
        className="group flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-extrabold text-ink no-underline shadow-[0_3px_0_rgb(21_33_61_/_8%)] transition hover:-translate-y-px hover:border-blue hover:text-blue max-[430px]:size-10 max-[430px]:justify-center max-[430px]:px-0"
        href={action.href}
      >
        <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24">
          {current === "booking" ? (
            <>
              <path
                d="M8 7h11M8 12h11M8 17h7"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
              <circle cx="4" cy="7" r="1.25" fill="currentColor" />
              <circle cx="4" cy="12" r="1.25" fill="currentColor" />
              <circle cx="4" cy="17" r="1.25" fill="currentColor" />
            </>
          ) : (
            <>
              <path
                d="M5 19V8.5A3.5 3.5 0 0 1 8.5 5H19"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
              <path
                d="m15 2 4 3-4 3"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </>
          )}
        </svg>
        <span className="max-[430px]:sr-only">{action.label}</span>
      </Link>
    </header>
  );
}
