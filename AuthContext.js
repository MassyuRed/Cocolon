import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState, Linking, Platform } from "react-native";
import { createPasswordVerificationClient, supabase } from "./lib/supabase";
import { requestOwnerPasswordChange } from "./lib/apiClient";
import {
  clearAccountProfilePushToken,
  ensureAccountProfile,
} from "./lib/api/account/profileApi";

const AuthContext = createContext(null);

const DISPLAY_NAME_MAX_LENGTH = 15;
const NATIVE_SIGNUP_REDIRECT = "cocolon://auth-callback";
const WEB_SIGNUP_REDIRECT = "https://emlis.app/auth/confirm";
const NATIVE_PASSWORD_RESET_REDIRECT = "cocolon://reset-password";
const WEB_PASSWORD_RESET_REDIRECT = "https://emlis.app/auth/reset";
const EXPIRED_RECOVERY_LINK = "再設定リンクを確認できませんでした。ログイン画面から新しいリンクを発行してください。";
let autoRefreshTransition = Promise.resolve();

function signupRedirectUrl() {
  return process.env.EXPO_PUBLIC_SIGNUP_REDIRECT_URL ||
    process.env.SIGNUP_REDIRECT_URL || WEB_SIGNUP_REDIRECT;
}

function passwordResetRedirectUrl() {
  return process.env.EXPO_PUBLIC_PASSWORD_RESET_REDIRECT_URL ||
    process.env.PASSWORD_RESET_REDIRECT_URL || WEB_PASSWORD_RESET_REDIRECT;
}

