"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiClientError, fetchCollection, postResource } from "@/lib/api-client";
import type {
  BookingApiResource,
  CreateBookingRequest,
  CreatePaymentAttemptRequest,
  PaymentAttemptResultApiResource,
  StudentApiResource,
  TrialClassApiResource,
} from "@/lib/api-types";
import type {
  BookingChild,
  PaymentAttempt,
  SubmittedBooking,
  TrialClass,
} from "@/lib/booking-types";
import { BookingDataState } from "./booking-data-state";
import { BookingSubmitted } from "./booking-submitted";
import { BookingSummary } from "./booking-summary";
import { BrandMark } from "./brand-mark";
import { ChildSelector } from "./child-selector";
import { StepHeading } from "./step-heading";
import { TrialClassCard } from "./trial-class-card";

type LoadState = "loading" | "ready" | "error";
type BookingSubmitState = "idle" | "submitting";
type PaymentSubmitState = "idle" | "processing";

const classTimeZone = "Asia/Jakarta";

function formatTrialClass(trialClass: TrialClassApiResource): TrialClass {
  const startsAt = new Date(trialClass.startsAt);
  const endsAt = new Date(startsAt.getTime() + trialClass.durationMinutes * 60_000);
  const day = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: classTimeZone }).format(
    startsAt,
  );
  const date = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    timeZone: classTimeZone,
  }).format(startsAt);
  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: classTimeZone,
  });

  return {
    ...trialClass,
    day,
    date,
    time: `${timeFormatter.format(startsAt)}–${timeFormatter.format(endsAt)}`,
  };
}

