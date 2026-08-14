import "client-only";

import type { ApiCollection } from "./api-types";

function isApiCollection(payload: unknown): payload is ApiCollection<unknown> {
  return Boolean(
    payload
      && typeof payload === "object"
      && "data" in payload
      && Array.isArray(payload.data),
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
