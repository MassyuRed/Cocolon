export const HEALTH_CONSENT_VERSION = "emlis-20261223-v2";
const endpoint = "/account/health-consent";

function validate(value, owner) {
  const grant = value?.decision === "granted";
  const pending = value?.decision === "pending";
  if (!owner || value?.user_id !== owner || value.version !== HEALTH_CONSENT_VERSION ||
      !["pending", "granted", "declined", "withdrawn"].includes(value.decision) ||
      value.health !== grant || value.overseas !== grant ||
      !Number.isSafeInteger(value.revision) || value.revision < 0 ||
      (pending ? value.recorded_at !== null :
        value.revision < 1 || typeof value.recorded_at !== "string" || !Number.isFinite(Date.parse(value.recorded_at)))) {
    throw new Error("Invalid consent response");
  }
  return value;
}

export function createHealthConsentClient(apiJson) {
  return {
    async read({ expectedUserId, signal }) {
      if (!expectedUserId || signal?.aborted) throw new Error("Inactive session");
      const value = await apiJson(endpoint, { method: "GET", expectedUserId, signal, cache: "no-store" });
      return validate(value, expectedUserId);
    },
    async save({ expectedUserId, signal }, previous, decision, health, overseas) {
      validate(previous, expectedUserId);
      const grant = decision === "granted";
      const allowed = previous.decision === "granted" ? decision === "withdrawn" : grant;
      if (signal?.aborted || !allowed || health !== grant || overseas !== grant) {
        throw new Error("Invalid consent change");
      }
      const body = { version: HEALTH_CONSENT_VERSION, decision, health, overseas, expected_revision: previous.revision };
      if (grant) body.form_version = "checks-20261226-v1";
      const result = validate(await apiJson(endpoint, { method: "PUT", expectedUserId, signal, body }), expectedUserId);
      if (result.decision !== decision || result.revision !== previous.revision + 1) {
        throw new Error("Consent change was not confirmed");
      }
      return result;
    },
  };
}
