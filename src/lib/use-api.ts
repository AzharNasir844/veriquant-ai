"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface ApiError {
  code: string;
  message: string;
}

export type ApiState<T> =
  | { status: "idle" | "loading"; data: null; error: null }
  | { status: "success"; data: T; error: null }
  | { status: "error"; data: null; error: ApiError };

/** Turn any failed fetch into a typed, user-presentable error. Never fabricates data. */
export async function toApiError(res: Response): Promise<ApiError> {
  if (res.status === 404) {
    return { code: "not_available", message: "This service is not available yet in this build." };
  }
  try {
    const body = await res.json();
    if (body?.error?.message) return { code: body.error.code ?? "error", message: body.error.message };
  } catch {
    /* non-JSON body */
  }
  return { code: "http_error", message: `Request failed (HTTP ${res.status}).` };
}

export function useApi<T>(url: string | null) {
  const [state, setState] = useState<ApiState<T>>({ status: url ? "loading" : "idle", data: null, error: null });
  const [nonce, setNonce] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!url) {
      setState({ status: "idle", data: null, error: null });
      return;
    }
    const ctrl = new AbortController();
    abortRef.current?.abort();
    abortRef.current = ctrl;
    setState({ status: "loading", data: null, error: null });

    fetch(url, { signal: ctrl.signal, cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw await toApiError(res);
        return (await res.json()) as T;
      })
      .then((data) => setState({ status: "success", data, error: null }))
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        const e = err as Partial<ApiError>;
        setState({
          status: "error",
          data: null,
          error: {
            code: e?.code ?? "network_error",
            message: e?.message ?? "Network error. Check your connection and try again.",
          },
        });
      });

    return () => ctrl.abort();
  }, [url, nonce]);

  const refetch = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, refetch };
}
