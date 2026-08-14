import { NextResponse } from "next/server";
import { CreateBookingError, createPendingBooking } from "@/db/bookings";
import type {
  ApiError,
  ApiResource,
  BookingApiResource,
  CreateBookingRequest,
} from "@/lib/api-types";

function isCreateBookingRequest(value: unknown): value is CreateBookingRequest {
  return Boolean(
    value
      && typeof value === "object"
      && "studentId" in value
      && typeof value.studentId === "string"
      && value.studentId.trim().length > 0
      && "trialClassId" in value
      && typeof value.trialClassId === "string"
      && value.trialClassId.trim().length > 0,
  );
}

function errorResponse(code: string, message: string, status: number) {
  return NextResponse.json<ApiError>(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse("invalid_json", "The request body must be valid JSON.", 400);
  }

  if (!isCreateBookingRequest(body)) {
    return errorResponse(
      "invalid_request",
      "studentId and trialClassId are required.",
      400,
    );
  }

  try {
    const booking = createPendingBooking(
      body.studentId.trim(),
      body.trialClassId.trim(),
    );

    return NextResponse.json<ApiResource<BookingApiResource>>(
      { data: booking },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof CreateBookingError) {
      switch (error.reason) {
        case "student_not_found":
          return errorResponse("student_not_found", "The selected student was not found.", 404);
        case "trial_class_not_found":
          return errorResponse("trial_class_not_found", "The selected trial class was not found.", 404);
        case "class_full":
          return errorResponse("class_full", "The selected trial class is already full.", 409);
        case "duplicate_booking":
          return errorResponse(
            "duplicate_booking",
            "This student already has an active booking for this class.",
            409,
          );
      }
    }

    console.error("Failed to create booking", error);
    return errorResponse(
      "booking_unavailable",
      "The booking could not be created right now.",
      500,
    );
  }
}
