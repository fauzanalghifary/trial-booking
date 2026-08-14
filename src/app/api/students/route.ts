import { NextResponse } from "next/server";
import { listCurrentStudents } from "@/db/students";
import type { ApiCollection, ApiError, StudentApiResource } from "@/lib/api-types";

export const dynamic = "force-dynamic";

export function GET() {
  try {
    return NextResponse.json<ApiCollection<StudentApiResource>>(
      { data: listCurrentStudents() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to list students", error);
    return NextResponse.json<ApiError>(
      {
        error: {
          code: "students_unavailable",
          message: "Students are temporarily unavailable.",
        },
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
