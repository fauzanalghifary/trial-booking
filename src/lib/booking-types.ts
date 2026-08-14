import type {
  BookingStatus,
  PaymentAttemptApiResource,
  StudentApiResource,
} from "./api-types";

export type BookingChild = StudentApiResource;

export type TrialClass = {
  id: string;
  title: string;
  topic: string;
  day: string;
  date: string;
  time: string;
  teacher: string;
  capacity: number;
  confirmedSeats: number;
  availableSeats: number;
  isFull: boolean;
  icon: "volcano" | "orbit" | "leaf";
  color: "coral" | "blue" | "mint";
};

export type SubmittedBooking = {
  id: string;
  child: BookingChild;
  trialClass: TrialClass;
  status: BookingStatus;
};

export type PaymentAttempt = PaymentAttemptApiResource;
