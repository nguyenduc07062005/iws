export type FetchJsonError =
  | { type: "network"; message: string }
  | { type: "http"; status: number; message: string }
  | { type: "timeout"; message: string };

export async function fetchJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 12_000);

  try {
    const res = await fetch(url, { ...init, signal: controller.signal });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw {
        type: "http",
        status: res.status,
        message: text || res.statusText,
      } as FetchJsonError;
    }

    return (await res.json()) as T;
  } catch (e: any) {
    if (e?.name === "AbortError") {
      throw { type: "timeout", message: "Request timed out" } as FetchJsonError;
    }
    if (e?.type === "http") throw e;
    throw {
      type: "network",
      message: e?.message || "Network error",
    } as FetchJsonError;
  } finally {
    clearTimeout(id);
  }
}
