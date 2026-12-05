import { apiGet, apiPost } from "./apiClient";

export function getSubscriptionBootstrap(opts = {}) {
  return apiGet("/subscription/bootstrap", { ...opts, auth: false });
}

export function getSubscriptionTestCheckout({ expectedUserId, signal }) {
  return apiGet("/subscription/test-checkout", { auth: true, expectedUserId: expectedUserId ?? null, signal });
}

export function getSubscriptionMe(opts = {}) {
  return apiGet("/subscription/me", opts);
}

export function postSubscriptionUpdate(payload, opts = {}) {
  return apiPost("/subscription/update", payload || {}, opts);
}

export function postSubscriptionDowngradeToFree(opts = {}) {
  return apiPost("/subscription/downgrade-to-free", {}, opts);
}
