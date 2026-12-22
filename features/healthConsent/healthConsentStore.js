import { supabase } from "../../lib/supabase";
import { createHealthConsentClient, HEALTH_CONSENT_VERSION } from "./healthConsentClient";

// Both reads and changes run in the current Supabase session. The RPC checks
// auth.uid() against p_expected_user_id as well, including during token refresh.
async function rpc({ method, expectedUserId, body }, signal) {
  const { data: auth, error: authError } = await supabase.auth.getSession();
  if (signal.aborted || authError || !auth?.session?.access_token ||
      auth.session.user?.id !== expectedUserId) throw new Error("Inactive consent session");
  const { data, error } = await supabase.rpc("emlis_my_health_consent", {
    p_version: HEALTH_CONSENT_VERSION,
    p_change: method === "PUT" ? body : null,
    p_expected_user_id: expectedUserId,
  }).abortSignal(signal);
  if (signal.aborted || error) throw new Error("Consent request failed");
  return data;
}

// Bound token lookup and network I/O together. A timed-out write is ambiguous:
// callers re-read the authoritative state instead of retrying a change blindly.
async function request(_path, options) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const { signal } = options;
  if (signal?.aborted) throw new Error("Inactive consent session");
  signal?.addEventListener("abort", cancel);
  const timeout = setTimeout(cancel, 15000);
  try {
    const cancelled = new Promise((_, reject) => controller.signal.addEventListener("abort",
      () => reject(new Error("Consent request interrupted")), { once: true }));
    return await Promise.race([cancelled, rpc(options, controller.signal)]);
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", cancel);
  }
}

export const healthConsentClient = createHealthConsentClient(request);
