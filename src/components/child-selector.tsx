import type { BookingChild } from "@/lib/booking-types";
import { StepHeading } from "./step-heading";

const avatarClasses: Record<BookingChild["color"], string> = {
  yellow: "bg-[#fff0ad] text-[#795b00]",
  coral: "bg-[#ffe0d9] text-[#9f3b25]",
};

type ChildSelectorProps = {
  options: BookingChild[];
  selectedId: string;
  onSelect: (id: string) => void;
};

export function ChildSelector({ options, selectedId, onSelect }: ChildSelectorProps) {
  return (
    <section className="min-w-0" aria-labelledby="child-heading">
      <StepHeading
        step={1}
        kicker="First, choose your explorer"
        title="Who is joining?"
        id="child-heading"
      />
      <div
        className="grid grid-cols-2 gap-3.5 max-[700px]:grid-cols-1"
        role="radiogroup"
        aria-label="Choose a child"
      >
        {options.map((child) => {
          const selected = selectedId === child.id;
          return (
            <button
              aria-checked={selected}
              className={`flex min-w-0 cursor-pointer items-center gap-[13px] rounded-[18px] border-[1.5px] bg-white px-3.5 py-[13px] text-left text-ink transition duration-150 hover:-translate-y-px hover:border-[#aab9d4] ${selected ? "border-blue shadow-[0_0_0_3px_rgb(49_105_232_/_10%)]" : "border-line"}`}
              key={child.id}
              onClick={() => onSelect(child.id)}
              role="radio"
              type="button"
            >
              <span
                className={`grid size-[47px] shrink-0 place-items-center rounded-[15px] font-utility text-xs font-black ${avatarClasses[child.color]}`}
              >
                {child.initials}
              </span>
              <span className="grid min-w-0 gap-0.5">
                <strong className="text-base">{child.name}</strong>
                <span className="text-[13px] text-muted">{child.age} years old</span>
              </span>
              <span
                aria-hidden="true"
                className={`ml-auto grid size-6 place-items-center rounded-full border-[1.5px] text-[13px] ${selected ? "border-blue bg-blue text-white" : "border-line text-transparent"}`}
              >
                ✓
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