export function BookingExperience() {
  const [children, setChildren] = useState<BookingChild[]>([]);
  const [trialClasses, setTrialClasses] = useState<TrialClass[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [submittedBooking, setSubmittedBooking] = useState<SubmittedBooking | null>(null);
  const [paymentAttempt, setPaymentAttempt] = useState<PaymentAttempt | null>(null);
  const [bookingSubmitState, setBookingSubmitState] = useState<BookingSubmitState>("idle");
  const [bookingSubmitError, setBookingSubmitError] = useState<string | null>(null);
  const [paymentSubmitState, setPaymentSubmitState] = useState<PaymentSubmitState>("idle");
  const [paymentSubmitError, setPaymentSubmitError] = useState<string | null>(null);
  const selectedChild = children.find((child) => child.id === selectedChildId) ?? children[0];
  const selectedClass = trialClasses.find((trialClass) => trialClass.id === selectedClassId);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchCollection<StudentApiResource>("/api/students", controller.signal),
      fetchCollection<TrialClassApiResource>("/api/trial-classes", controller.signal),
    ])
      .then(([studentResources, trialClassResources]) => {
        const formattedClasses = trialClassResources.map(formatTrialClass);
        setChildren(studentResources);
        setTrialClasses(formattedClasses);
        setSelectedChildId((current) =>
          studentResources.some((student) => student.id === current)
            ? current
            : (studentResources[0]?.id ?? null),
        );
        setSelectedClassId((current) =>
          formattedClasses.some((trialClass) => trialClass.id === current && !trialClass.isFull)
            ? current
            : null,
        );
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Failed to load booking data", error);
        setLoadState("error");
      });

    return () => controller.abort();
  }, [loadAttempt]);

  async function submitBooking() {
    if (!selectedChild || !selectedClass || bookingSubmitState === "submitting") return;

    setBookingSubmitState("submitting");
    setBookingSubmitError(null);

    try {
      const booking = await postResource<CreateBookingRequest, BookingApiResource>(
        "/api/bookings",
        { studentId: selectedChild.id, trialClassId: selectedClass.id },
      );

      setSubmittedBooking({
        id: booking.id,
        child: selectedChild,
        trialClass: selectedClass,
        status: "pending_payment",
      });
      setPaymentAttempt(null);
    } catch (error) {
      if (error instanceof ApiClientError && error.code === "duplicate_booking") {
        setBookingSubmitError(
          `${selectedChild.name} already has an active booking for this class.`,
        );
      } else if (error instanceof ApiClientError && error.code === "class_full") {
        setBookingSubmitError("That class just filled up. Choose another adventure.");
        setTrialClasses((current) =>
          current.map((trialClass) =>
            trialClass.id === selectedClass.id
              ? {
                  ...trialClass,
                  confirmedSeats: trialClass.capacity,
                  availableSeats: 0,
                  isFull: true,
                }
              : trialClass,
          ),
        );
        setSelectedClassId(null);
      } else {
        setBookingSubmitError("We couldn’t start this booking. Try again.");
      }
    } finally {
      setBookingSubmitState("idle");
    }
  }

  async function payForBooking() {
    if (
      !submittedBooking ||
      submittedBooking.status !== "pending_payment" ||
      paymentSubmitState === "processing"
    )
      return;

    setPaymentSubmitState("processing");
    setPaymentSubmitError(null);

    try {
      const result = await postResource<
        CreatePaymentAttemptRequest,
        PaymentAttemptResultApiResource
      >(`/api/bookings/${submittedBooking.id}/payment-attempts`, { outcome: "succeeded" });

      setSubmittedBooking((current) =>
        current ? { ...current, status: result.booking.status } : current,
      );
      setPaymentAttempt(result.paymentAttempt);
      setTrialClasses((current) =>
        current.map((trialClass) =>
          trialClass.id === submittedBooking.trialClass.id
            ? {
                ...trialClass,
                confirmedSeats: trialClass.confirmedSeats + 1,
                availableSeats: Math.max(0, trialClass.availableSeats - 1),
                isFull: trialClass.availableSeats <= 1,
              }
            : trialClass,
        ),
      );
    } catch (error) {
      if (error instanceof ApiClientError && error.code === "class_full_after_payment") {
        setSubmittedBooking((current) =>
          current ? { ...current, status: "class_full" } : current,
        );
        setTrialClasses((current) =>
          current.map((trialClass) =>
            trialClass.id === submittedBooking.trialClass.id
              ? {
                  ...trialClass,
                  confirmedSeats: trialClass.capacity,
                  availableSeats: 0,
                  isFull: true,
                }
              : trialClass,
          ),
        );
      } else if (error instanceof ApiClientError && error.code === "booking_not_payable") {
        setPaymentSubmitError("This booking is no longer awaiting payment.");
      } else {
        setPaymentSubmitError(
          "Payment couldn’t be completed. Check your connection and try again.",
        );
      }
    } finally {
      setPaymentSubmitState("idle");
    }
  }

  function changeBooking() {
    setSubmittedBooking(null);
    setPaymentAttempt(null);
    setBookingSubmitError(null);
    setPaymentSubmitError(null);
  }

  function retryLoading() {
    setLoadState("loading");
    setLoadAttempt((attempt) => attempt + 1);
  }

  function returnToBookingStart() {
    setSubmittedBooking(null);
    setPaymentAttempt(null);
    setSelectedClassId(null);
    setBookingSubmitError(null);
    setPaymentSubmitError(null);
  }

  return (
    <main>
      <header className="flex min-h-[82px] items-center border-b border-ink/10 bg-white/90 px-[clamp(24px,5vw,76px)] backdrop-blur-[14px] max-[700px]:min-h-[70px] max-[700px]:px-5">
        <Link
          aria-label="Ottodot trial booking home"
          className="flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-[-1px] text-blue no-underline transition-opacity hover:opacity-75 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
          href="/"
          onClick={returnToBookingStart}
        >
          <BrandMark />
          <span>ottodot</span>
        </Link>
      </header>

      {loadState === "loading" ? (
        <BookingDataState state="loading" />
      ) : loadState === "error" ? (
        <BookingDataState state="error" onRetry={retryLoading} />
      ) : !selectedChild || trialClasses.length === 0 ? (
        <BookingDataState state="empty" />
      ) : submittedBooking ? (
        <BookingSubmitted
          booking={submittedBooking}
          paymentAttempt={paymentAttempt}
          paymentProcessing={paymentSubmitState === "processing"}
          paymentError={paymentSubmitError}
          onChangeBooking={changeBooking}
          onPay={payForBooking}
        />
      ) : (
        <div
          className="mx-auto w-[calc(100%_-_48px)] max-w-[1180px] pt-[72px] pb-24 max-[700px]:w-[calc(100%_-_32px)] max-[700px]:max-w-[560px] max-[700px]:pt-12 max-[700px]:pb-[68px]"
          id="top"
        >
          <section
            className="grid grid-cols-[minmax(0,1.4fr)_minmax(280px,.6fr)] items-end gap-14 pb-[54px] max-[980px]:grid-cols-1 max-[980px]:gap-[22px] max-[700px]:pb-[42px]"
            aria-labelledby="page-title"
          >
            <div>
              <p className="font-utility text-[11px] font-extrabold tracking-[.11em] text-blue uppercase">
                Book a trial class
              </p>
              <h1
                className="mt-3 max-w-[730px] font-display text-[clamp(48px,6vw,78px)] leading-[.98] font-bold tracking-[-.055em] max-[700px]:text-[clamp(42px,13vw,60px)]"
                id="page-title"
              >
                Pick their next
                <br />
                little adventure.
              </h1>
            </div>
            <p className="mb-[5px] max-w-[410px] text-[17px] leading-[1.7] text-muted max-[700px]:text-[15px]">
              Live, small-group science classes where curious kids learn by building, testing, and
              playing together.
            </p>
          </section>

          <div className="grid grid-cols-[minmax(0,1fr)_340px] items-start gap-[clamp(28px,4vw,56px)] max-[980px]:grid-cols-1">
            <div className="grid gap-[54px]">
              <ChildSelector
                options={children}
                selectedId={selectedChild.id}
                onSelect={(id) => {
                  setSelectedChildId(id);
                  setBookingSubmitError(null);
                }}
              />
              <section className="min-w-0" aria-labelledby="class-heading">
                <StepHeading
                  step={2}
                  kicker="Then, find the right time"
                  title="Choose a science adventure"
                  id="class-heading"
                />
                <div className="grid gap-[13px]">
                  {trialClasses.map((trialClass) => (
                    <TrialClassCard
                      key={trialClass.id}
                      trialClass={trialClass}
                      selected={trialClass.id === selectedClassId}
                      onSelect={() => {
                        setSelectedClassId(
                          trialClass.id === selectedClassId ? null : trialClass.id,
                        );
                        setBookingSubmitError(null);
                      }}
                    />
                  ))}
                </div>
              </section>
            </div>
            <BookingSummary
              child={selectedChild}
              trialClass={selectedClass}
              submitting={bookingSubmitState === "submitting"}
              error={bookingSubmitError}
              onSubmit={submitBooking}
            />
          </div>
        </div>
      )}
    </main>
  );
}
