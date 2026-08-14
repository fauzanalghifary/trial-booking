import type { PendingBooking } from "@/lib/booking-types";
import { ClassIcon } from "./class-icon";

const iconClasses: Record<PendingBooking["trialClass"]["color"], string> = {
  coral: "bg-[#ffe2dc] text-[#cf5b42]",
  blue: "bg-[#dfeaff] text-blue",
  mint: "bg-[#dff6ed] text-[#26866a]",
};

type BookingSubmittedProps = {
  booking: PendingBooking;
  onChangeBooking: () => void;
};

export function BookingSubmitted({ booking, onChangeBooking }: BookingSubmittedProps) {
  return (
    <section className="mx-auto w-[calc(100%_-_48px)] max-w-[780px] py-[72px] max-[700px]:w-[calc(100%_-_32px)] max-[700px]:py-12" aria-labelledby="submitted-heading" aria-live="polite">
      <div className="rounded-[28px] border-[1.5px] border-ink bg-white p-10 shadow-[8px_8px_0_var(--color-yellow)] max-[700px]:p-6">
        <div className="mb-7 flex items-center justify-between gap-4">
          <span className="rounded-full bg-[#e8f8f1] px-3 py-1.5 font-utility text-[10px] font-extrabold tracking-[.1em] text-[#24775d] uppercase">Booking started</span>
          <span className="font-utility text-[10px] font-bold text-muted">{booking.id}</span>
        </div>

        <p className="font-utility text-[11px] font-extrabold tracking-[.11em] text-blue uppercase">Waiting for payment</p>
        <h1 className="mt-3 font-display text-[clamp(38px,6vw,58px)] leading-[1.02] font-bold tracking-[-.05em]" id="submitted-heading">{booking.child.name}’s adventure<br />is almost ready.</h1>
        <p className="mt-5 max-w-[570px] text-base leading-7 text-muted">We created a trial booking for this demo. The seat is not confirmed until the payment step succeeds.</p>

        <div className="my-8 grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-5 rounded-[20px] bg-[#f7f9fe] p-5 max-[700px]:grid-cols-[58px_minmax(0,1fr)] max-[700px]:gap-3.5 max-[700px]:p-4">
          <div className={`grid size-[72px] place-items-center rounded-[19px] max-[700px]:size-[58px] ${iconClasses[booking.trialClass.color]}`}><ClassIcon icon={booking.trialClass.icon} /></div>
          <div><p className="font-utility text-[9px] font-extrabold tracking-[.11em] text-muted uppercase">{booking.trialClass.topic}</p><h2 className="mt-1 font-display text-xl font-bold">{booking.trialClass.title}</h2><p className="mt-2 text-[13px] text-muted">{booking.trialClass.day}, {booking.trialClass.date} · {booking.trialClass.time}</p></div>
          <div className="text-right max-[700px]:col-span-2 max-[700px]:border-t max-[700px]:border-line max-[700px]:pt-4 max-[700px]:text-left"><p className="text-xs text-muted">Student</p><strong className="mt-1 block text-sm">{booking.child.name}</strong></div>
        </div>

        <div className="flex items-center gap-4 rounded-[18px] border border-blue/20 bg-[#eef4ff] p-4">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-blue font-display font-bold text-white">3</span>
          <div><strong className="text-sm">Payment comes next</strong><p className="mt-1 text-xs leading-5 text-muted">Success and failure controls will be added in requirement #3.</p></div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button className="cursor-not-allowed rounded-full bg-[#c7d0df] px-5 py-3 text-sm font-extrabold text-white" disabled type="button">Continue to mock payment</button>
          <button className="cursor-pointer rounded-full border-[1.5px] border-ink bg-white px-5 py-3 text-sm font-extrabold text-ink hover:border-blue hover:text-blue" onClick={onChangeBooking} type="button">Change booking</button>
        </div>
      </div>
    </section>
  );
}
