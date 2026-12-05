export function createSupabaseLogoutFetch(supabaseUrl, fetchRequest = fetch) {
  const localLogoutUrl = `${supabaseUrl}/auth/v1/logout?scope=local`;
  return async (input, options) => {
    const response = await fetchRequest(input, options);
    if (input !== localLogoutUrl || options?.method !== "POST" || response.status !== 403) {
      return response;
    }

    const body = await response.clone().json().catch(() => null);
    if (body?.code !== "session_not_found" && body?.error_code !== "session_not_found") {
      return response;
    }

    // auth-js 2.71.1 stops before removing local credentials for this error.
    // The server already removed this session. Finish via the SDK's sign-out path.
    return new Response(null, { status: 204 });
  };
}
