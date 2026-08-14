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
