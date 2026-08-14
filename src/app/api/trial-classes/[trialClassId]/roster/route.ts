import { NextResponse } from "next/server";
import { getTrialClassRoster } from "@/db/rosters";
import type { ApiError, ApiResource, TrialClassRosterApiResource } from "@/lib/api-types";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ trialClassId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { trialClassId } = await context.params;

  try {
    const roster = getTrialClassRoster(trialClassId);

    if (!roster) {
      return NextResponse.json<ApiError>(
        {
          error: {
            code: "trial_class_not_found",
            message: "The requested trial class was not found.",
          },
        },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json<ApiResource<TrialClassRosterApiResource>>(
      { data: roster },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to load trial class roster", error);
    return NextResponse.json<ApiError>(
      {
        error: {
          code: "roster_unavailable",
          message: "The class roster is temporarily unavailable.",
        },
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
