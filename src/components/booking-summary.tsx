import type { BookingChild, TrialClass } from "@/lib/booking-types";
import { ClassIcon } from "./class-icon";

const iconClasses: Record<TrialClass["color"], string> = {
  coral: "bg-[#ffe2dc] text-[#cf5b42]",
  blue: "bg-[#dfeaff] text-blue",
  mint: "bg-[#dff6ed] text-[#26866a]",
};

type BookingSummaryProps = {
  child: BookingChild;
  trialClass?: TrialClass;
  submitting: boolean;
  error: string | null;
  onSubmit: () => void;
};

export function BookingSummary({
  child,
  trialClass,
  submitting,
  error,
  onSubmit,
}: BookingSummaryProps) {
  const hasClass = Boolean(trialClass);
  const canContinue = hasClass && !submitting;

  return (
    <aside
      className="sticky top-7 rounded-[26px] border-[1.5px] border-ink bg-white p-6 shadow-[7px_7px_0_var(--color-yellow)] max-[980px]:static max-[980px]:w-full max-[980px]:max-w-[540px]"
      aria-labelledby="summary-heading"
    >
      <div className="flex justify-between font-utility text-[9px] font-extrabold tracking-[.11em] text-muted uppercase">
        <p>Booking summary</p>
        <span className="rounded-md bg-[#edf2fb] px-[7px] py-1 text-blue">Trial class</span>
      </div>
      <h2
        className="mt-[13px] mb-[22px] font-display text-[27px] leading-[1.15] font-bold tracking-[-.035em]"
        id="summary-heading"
      >
        {trialClass ? `${child.name}’s adventure` : "Your adventure awaits"}
      </h2>
      {trialClass ? (
        <div className="flex min-h-[116px] items-center gap-3.5 rounded-[18px] bg-[#f7f9fe] p-4">
          <div
            className={`grid size-[58px] shrink-0 place-items-center rounded-[19px] ${iconClasses[trialClass.color]}`}
          >
            <ClassIcon icon={trialClass.icon} />
          </div>
          <div className="grid gap-[3px]">
            <strong className="mb-[3px] text-[15px]">{trialClass.title}</strong>
            <span className="text-xs text-muted">
              {trialClass.day}, {trialClass.date}
            </span>
            <span className="text-xs text-muted">{trialClass.time}</span>
          </div>
        </div>
      ) : (
        <div
          className="grid min-h-[175px] place-items-center content-center gap-4 rounded-[18px] border border-dashed border-[#bfcbe0] bg-[#f8faff] text-center text-muted"
          aria-hidden="true"
        >
          <span className="empty-orbit" />
          <p className="m-0 max-w-[190px] text-[13px] leading-6">
            Choose a class to see the details here.
          </p>
        </div>
      )}
      <div className="mt-[21px] mb-[17px] flex items-end justify-between border-t border-line pt-[18px] text-[13px] text-muted">
        <span>Trial class</span>
        <strong className="font-display text-[26px] text-ink">{trialClass ? "$20" : "—"}</strong>
      </div>
      <button
        aria-disabled={!canContinue}
        aria-busy={submitting}
        className={`flex w-full items-center justify-between rounded-[14px] px-[17px] py-[15px] text-[13px] font-extrabold text-white transition duration-150 ${hasClass ? (submitting ? "cursor-wait bg-blue/80" : "cursor-pointer bg-blue hover:bg-[#2459cf]") : "cursor-not-allowed bg-[#c7d0df]"}`}
        onClick={() => {
          if (canContinue) onSubmit();
        }}
        type="button"
      >
        {submitting ? "Starting booking…" : "Continue to payment"}
        <span aria-hidden="true">{submitting ? "•••" : "→"}</span>
      </button>
      {error ? (
        <p
          className="mt-3 rounded-xl bg-[#fff1ee] px-3 py-2.5 text-center text-[11px] font-semibold leading-4 text-[#9f3b25]"
          role="alert"
        >
          {error}
        </p>
      ) : (
        <p className="mx-1.5 mt-3 text-center text-[11px] leading-4 text-muted">
          Payment comes next. No charge is made on this screen.
        </p>
      )}
    </aside>
  );
}