function authLinkDestination(url) {
  return String(url || "").split(/[?#]/, 1)[0].replace(/\/$/, "");
}

function normalizeDisplayName(value) {
  return String(value || "").trim();
}

function coerceStoredDisplayName(value) {
  const normalized = normalizeDisplayName(value);
  if (!normalized) return "ユーザー";
  return normalized.slice(0, DISPLAY_NAME_MAX_LENGTH);
}

// URL の ?query と #hash の両方から params を拾う
function parseUrlParams(url) {
  const params = new URLSearchParams();

  if (!url || typeof url !== "string") return {};

  // query
  const qIndex = url.indexOf("?");
  if (qIndex >= 0) {
    const queryPart = url.slice(qIndex + 1, url.includes("#") ? url.indexOf("#") : undefined);
    const qp = new URLSearchParams(queryPart);
    for (const [k, v] of qp.entries()) params.set(k, v);
  }

  // hash
  const hIndex = url.indexOf("#");
  if (hIndex >= 0) {
    const hashPart = url.slice(hIndex + 1);
    const hp = new URLSearchParams(hashPart);
    for (const [k, v] of hp.entries()) params.set(k, v);
  }

  return Object.fromEntries(params.entries());
}

export function AuthProvider({ children, initialSceneURL }) {
  const [session, setSession] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // パスワード再設定リンクから起動したとき、ログイン済みでも Auth 画面に留めるためのフラグ
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [checkingRecoveryLink, setCheckingRecoveryLink] = useState(false);
  const recoveryCancellationInFlight = useRef(false);

  // profiles の ensure（メール確認フローでも必ず1行作る）
  const ensuredProfileUserIdRef = useRef(null);
  const authOwnerUserIdRef = useRef(null);
  const authOwnerGenerationRef = useRef(0);
  const profileRequestAbortRef = useRef(null);
  const startupSessionCheckRef = useRef(null);
  const creatingSessionRef = useRef(0);
  const [authOwnerGeneration, setAuthOwnerGeneration] = useState(0);
  const [ownDisplayName, setOwnDisplayName] = useState(null);
  const rememberOwnDisplayName = useRef((userId, generation, value, initial = false) => {
    if (!userId || authOwnerUserIdRef.current !== userId
        || authOwnerGenerationRef.current !== generation || typeof value !== "string") return;
    const name = value.trim();
    setOwnDisplayName(current => {
      if (current?.userId === userId && current.generation === generation
          && (initial || current.name === name)) return current;
      return { userId, generation, name };
    });
  }).current;

  const validateStartupSession = useRef(async ({ expectedUserId, ownerGeneration, signal }) => {
    const ownerIsCurrent = () => !signal.aborted && !!expectedUserId &&
      authOwnerUserIdRef.current === expectedUserId &&
      authOwnerGenerationRef.current === ownerGeneration;
    if (!ownerIsCurrent() || creatingSessionRef.current) return false;

    // The SDK validates the stored session under its lock and emits SIGNED_OUT
    // if Supabase confirms the session no longer exists.
    const check = startupSessionCheckRef.current ?? supabase.auth.getUser();
    startupSessionCheckRef.current = check;
    try {
      const { data, error } = await check;
      return ownerIsCurrent() && !error && data?.user?.id === expectedUserId;
    } finally {
      if (startupSessionCheckRef.current === check) startupSessionCheckRef.current = null;
    }
  }).current;

  const withNewSession = useRef(async (createSession) => {
    creatingSessionRef.current += 1;
    try {
      // Password and OTP sign-in can write a new session outside the SDK lock.
      await startupSessionCheckRef.current?.catch(() => {});
      return await createSession();
    } finally {
      creatingSessionRef.current -= 1;
    }
  }).current;


  const clearAuthError = () => setAuthError("");

  useEffect(() => {
    let foreground;
    const syncAutoRefresh = (state) => {
      const nextForeground = state === "active";
      if (nextForeground === foreground) return;
      foreground = nextForeground;

      // The shared client may start its own ticker during initialization.
      // Order asynchronous start/stop calls across rapid transitions and remounts.
      autoRefreshTransition = autoRefreshTransition.then(async () => {
        await supabase.auth.initialize();
        if (nextForeground !== foreground) return;
        if (nextForeground) await supabase.auth.startAutoRefresh();
        else await supabase.auth.stopAutoRefresh();
      }).catch(() => {});
    };

    const subscription = AppState.addEventListener("change", syncAutoRefresh);
    syncAutoRefresh(AppState.currentState);
    return () => {
      subscription.remove();
      syncAutoRefresh("background");
    };
  }, []);

  // 初期セッション取得 & 以降の変化を監視
  useEffect(() => {
    let mounted = true;
    let authStateChanged = false;

    (async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!mounted || authStateChanged) return;
        if (error) throw error;
        authOwnerUserIdRef.current = data?.session?.user?.id || null;
        setSession(data?.session ?? null);
      } catch (error) {
        if (!mounted || authStateChanged) return;
        setAuthError("ログイン情報を取得できませんでした。もう一度ログインしてください。");
      } finally {
        if (mounted) setInitializing(false);
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;
      authStateChanged = true;
      const nextUserId = newSession?.user?.id || null;
      if (authOwnerUserIdRef.current !== nextUserId) {
        authOwnerUserIdRef.current = nextUserId;
        profileRequestAbortRef.current?.abort();
        profileRequestAbortRef.current = null;
        ensuredProfileUserIdRef.current = null;
        authOwnerGenerationRef.current += 1;
        setAuthOwnerGeneration(authOwnerGenerationRef.current);
        setOwnDisplayName(null);
      }
      setSession(newSession ?? null);
      setInitializing(false);
      if (event === "SIGNED_OUT") {
        setRecoveryMode(false);
      }
    });

    return () => {
      mounted = false;
      profileRequestAbortRef.current?.abort();
      profileRequestAbortRef.current = null;
      subscription.unsubscribe();
    };
  }, []);

  // ログイン/認証完了後に profiles を必ず用意する（confirm email で signUp 直後に session が無いケース対策）
  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) {
      ensuredProfileUserIdRef.current = null;
      return;
    }
    if (ensuredProfileUserIdRef.current === userId) return;
    ensuredProfileUserIdRef.current = userId;
    const controller = new AbortController();
    profileRequestAbortRef.current = controller;

    const displayName = coerceStoredDisplayName(
      session?.user?.user_metadata?.display_name ||
        session?.user?.user_metadata?.displayName ||
        "ユーザー"
    );

    (async () => {
      try {
        const profile = await ensureAccountProfile({
          displayName,
          pushPlatform: Platform?.OS || null,
          expectedUserId: userId,
          signal: controller.signal,
        });
        if (!controller.signal.aborted && profile?.user_id === userId) {
          rememberOwnDisplayName(userId, authOwnerGeneration, profile.display_name, true);
        }
      } catch (e) {
        console.warn("profiles ensure exception:", e);
      }
    })();

    return () => {
      controller.abort();
      if (profileRequestAbortRef.current === controller) profileRequestAbortRef.current = null;
      if (ensuredProfileUserIdRef.current === userId) ensuredProfileUserIdRef.current = null;
    };
  }, [session?.user?.id, authOwnerGeneration, rememberOwnDisplayName]);


  // Deep Link（Auth callback: signup / magiclink / recovery）を拾う
  useEffect(() => {
    let mounted = true;
    let checkingReset = false;

    const handleUrl = async (url) => {
      let isPasswordReset = false;
      let ownsResetCheck = false;
      try {
        const destination = authLinkDestination(url);
        if (!destination) return;
        isPasswordReset = [NATIVE_PASSWORD_RESET_REDIRECT, WEB_PASSWORD_RESET_REDIRECT, passwordResetRedirectUrl()]
          .some(redirect => authLinkDestination(redirect) === destination);
        const isSignup = destination === NATIVE_SIGNUP_REDIRECT || destination === authLinkDestination(signupRedirectUrl());
        if (!isPasswordReset && !isSignup) return;
        const p = parseUrlParams(url);
        const type = String(p.type || "").toLowerCase();

        // Supabase の Auth callback（signup / magiclink / recovery など）を処理する
        // - recovery: パスワード再設定 → recoveryMode = true（AuthScreen に留める）
        // - それ以外: 通常ログイン扱い → recoveryMode = false
        const hasAnyToken =
          !!p.code ||
          (!!p.access_token && !!p.refresh_token) ||
          !!p.token_hash ||
          !!p.token;

        if (!hasAnyToken) {
          if (isPasswordReset && (p.error || p.error_code || p.error_description) && mounted) setAuthError(EXPIRED_RECOVERY_LINK);
          return;
        }

        if (isPasswordReset || type === "recovery") {
          if (checkingReset) return;
          ownsResetCheck = true;
          checkingReset = true;
          setCheckingRecoveryLink(true);
        }

        // Supabase のフローに合わせて、code / access_token / token_hash のどれでも対応
        await withNewSession(async () => {
          if (!mounted) return;
          let result;
          if (p.code) {
            result = await supabase.auth.exchangeCodeForSession(p.code);
          } else if (p.access_token && p.refresh_token) {
            result = await supabase.auth.setSession({
              access_token: p.access_token,
              refresh_token: p.refresh_token,
            });
          } else {
            result = await supabase.auth.verifyOtp({
              type: type || "recovery",
              token_hash: p.token_hash || p.token,
            });
          }
          if (result.error) throw result.error;
        });

        if (!mounted) return;
        setRecoveryMode(isPasswordReset || type === "recovery");
      } catch (e) {
        if (!mounted) return;
        setAuthError(isPasswordReset || ownsResetCheck ? EXPIRED_RECOVERY_LINK
          : "認証リンクを確認できませんでした。メールを確認して、もう一度お試しください。");
      } finally {
        if (ownsResetCheck) {
          checkingReset = false;
          if (mounted) setCheckingRecoveryLink(false);
        }
      }
    };

    // cold start
    (async () => {
      try {
        const initialUrl = initialSceneURL || await Linking.getInitialURL();
        if (initialUrl) {
          await handleUrl(initialUrl);
        }
      } catch (e) {
        // ignore
      }
    })();

    // runtime
    const sub = Linking.addEventListener?.("url", ({ url }) => {
      handleUrl(url);
    });

    return () => {
      mounted = false;
      // RN のバージョン差分対応
      if (sub && typeof sub.remove === "function") sub.remove();
      // 旧API向け
      if (Linking.removeEventListener) {
        try {
          Linking.removeEventListener("url", handleUrl);
        } catch {
          // ignore
        }
      }
    };
  }, [initialSceneURL, withNewSession]);

  const signUp = async ({ email, password, displayName }) => {
    setAuthError("");
    setAuthLoading(true);
    try {
      const nextDisplayName = normalizeDisplayName(displayName) || "ユーザー";
      if (nextDisplayName.length > DISPLAY_NAME_MAX_LENGTH) {
        throw new Error(`ユーザー名は${DISPLAY_NAME_MAX_LENGTH}文字以内で入力してください。`);
      }

      const emailRedirectTo = signupRedirectUrl();

      const { data, error } = await withNewSession(() => supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: nextDisplayName },
          emailRedirectTo,
          // 旧バージョン互換（supabase-js v1 系）
          redirectTo: emailRedirectTo,
        },
      }));

      if (error) {
        console.error("signUp error:", error);
        throw error;
      }

      const user = data.user;
      const signupSession = data.session;

      // メール確認が有効だと session が null の場合もあるので、その場合はメッセージだけ返す
      if (!user || !signupSession) {
        return {
          needsConfirmation: true,
          message:
            "サインアップしました。メールを確認して本登録を完了してください。",
        };
      }

      // profile 行の ensure と初期表示名/端末情報の保存は backend API 経由に統一する
      try {
        await ensureAccountProfile({
          displayName: nextDisplayName,
          pushPlatform: Platform?.OS || null,
          accessToken: signupSession?.access_token || null,
          expectedUserId: user.id,
        });
      } catch (profileError) {
        console.error("account/profile/me ensure error:", profileError);
        throw profileError;
      }

      return { needsConfirmation: false };
    } catch (e) {
      setAuthError(e.message ?? String(e));
      throw e;
    } finally {
      setAuthLoading(false);
    }
  };

  const signIn = async ({ email, password }) => {
    setAuthError("");
    setAuthLoading(true);
    try {
      const { data, error } = await withNewSession(() => supabase.auth.signInWithPassword({
        email,
        password,
      }));
      if (error) {
        console.error("signIn error:", error);

        // Supabase の「Confirm email」が有効な場合、確認前ログインはできない
        const msg = String(error?.message || "");
        if (msg.toLowerCase().includes("email not confirmed")) {
          throw new Error(
            "メールアドレスが確認されていません。受信箱の確認メールを開いて認証を完了してからログインしてください。"
          );
        }

        throw error;
      }
      // session の更新は onAuthStateChange が処理してくれる
      return data;
    } catch (e) {
      setAuthError(e.message ?? String(e));
      throw e;
    } finally {
      setAuthLoading(false);
    }
  };

  const signOut = async (options = {}) => {
    const { skipPushTokenClear = false, rethrow = false, expectedUserId = null } = options || {};

    const currentUserId = expectedUserId || session?.user?.id;
    const startingOwnerGeneration = authOwnerGenerationRef.current;
    const ownerIsCurrent = () => authOwnerGenerationRef.current === startingOwnerGeneration &&
      (!currentUserId || authOwnerUserIdRef.current === currentUserId);
    if (!ownerIsCurrent()) return;
    setAuthError("");
    setAuthLoading(true);
    try {
      if (currentUserId && !skipPushTokenClear) {
        try {
          await clearAccountProfilePushToken({
            pushPlatform: Platform?.OS || null,
            expectedUserId: currentUserId,
          });
        } catch (clearErr) {
          console.warn("profiles push_token clear exception:", clearErr);
        }
      }

      if (!ownerIsCurrent()) return;
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
    } catch (e) {
      if (!ownerIsCurrent()) return;
      setAuthError(e.message ?? String(e));
      if (rethrow) throw e;
    } finally {
      setAuthLoading(false);
    }
  };


  // 確認メールを再送（Confirm email が有効なとき用）
  const resendSignupConfirmationEmail = async ({ email }) => {
    setAuthError("");
    setAuthLoading(true);
    try {
      if (!supabase?.auth?.resend) {
        throw new Error(
          "確認メールの再送機能が利用できません（supabase-js のバージョンをご確認ください）。"
        );
      }

      const emailRedirectTo = signupRedirectUrl();

      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo,
          // 旧バージョン互換（supabase-js v1 系）
          redirectTo: emailRedirectTo,
        },
      });

      if (error) throw error;
      return { ok: true };
    } catch (e) {
      setAuthError(e.message ?? String(e));
      throw e;
    } finally {
      setAuthLoading(false);
    }
  };

  // ===== パスワードリセット（忘れた場合） =====

  // 送信先：Supabase が「パスワード再設定リンク」をメール送信してくれる
  const sendPasswordResetEmail = async ({ email }) => {
    setAuthError("");
    setAuthLoading(true);
    try {
      const redirectTo = passwordResetRedirectUrl();

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
      });

      if (error) throw error;
      return { ok: true };
    } catch (e) {
      setAuthError(e.message ?? String(e));
      throw e;
    } finally {
      setAuthLoading(false);
    }
  };

  // メールのリンク（type=recovery）から起動した状態で、新しいパスワードを確定
  const completePasswordRecovery = async ({ newPassword }) => {
    setAuthError("");
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;

      // 更新完了 → 通常モードへ
      setRecoveryMode(false);
      return { ok: true };
    } catch (e) {
      setAuthError(e.message ?? String(e));
      throw e;
    } finally {
      setAuthLoading(false);
    }
  };

  const changePassword = async ({ currentPassword, newPassword, nonce, requestCode, expectedUserId, signal }) => {
    const ownerIsCurrent = () => !signal.aborted && !recoveryMode
      && !!expectedUserId && authOwnerUserIdRef.current === expectedUserId
      && authOwnerGenerationRef.current === authOwnerGeneration;
    const requireCurrentOwner = () => {
      if (!ownerIsCurrent()) throw Object.assign(new Error("Account changed"), { code: "account_changed" });
    };
    requireCurrentOwner();
    const { data, error } = await supabase.auth.getSession();
    requireCurrentOwner();
    const current = data?.session;
    if (error || !current?.access_token || current.user?.id !== expectedUserId) {
      throw Object.assign(new Error("Session unavailable"), { code: "account_changed" });
    }
    if (requestCode) {
      await requestOwnerPasswordChange(current.access_token, signal);
      requireCurrentOwner();
      return;
    }
    if (!current.user.email) throw Object.assign(new Error("Email unavailable"), { code: "email_unavailable" });

    // Use an isolated verification session. A wrong password or an owner switch
    // cannot replace the session in the rest of the app.
    const verification = createPasswordVerificationClient();
    const verified = await verification.auth.signInWithPassword({ email: current.user.email, password: currentPassword });
    try {
      if (verified.error) throw verified.error;
      if (verified.data?.user?.id !== expectedUserId) {
        throw Object.assign(new Error("Account changed"), { code: "account_changed" });
      }
      requireCurrentOwner();
      const updated = await requestOwnerPasswordChange(current.access_token, signal, {
        password: newPassword,
        current_password: currentPassword,
        ...(nonce ? { nonce } : {}),
      });
      requireCurrentOwner();
      if (updated?.id !== expectedUserId) throw new Error("Password change result unavailable");
    } finally {
      if (verified.data?.session) verification.auth.signOut({ scope: "local" }).catch(() => {});
    }
  };

  const cancelRecoveryMode = async () => {
    if (!recoveryMode || authLoading || recoveryCancellationInFlight.current) return false;
    const recoveryOwner = session?.user?.id || null;
    const recoveryOwnerIsCurrent = () => authOwnerUserIdRef.current === recoveryOwner
      && authOwnerGenerationRef.current === authOwnerGeneration;
    if (!recoveryOwnerIsCurrent()) return false;
    if (!recoveryOwner) {
      setRecoveryMode(false);
      return true;
    }

    recoveryCancellationInFlight.current = true;
    setAuthError("");
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
    } catch {
      if (recoveryOwnerIsCurrent()) {
        setAuthError("ログイン画面に戻れませんでした。通信状況を確認してもう一度お試しください。");
      }
    } finally {
      recoveryCancellationInFlight.current = false;
      setAuthLoading(false);
    }
    // SIGNED_OUT reflects the local session, even if remote revocation failed.
    return authOwnerUserIdRef.current === null;
  };

  const screenReadCache = useMemo(() => ({ ownProfile: null, noticeHistory: null }),
    [session?.user?.id, authOwnerGeneration]);
  const value = useMemo(
    () => ({
      session,
      authOwnerGeneration,
      user: session?.user ?? null,
      accountDisplayName: ownDisplayName?.userId === session?.user?.id
        && ownDisplayName?.generation === authOwnerGeneration ? ownDisplayName.name : "",
      rememberOwnDisplayName,
      screenReadCache,
      initializing,
      authLoading,
      authError,
      recoveryMode,
      checkingRecoveryLink,
      validateStartupSession,

      clearAuthError,

      signUp,
      signIn,
      signOut,
      resendSignupConfirmationEmail,

      sendPasswordResetEmail,
      completePasswordRecovery,
      cancelRecoveryMode,
      changePassword,
    }),
    [
      session,
      authOwnerGeneration,
      ownDisplayName,
      rememberOwnDisplayName,
      screenReadCache,
      initializing,
      authLoading,
      authError,
      recoveryMode,
      checkingRecoveryLink,
      validateStartupSession,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
