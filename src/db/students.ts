import "server-only";

import type { StudentApiResource } from "@/lib/api-types";
import { getDatabase } from "./client";
import type { DatabaseConnection } from "./types";

type StudentRow = {
  id: string;
  name: string;
  age: number;
  initials: string;
  color: StudentApiResource["color"];
};

// Authentication and households are outside this take-home. These IDs model
// the children belonging to the synthetic current user; other students remain
// in the database as seeded roster fixtures.
const currentStudentIds = ["maya", "leo"] as const;

export function listCurrentStudents(
  connection: DatabaseConnection = getDatabase(),
): StudentApiResource[] {
  const students = connection
    .prepare(
      `
      SELECT id, name, age, initials, color
      FROM students
      WHERE id IN (?, ?)
    `,
    )
    .all(...currentStudentIds) as StudentRow[];

  const displayOrder = new Map<string, number>(currentStudentIds.map((id, index) => [id, index]));

  return students.sort(
    (left, right) =>
      (displayOrder.get(left.id) ?? Number.MAX_SAFE_INTEGER) -
      (displayOrder.get(right.id) ?? Number.MAX_SAFE_INTEGER),
  );
}
