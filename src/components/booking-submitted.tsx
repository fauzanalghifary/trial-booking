import type { PaymentAttempt, PendingBooking } from "@/lib/booking-types";
import { ClassIcon } from "./class-icon";
import { PaymentPanel } from "./payment-panel";

const iconClasses: Record<PendingBooking["trialClass"]["color"], string> = {
  coral: "bg-[#ffe2dc] text-[#cf5b42]",
  blue: "bg-[#dfeaff] text-blue",
  mint: "bg-[#dff6ed] text-[#26866a]",
};

type BookingSubmittedProps = {
  booking: PendingBooking;
  paymentAttempt: PaymentAttempt | null;
  onChangeBooking: () => void;
  onPay: () => void;
};

export function BookingSubmitted({ booking, paymentAttempt, onChangeBooking, onPay }: BookingSubmittedProps) {
  const paymentReceived = paymentAttempt?.outcome === "succeeded";
  return (
    <section className="mx-auto w-[calc(100%_-_48px)] max-w-[780px] py-[72px] max-[700px]:w-[calc(100%_-_32px)] max-[700px]:py-12" aria-labelledby="submitted-heading" aria-live="polite">
      <div className="rounded-[28px] border-[1.5px] border-ink bg-white p-10 shadow-[8px_8px_0_var(--color-yellow)] max-[700px]:p-6">
        <div className="mb-7 flex items-center justify-between gap-4">
          <span className="rounded-full bg-[#e8f8f1] px-3 py-1.5 font-utility text-[10px] font-extrabold tracking-[.1em] text-[#24775d] uppercase">{paymentReceived ? "Payment received" : "Awaiting payment"}</span>
          <span className="font-utility text-[10px] font-bold text-muted">{booking.id}</span>
        </div>

        <p className="font-utility text-[11px] font-extrabold tracking-[.11em] text-blue uppercase">{paymentReceived ? "Confirming your booking" : "Complete payment"}</p>
        <h1 className="mt-3 font-display text-[clamp(38px,6vw,58px)] leading-[1.02] font-bold tracking-[-.05em]" id="submitted-heading">{paymentReceived ? <>We’re securing<br />{booking.child.name}’s seat.</> : <>Finish {booking.child.name}’s<br />trial booking.</>}</h1>
        <p className="mt-5 max-w-[570px] text-base leading-7 text-muted">{paymentReceived ? "Your payment is complete. We’re checking availability one last time before confirming the class." : "Review the class details and complete payment. The seat is confirmed only after payment and a final availability check."}</p>

        <div className="my-8 grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-5 rounded-[20px] bg-[#f7f9fe] p-5 max-[700px]:grid-cols-[58px_minmax(0,1fr)] max-[700px]:gap-3.5 max-[700px]:p-4">
          <div className={`grid size-[72px] place-items-center rounded-[19px] max-[700px]:size-[58px] ${iconClasses[booking.trialClass.color]}`}><ClassIcon icon={booking.trialClass.icon} /></div>
          <div><p className="font-utility text-[9px] font-extrabold tracking-[.11em] text-muted uppercase">{booking.trialClass.topic}</p><h2 className="mt-1 font-display text-xl font-bold">{booking.trialClass.title}</h2><p className="mt-2 text-[13px] text-muted">{booking.trialClass.day}, {booking.trialClass.date} · {booking.trialClass.time}</p></div>
          <div className="text-right max-[700px]:col-span-2 max-[700px]:border-t max-[700px]:border-line max-[700px]:pt-4 max-[700px]:text-left"><p className="text-xs text-muted">Student</p><strong className="mt-1 block text-sm">{booking.child.name}</strong></div>
        </div>

        <PaymentPanel attempt={paymentAttempt} onPay={onPay} />

        {!paymentReceived && <div className="mt-6">
          <button className="cursor-pointer text-xs font-bold text-muted underline decoration-[#aab9d4] underline-offset-4 hover:text-blue" onClick={onChangeBooking} type="button"><span aria-hidden="true">←</span> Back to class selection</button>
        </div>}
      </div>
    </section>
  );
}
