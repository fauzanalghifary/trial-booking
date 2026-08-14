export type BookingChild = {
  id: string;
  name: string;
  age: number;
  initials: string;
  color: "yellow" | "coral";
};

export type TrialClass = {
  id: string;
  title: string;
  topic: string;
  day: string;
  date: string;
  time: string;
  teacher: string;
  confirmedSeats: number;
  icon: "volcano" | "orbit" | "leaf";
  color: "coral" | "blue" | "mint";
};

export type PendingBooking = {
  id: string;
  child: BookingChild;
  trialClass: TrialClass;
  status: "pending_payment";
};

export type PaymentOutcome = "succeeded" | "failed";

export type PaymentAttempt = {
  id: string;
  bookingId: string;
  outcome: PaymentOutcome;
  recordedAt: string;
};
