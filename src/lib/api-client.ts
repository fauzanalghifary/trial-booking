import "client-only";

import type { ApiCollection, ApiError, ApiResource } from "./api-types";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

function isApiCollection(payload: unknown): payload is ApiCollection<unknown> {
  return Boolean(
    payload && typeof payload === "object" && "data" in payload && Array.isArray(payload.data),
  );
}

function isApiResource(payload: unknown): payload is ApiResource<unknown> {
  return Boolean(payload && typeof payload === "object" && "data" in payload);
}

function isApiError(payload: unknown): payload is ApiError {
  if (!payload || typeof payload !== "object" || !("error" in payload)) return false;
  const error = payload.error;
  return Boolean(
    error &&
    typeof error === "object" &&
    "code" in error &&
    typeof error.code === "string" &&
    "message" in error &&
    typeof error.message === "string",
  );
}

export async function fetchCollection<T>(url: string, signal: AbortSignal): Promise<T[]> {
  const response = await fetch(url, { cache: "no-store", signal });
  const payload: unknown = await response.json();

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  if (!isApiCollection(payload)) {
    throw new Error("The server returned an invalid collection");
  }

  return payload.data as T[];
}

export async function fetchResource<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { cache: "no-store", signal });
  const payload: unknown = await response.json();

  if (!response.ok) {
    if (isApiError(payload)) {
      throw new ApiClientError(payload.error.message, response.status, payload.error.code);
    }

    throw new ApiClientError(
      `Request failed with status ${response.status}`,
      response.status,
      "request_failed",
    );
  }

  if (!isApiResource(payload)) {
    throw new ApiClientError(
      "The server returned an invalid resource",
      response.status,
      "invalid_response",
    );
  }

  return payload.data as T;
}

export async function postResource<TRequest, TResponse>(
  url: string,
  body: TRequest,
): Promise<TResponse> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    if (isApiError(payload)) {
      throw new ApiClientError(payload.error.message, response.status, payload.error.code);
    }

    throw new ApiClientError(
      `Request failed with status ${response.status}`,
      response.status,
      "request_failed",
    );
  }

  if (!isApiResource(payload)) {
    throw new ApiClientError(
      "The server returned an invalid resource",
      response.status,
      "invalid_response",
    );
  }

  return payload.data as TResponse;
}
