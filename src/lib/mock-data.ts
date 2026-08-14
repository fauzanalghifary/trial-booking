import type { BookingChild, TrialClass } from "./booking-types";

export const children: BookingChild[] = [
  { id: "maya", name: "Maya", age: 10, initials: "MA", color: "yellow" },
  { id: "leo", name: "Leo", age: 8, initials: "LE", color: "coral" },
];

export const trialClasses: TrialClass[] = [
  { id: "volcano-lab", title: "Volcano Lab", topic: "Chemistry", day: "Saturday", date: "22 August", time: "10:00–11:00 AM", teacher: "Ms Emma", confirmedSeats: 3, icon: "volcano", color: "coral" },
  { id: "mission-to-mars", title: "Mission to Mars", topic: "Space science", day: "Sunday", date: "23 August", time: "2:00–3:00 PM", teacher: "Mr Alex", confirmedSeats: 1, icon: "orbit", color: "blue" },
  { id: "secret-life-of-plants", title: "Secret Life of Plants", topic: "Biology", day: "Sunday", date: "23 August", time: "4:00–5:00 PM", teacher: "Ms Priya", confirmedSeats: 4, icon: "leaf", color: "mint" },
];
