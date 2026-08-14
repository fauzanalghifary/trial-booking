"use client";

import { useState } from "react";
import type { PaymentAttempt, PendingBooking } from "@/lib/booking-types";
import { children, trialClasses } from "@/lib/mock-data";
import { BookingSubmitted } from "./booking-submitted";
import { BookingSummary } from "./booking-summary";
import { BrandMark } from "./brand-mark";
import { ChildSelector } from "./child-selector";
import { StepHeading } from "./step-heading";
import { TrialClassCard } from "./trial-class-card";

export function BookingExperience() {
  const [selectedChildId, setSelectedChildId] = useState(children[0].id);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [submittedBooking, setSubmittedBooking] = useState<PendingBooking | null>(null);
  const [paymentAttempt, setPaymentAttempt] = useState<PaymentAttempt | null>(null);
  const selectedChild = children.find((child) => child.id === selectedChildId) ?? children[0];
  const selectedClass = trialClasses.find((trialClass) => trialClass.id === selectedClassId);

  function submitBooking() {
    if (!selectedClass) return;
    setSubmittedBooking({
      id: `TB-${Date.now().toString(36).slice(-6).toUpperCase()}`,
      child: selectedChild,
      trialClass: selectedClass,
      status: "pending_payment",
    });
    setPaymentAttempt(null);
  }

  function payForBooking() {
    if (!submittedBooking) return;
    setPaymentAttempt({
      id: `PAY-${Date.now().toString(36).slice(-6).toUpperCase()}`,
      bookingId: submittedBooking.id,
      outcome: "succeeded",
      recordedAt: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
    });
  }

  function changeBooking() {
    setSubmittedBooking(null);
    setPaymentAttempt(null);
  }

  return (
    <main>
      <header className="flex min-h-[82px] items-center justify-between border-b border-ink/10 bg-white/90 px-[clamp(24px,5vw,76px)] backdrop-blur-[14px] max-[700px]:min-h-[70px] max-[700px]:px-5">
        <a aria-label="Ottodot home" className="flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-[-1px] text-blue no-underline" href="#top"><BrandMark /><span>ottodot</span></a>
        <div className="flex items-center gap-3 text-sm text-muted"><span className="max-[700px]:hidden">Need help?</span><a className="rounded-full border border-line px-3.5 py-2 font-bold text-ink no-underline" href="mailto:hello@ottodot.com">Talk to us</a></div>
      </header>

      {submittedBooking ? (
        <BookingSubmitted
          booking={submittedBooking}
          paymentAttempt={paymentAttempt}
          onChangeBooking={changeBooking}
          onPay={payForBooking}
        />
      ) : (
      <div className="mx-auto w-[calc(100%_-_48px)] max-w-[1180px] pt-[72px] pb-24 max-[700px]:w-[calc(100%_-_32px)] max-[700px]:max-w-[560px] max-[700px]:pt-12 max-[700px]:pb-[68px]" id="top">
        <section className="grid grid-cols-[minmax(0,1.4fr)_minmax(280px,.6fr)] items-end gap-14 pb-[54px] max-[980px]:grid-cols-1 max-[980px]:gap-[22px] max-[700px]:pb-[42px]" aria-labelledby="page-title">
          <div>
            <p className="font-utility text-[11px] font-extrabold tracking-[.11em] text-blue uppercase">Book a trial class</p>
            <h1 className="mt-3 max-w-[730px] font-display text-[clamp(48px,6vw,78px)] leading-[.98] font-bold tracking-[-.055em] max-[700px]:text-[clamp(42px,13vw,60px)]" id="page-title">Pick their next<br />little adventure.</h1>
          </div>
          <p className="mb-[5px] max-w-[410px] text-[17px] leading-[1.7] text-muted max-[700px]:text-[15px]">Live, small-group science classes where curious kids learn by building, testing, and playing together.</p>
        </section>

        <div className="grid grid-cols-[minmax(0,1fr)_340px] items-start gap-[clamp(28px,4vw,56px)] max-[980px]:grid-cols-1">
          <div className="grid gap-[54px]">
            <ChildSelector options={children} selectedId={selectedChildId} onSelect={setSelectedChildId} />
            <section className="min-w-0" aria-labelledby="class-heading">
              <StepHeading step={2} kicker="Then, find the right time" title="Choose a science adventure" id="class-heading" />
              <div className="grid gap-[13px]">
                {trialClasses.map((trialClass) => (
                  <TrialClassCard
                    key={trialClass.id}
                    trialClass={trialClass}
                    selected={trialClass.id === selectedClassId}
                    onSelect={() => setSelectedClassId(trialClass.id === selectedClassId ? null : trialClass.id)}
                  />
                ))}
              </div>
            </section>
          </div>
          <BookingSummary child={selectedChild} trialClass={selectedClass} onSubmit={submitBooking} />
        </div>
      </div>
      )}
    </main>
  );
}
