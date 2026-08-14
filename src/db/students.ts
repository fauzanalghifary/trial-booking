import "server-only";

import type { StudentApiResource } from "@/lib/api-types";
import { database } from "./client";

type StudentRow = {
  id: string;
  name: string;
  age: number;
  initials: string;
  color: StudentApiResource["color"];
};

export function listStudents(): StudentApiResource[] {
  return database
    .prepare(`
      SELECT id, name, age, initials, color
      FROM students
      ORDER BY name, id
    `)
    .all() as StudentRow[];
}
