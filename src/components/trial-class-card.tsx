import type { TrialClass } from "@/lib/booking-types";
import { ClassIcon } from "./class-icon";
import { SeatIndicator } from "./seat-indicator";

const iconClasses: Record<TrialClass["color"], string> = {
  coral: "bg-[#ffe2dc] text-[#cf5b42]",
  blue: "bg-[#dfeaff] text-blue",
  mint: "bg-[#dff6ed] text-[#26866a]",
};

type TrialClassCardProps = { trialClass: TrialClass; selected: boolean; onSelect: () => void };

export function TrialClassCard({ trialClass, selected, onSelect }: TrialClassCardProps) {
  const full = trialClass.isFull;
  const selectedClasses = selected
    ? "border-blue shadow-[5px_5px_0_rgb(49_105_232_/_15%)]"
    : "border-line";
  const availabilityClasses = full
    ? "bg-[#f8f9fc]"
    : "bg-white hover:-translate-y-0.5 hover:border-[#aab9d4]";

  return (
    <article
      className={`relative grid grid-cols-[66px_minmax(0,1fr)_auto] items-center gap-[18px] overflow-hidden rounded-[22px] border-[1.5px] p-5 transition duration-150 max-[700px]:grid-cols-[54px_minmax(0,1fr)] max-[700px]:gap-3.5 max-[700px]:p-4 ${selectedClasses} ${availabilityClasses}`}
    >
      <div
        className={`grid size-[66px] place-items-center rounded-[19px] max-[700px]:size-[54px] max-[700px]:rounded-[15px] ${iconClasses[trialClass.color]} ${full ? "opacity-55" : ""}`}
      >
        <ClassIcon icon={trialClass.icon} className="size-11 max-[700px]:size-[37px]" />
      </div>
      <div className={`min-w-0 ${full ? "opacity-55" : ""}`}>
        <div className="flex items-start justify-between gap-5 max-[700px]:gap-2">
          <div>
            <p className="font-utility text-[9px] font-extrabold tracking-[.11em] text-muted uppercase">
              {trialClass.topic}
            </p>
            <h3 className="mt-[3px] font-display text-xl font-bold tracking-[-.025em] max-[700px]:text-[17px]">
              {trialClass.title}
            </h3>
          </div>
          <SeatIndicator
            capacity={trialClass.capacity}
            confirmedSeats={trialClass.confirmedSeats}
          />
        </div>
        <dl className="mt-[15px] flex gap-6 max-[700px]:grid max-[700px]:grid-cols-2 max-[700px]:gap-x-4 max-[700px]:gap-y-2.5">
          <div className="min-w-0 max-[700px]:col-span-2">
            <dt className="font-utility text-[8px] font-extrabold tracking-[.11em] text-[#8994a9] uppercase">
              Date
            </dt>
            <dd className="mt-[3px] text-xs font-semibold whitespace-nowrap text-[#43506a] max-[700px]:whitespace-normal">
              {trialClass.day}, {trialClass.date}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-utility text-[8px] font-extrabold tracking-[.11em] text-[#8994a9] uppercase">
              Time
            </dt>
            <dd className="mt-[3px] text-xs font-semibold whitespace-nowrap text-[#43506a] max-[700px]:whitespace-normal">
              {trialClass.time}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-utility text-[8px] font-extrabold tracking-[.11em] text-[#8994a9] uppercase">
              Teacher
            </dt>
            <dd className="mt-[3px] text-xs font-semibold whitespace-nowrap text-[#43506a] max-[700px]:whitespace-normal">
              {trialClass.teacher}
            </dd>
          </div>
        </dl>
      </div>
      <button
        aria-pressed={selected}
        className={`min-w-[104px] cursor-pointer rounded-full border-[1.5px] px-3.5 py-2.5 text-xs font-extrabold max-[700px]:col-span-2 max-[700px]:w-full ${full ? "cursor-not-allowed border-[#cbd3e0] bg-[#e9edf3] text-[#8b95a7]" : selected ? "border-blue bg-blue text-white" : "border-ink bg-white text-ink hover:border-blue hover:bg-blue hover:text-white"}`}
        disabled={full}
        onClick={onSelect}
        type="button"
      >
        {full ? "Full" : selected ? "Selected" : "Choose class"}
      </button>
    </article>
  );
}
