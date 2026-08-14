import type { PaymentAttempt } from "@/lib/booking-types";

type PaymentPanelProps = {
  attempt: PaymentAttempt | null;
  onPay: () => void;
};

export function PaymentPanel({ attempt, onPay }: PaymentPanelProps) {
  if (attempt) {
    const succeeded = attempt.outcome === "succeeded";
    return (
      <div className={`rounded-[20px] border p-5 ${succeeded ? "border-[#93d8bd] bg-[#eefaf5]" : "border-[#f0b3a6] bg-[#fff3f0]"}`} aria-live="polite">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className={`font-utility text-[10px] font-extrabold tracking-[.1em] uppercase ${succeeded ? "text-[#24775d]" : "text-[#a8442f]"}`}>{succeeded ? "Payment received" : "Payment unsuccessful"}</p>
            <h3 className="mt-2 font-display text-2xl font-bold">{succeeded ? "We’re securing the seat" : "Payment didn’t go through"}</h3>
          </div>
          <div className="text-right font-utility text-[9px] font-bold text-muted"><p>{attempt.id}</p><p className="mt-1">{attempt.recordedAt}</p></div>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted">
          {succeeded
            ? "We received your payment and are checking the class one last time. Your booking status will appear next."
            : "No seat was booked and your card was not charged. Check your payment details and try again."}
        </p>
        {!succeeded && <button className="mt-5 cursor-pointer rounded-full bg-blue px-5 py-3 text-sm font-extrabold text-white hover:bg-[#2459cf]" onClick={onPay} type="button">Try payment again</button>}
      </div>
    );
  }

  return (
    <div className="rounded-[20px] border border-line bg-white p-5 shadow-[0_8px_24px_rgb(21_33_61_/_6%)]">
      <div className="flex items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex items-center gap-3.5">
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#eef4ff] text-blue">
            <svg className="size-6" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="1.8" /><path d="M3 9h18M7 15h4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" /></svg>
          </span>
          <div><p className="font-utility text-[9px] font-extrabold tracking-[.11em] text-blue uppercase">Card payment</p><h3 className="mt-1 text-sm font-extrabold">Visa ending in 4242</h3></div>
        </div>
        <button className="cursor-pointer text-xs font-bold text-blue hover:underline" type="button">Change card</button>
      </div>
      <div className="flex items-end justify-between py-5"><div><p className="text-xs text-muted">Amount due</p><strong className="mt-1 block font-display text-[28px]">$20</strong></div><span className="text-[10px] font-bold text-muted">One-time payment</span></div>
      <button className="group flex min-h-[58px] w-full cursor-pointer items-center justify-between rounded-[15px] bg-blue px-5 py-4 text-[15px] font-extrabold text-white shadow-[0_6px_0_#1746b8] ring-2 ring-blue/10 ring-offset-2 transition duration-150 hover:-translate-y-px hover:bg-[#2459cf] hover:shadow-[0_7px_0_#1746b8] active:translate-y-[3px] active:shadow-[0_3px_0_#1746b8]" onClick={onPay} type="button">
        <span className="flex items-center gap-2.5"><svg aria-hidden="true" className="size-[18px]" viewBox="0 0 24 24" fill="none"><rect x="5" y="10" width="14" height="10" rx="2.5" stroke="currentColor" strokeWidth="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeLinecap="round" strokeWidth="2" /></svg>Pay $20 securely</span>
        <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-white/15 text-lg transition group-hover:translate-x-0.5">→</span>
      </button>
      <p className="mt-3 text-center text-[11px] leading-4 text-muted">Your saved card will only be charged once.</p>
    </div>
  );
}
