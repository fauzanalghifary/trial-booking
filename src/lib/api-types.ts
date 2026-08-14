export type StudentApiResource = {
  id: string;
  name: string;
  age: number;
  initials: string;
  color: "yellow" | "coral";
};

export type TrialClassApiResource = {
  id: string;
  title: string;
  topic: string;
  startsAt: string;
  durationMinutes: number;
  teacher: string;
  capacity: number;
  confirmedSeats: number;
  availableSeats: number;
  isFull: boolean;
  icon: "volcano" | "orbit" | "leaf";
  color: "coral" | "blue" | "mint";
};

export type RosterStudentApiResource = StudentApiResource & {
  bookingId: string;
  confirmedAt: string;
};

export type TrialClassRosterApiResource = {
  trialClass: TrialClassApiResource;
  students: RosterStudentApiResource[];
};

export type BookingStatus =
  "pending_payment" | "confirmed" | "payment_failed" | "class_full" | "cancelled";

export type BookingApiResource = {
  id: string;
  studentId: string;
  trialClassId: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateBookingRequest = {
  studentId: string;
  trialClassId: string;
};

export type PaymentOutcome = "succeeded" | "failed";

export type CreatePaymentAttemptRequest = {
  outcome: PaymentOutcome;
};

export type PaymentAttemptApiResource = {
  id: string;
  bookingId: string;
  outcome: PaymentOutcome;
  failureReason: string | null;
  recordedAt: string;
};

export type PaymentAttemptResultApiResource = {
  booking: BookingApiResource;
  paymentAttempt: PaymentAttemptApiResource;
};

export type ApiResource<T> = {
  data: T;
};

export type ApiCollection<T> = {
  data: T[];
};

export type ApiError = {
  error: {
    code: string;
    message: string;
  };
};
