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

export type ApiCollection<T> = {
  data: T[];
};

export type ApiError = {
  error: {
    code: string;
    message: string;
  };
};
