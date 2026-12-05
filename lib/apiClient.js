import { Platform } from "react-native";
import { supabase, supabaseAnonKey, supabaseUrl } from "./supabase";
import { readRuntimeApiBaseUrl } from "./compat/legacyWireContracts";
import { captureApiError } from "./monitoring";

export const API_BASE_URL = readRuntimeApiBaseUrl();

const APP_VERSION = process.env.EXPO_PUBLIC_APP_VERSION || "dev";
const APP_BUILD = process.env.EXPO_PUBLIC_APP_BUILD || "dev";
const DEFAULT_API_TIMEOUT_MS = 15000;

export async function requestOwnerPasswordChange(accessToken, signal, attributes) {
  // The caller pins the original owner's token and supplies its abort signal.
  const response = await fetch(`${supabaseUrl}/auth/v1/${attributes ? "user" : "reauthenticate"}`, {
    method: attributes ? "PUT" : "GET",
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Supabase-Api-Version": "2024-01-01",
    },
    ...(attributes ? { body: JSON.stringify(attributes) } : {}),
    signal,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const code = typeof data?.code === "string" ? data.code : `http_${response.status}`;
    throw Object.assign(new Error("Password change request failed"), { code });
  }
  return data;
}

function createAccountChangedError() {
  const error = new Error("アカウントが変わったため送信を中止しました。");
  error.name = "AccountChangedError";
  return error;
}

export async function getAccessToken(expectedUserId) {
  let session;
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    session = data?.session || null;
  } catch (cause) {
    // Only the SDK’s explicit retryable transport failure preserves an owner scope.
    if (expectedUserId !== undefined && cause?.name !== "AuthRetryableFetchError") {
      throw createAccountChangedError();
    }
    const error = new Error("認証情報を確認できませんでした。通信状態をご確認ください。");
    error.name = "SessionUnavailableError";
    throw error;
  }
  if (expectedUserId !== undefined &&
      (!expectedUserId || session?.user?.id !== expectedUserId || !session?.access_token)) {
    throw createAccountChangedError();
  }
  return session?.access_token ?? null;
}

export async function buildCompatHeaders(extra = {}, auth = true, expectedUserId) {
  const headers = {
    "Content-Type": "application/json",
    "X-App-Version": APP_VERSION,
    "X-App-Build": APP_BUILD,
    "X-Platform": Platform.OS,
    ...extra,
  };

  if (auth) {
    const accessToken = await getAccessToken(expectedUserId);
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
  }
  return headers;
}

async function parseApiResponse(res) {
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const detail = json?.detail || json?.message || text || `HTTP ${res.status}`;
    const err = new Error(String(detail));
    err.status = res.status;
    err.body = json ?? text;
    throw err;
  }

  return json;
}

function resolveApiUrl(pathOrUrl, baseUrl = API_BASE_URL) {
  const raw = typeof pathOrUrl === "string" ? pathOrUrl : String(pathOrUrl || "");
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith("/")) return `${baseUrl}${raw}`;
  return `${baseUrl}/${raw}`;
}

function createFetchSignal({ signal, timeoutMs }) {
  const hasAbortController = typeof AbortController !== "undefined";
  const hasExternalSignal = !!signal;
  const effectiveTimeoutMs =
    Number.isFinite(Number(timeoutMs)) && Number(timeoutMs) > 0
      ? Number(timeoutMs)
      : 0;

  if (!hasAbortController) {
    return {
      signal,
      didTimeoutRef: { current: false },
      cleanup: () => {},
    };
  }

  if (!hasExternalSignal && !effectiveTimeoutMs) {
    return {
      signal: undefined,
      didTimeoutRef: { current: false },
      cleanup: () => {},
    };
  }

  const controller = new AbortController();
  const didTimeoutRef = { current: false };

  const abortFromExternal = () => {
    try {
      controller.abort();
    } catch {
      // noop
    }
  };

  if (hasExternalSignal) {
    if (signal.aborted) {
      abortFromExternal();
    } else if (typeof signal.addEventListener === "function") {
      signal.addEventListener("abort", abortFromExternal);
    }
  }

  let timerId = null;
  if (effectiveTimeoutMs) {
    timerId = setTimeout(() => {
      didTimeoutRef.current = true;
      try {
        controller.abort();
      } catch {
        // noop
      }
    }, effectiveTimeoutMs);
  }

  return {
    signal: controller.signal,
    didTimeoutRef,
    cleanup: () => {
      try {
        if (timerId) clearTimeout(timerId);
      } catch {
        // noop
      }
      try {
        if (hasExternalSignal && typeof signal?.removeEventListener === "function") {
          signal.removeEventListener("abort", abortFromExternal);
        }
      } catch {
        // noop
      }
    },
  };
}

export async function apiFetch(
  pathOrUrl,
  {
    method = "GET",
    auth = true,
    expectedUserId,
    headers = {},
    baseUrl = API_BASE_URL,
    signal,
    body,
    timeoutMs = DEFAULT_API_TIMEOUT_MS,
    ...fetchOpts
  } = {}
) {
  const mergedHeaders = await buildCompatHeaders(headers, auth, expectedUserId);
  const { signal: mergedSignal, didTimeoutRef, cleanup } = createFetchSignal({
    signal,
    timeoutMs,
  });

  try {
    if (mergedSignal?.aborted) {
      const abortError = new Error("Request was cancelled before sending");
      abortError.name = "AbortError";
      throw abortError;
    }
    return await fetch(resolveApiUrl(pathOrUrl, baseUrl), {
      method,
      headers: mergedHeaders,
      body,
      signal: mergedSignal,
      ...fetchOpts,
    });
  } catch (err) {
    if (didTimeoutRef.current) {
      const timeoutError = new Error(`Request timed out after ${Number(timeoutMs)}ms`);
      timeoutError.name = "TimeoutError";
      throw timeoutError;
    }
    throw err;
  } finally {
    cleanup();
  }
}

export async function apiJson(
  path,
  {
    method = "GET",
    body,
    auth = true,
    headers = {},
    baseUrl = API_BASE_URL,
    signal,
    timeoutMs = DEFAULT_API_TIMEOUT_MS,
    ...fetchOpts
  } = {}
) {
  try {
    const res = await apiFetch(path, {
      method,
      auth,
      headers,
      baseUrl,
      signal,
      timeoutMs,
      body: body === undefined ? undefined : JSON.stringify(body),
      ...fetchOpts,
    });
    return await parseApiResponse(res);
  } catch (err) {
    captureApiError(err, { path, method, baseUrl, timeoutMs });
    throw err;
  }
}

export function apiGet(path, opts = {}) {
  return apiJson(path, { ...opts, method: "GET" });
}

export function apiPost(path, body, opts = {}) {
  return apiJson(path, { ...opts, method: "POST", body });
}

export function apiPatch(path, body, opts = {}) {
  return apiJson(path, { ...opts, method: "PATCH", body });
}
