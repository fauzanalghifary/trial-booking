import { NextResponse } from "next/server";
import { listTrialClasses } from "@/db/trial-classes";
import type { ApiCollection, ApiError, TrialClassApiResource } from "@/lib/api-types";

export const dynamic = "force-dynamic";

export function GET() {
  try {
    return NextResponse.json<ApiCollection<TrialClassApiResource>>(
      { data: listTrialClasses() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to list trial classes", error);
    return NextResponse.json<ApiError>(
      {
        error: {
          code: "trial_classes_unavailable",
          message: "Trial classes are temporarily unavailable.",
        },
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
