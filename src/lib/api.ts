export async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const isForm = typeof FormData !== "undefined" && init?.body instanceof FormData;
  const response = await fetch(url, { ...init, headers: { ...(isForm ? {} : { "Content-Type": "application/json" }), ...init?.headers }, cache: "no-store" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error ?? "Permintaan gagal diproses.");
  return payload as T;
}
