export type FetchJsonError =
  | { type: "network"; message: string }
  | { type: "http"; status: number; message: string }
  | { type: "timeout"; message: string }
  | { type: "aborted"; message: string };

export type FetchJsonOptions = RequestInit & {
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
};

export function isFetchJsonError(error: unknown): error is FetchJsonError {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    "message" in error
  );
}

export async function fetchJson<T>(
  url: string,
  init: FetchJsonOptions = {},
): Promise<T> {
  const {
    timeoutMs = 12_000,
    retries = 0,
    retryDelayMs = 600,
    signal,
    ...requestInit
  } = init;
  const externalSignal = signal ?? undefined;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const id = window.setTimeout(() => controller.abort(), timeoutMs);
    const abortExternal = () => controller.abort();

    if (externalSignal?.aborted) {
      throw { type: "aborted", message: "Request aborted" } as FetchJsonError;
    }

    externalSignal?.addEventListener("abort", abortExternal, { once: true });

    try {
      const res = await fetch(url, {
        ...requestInit,
        signal: controller.signal,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        const error = {
          type: "http",
          status: res.status,
          message: text || res.statusText,
        } as FetchJsonError;

        if (attempt < retries && isRetryableError(error)) {
          await waitBeforeRetry(retryDelayMs, attempt, externalSignal);
          continue;
        }

        throw error;
      }

      return (await res.json()) as T;
    } catch (error: unknown) {
      const normalized = normalizeFetchError(error, externalSignal);

      if (normalized.type === "aborted") {
        throw normalized;
      }

      if (attempt < retries && isRetryableError(normalized)) {
        await waitBeforeRetry(retryDelayMs, attempt, externalSignal);
        continue;
      }

      throw normalized;
    } finally {
      clearTimeout(id);
      externalSignal?.removeEventListener("abort", abortExternal);
    }
  }

  throw { type: "network", message: "Network error" } as FetchJsonError;
}

function normalizeFetchError(
  error: unknown,
  signal?: AbortSignal,
): FetchJsonError {
  if (error instanceof DOMException && error.name === "AbortError") {
    if (signal?.aborted) {
      return { type: "aborted", message: "Request aborted" };
    }

    return { type: "timeout", message: "Request timed out" };
  }

  if (isFetchJsonError(error)) {
    return error;
  }

  return {
    type: "network",
    message: error instanceof Error ? error.message : "Network error",
  };
}

function isRetryableError(error: FetchJsonError) {
  if (error.type === "network" || error.type === "timeout") {
    return true;
  }

  if (error.type === "http") {
    return [408, 425, 429, 500, 502, 503, 504].includes(error.status);
  }

  return false;
}

async function waitBeforeRetry(
  retryDelayMs: number,
  attempt: number,
  signal?: AbortSignal,
) {
  const delayMs = retryDelayMs * (attempt + 1);

  await new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject({ type: "aborted", message: "Request aborted" } as FetchJsonError);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      signal?.removeEventListener("abort", abortRetry);
      resolve();
    }, delayMs);

    const abortRetry = () => {
      window.clearTimeout(timeoutId);
      reject({ type: "aborted", message: "Request aborted" } as FetchJsonError);
    };

    signal?.addEventListener("abort", abortRetry, { once: true });
  });
}
