import { NextResponse } from "next/server";
import { RecordPaymentError, recordPaymentAttempt } from "@/db/payment-attempts";
import type {
  ApiError,
  ApiResource,
  CreatePaymentAttemptRequest,
  PaymentAttemptResultApiResource,
} from "@/lib/api-types";

type RouteContext = {
  params: Promise<{ bookingId: string }>;
};

function isCreatePaymentAttemptRequest(
  value: unknown,
): value is CreatePaymentAttemptRequest {
  return Boolean(
    value
      && typeof value === "object"
      && "outcome" in value
      && (value.outcome === "succeeded" || value.outcome === "failed"),
  );
}

function errorResponse(code: string, message: string, status: number) {
  return NextResponse.json<ApiError>(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request, context: RouteContext) {
  const { bookingId } = await context.params;
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse("invalid_json", "The request body must be valid JSON.", 400);
  }

  if (!isCreatePaymentAttemptRequest(body)) {
    return errorResponse(
      "invalid_request",
      "outcome must be either succeeded or failed.",
      400,
    );
  }

  try {
    const result = recordPaymentAttempt(bookingId, body.outcome);

    if (result.kind === "class_full") {
      return errorResponse(
        "class_full_after_payment",
        "The class became full before this booking could be confirmed.",
        409,
      );
    }

    return NextResponse.json<ApiResource<PaymentAttemptResultApiResource>>(
      { data: result.data },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof RecordPaymentError) {
      switch (error.reason) {
        case "booking_not_found":
          return errorResponse("booking_not_found", "The booking was not found.", 404);
        case "booking_not_payable":
          return errorResponse(
            "booking_not_payable",
            "This booking is no longer awaiting payment.",
            409,
          );
      }
    }

    console.error("Failed to record payment attempt", error);
    return errorResponse(
      "payment_unavailable",
      "The payment result could not be recorded right now.",
      500,
    );
  }
}
