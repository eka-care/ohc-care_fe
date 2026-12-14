import { Facility } from "@/types";

// care_scribe holds the private half; Vaarta encrypts the note to public_key and sends the doctor to callback_url.
export interface HandoffResponse {
  public_key: { kty: string; n: string; e: string; kid: string };
  callback_url: string;
}

export class CareApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly data: unknown,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${window.__CORE_ENV__?.apiUrl ?? ""}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("care_access_token")}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const data = res.status === 204 ? undefined : await res.json();
  if (!res.ok)
    throw new CareApiError(`${path}: ${res.status}`, res.status, data);
  return data as T;
}

export const careApi = {
  getFacility: (facilityId: string) =>
    request<Facility>(`/api/v1/facility/${facilityId}/`),
  startHandoff: (encounterId: string) =>
    request<HandoffResponse>(
      `/api/care_scribe/encounters/${encounterId}/scribe/handoff/`,
      { method: "POST" },
    ),
};
