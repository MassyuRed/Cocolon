import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import CocolonBackButton from "../components/CocolonBackButton";
import { useTheme } from "../theme/ThemeContext";
import { SUBSCRIPTION_THEME_IDS } from "../theme/subscriptionThemes";
import { useSubscription } from "../SubscriptionContext";
import { useAuth } from "../AuthContext";
import { useAppRuntime } from "../AppRuntimeContext";
import { useOwnerRequestScope } from "../hooks/useOwnerRequestScope";
import { PREMIUM_UI_ENABLED } from "../lib/subscriptionUiAvailability";
import { getSubscriptionTestCheckout } from "../lib/subscriptionApi";
import { makeUiTokens } from "../ui/uiTokens";
import { applyTypographyTokens } from "../ui/applyTypographyTokens";
import {
  PURCHASE_ALREADY_CLAIMED_MESSAGE,
  ensureIapConnection,
  requestSubscriptionForPlan,
  restoreAvailablePurchases,
  syncPurchaseToSubscriptionTier,
} from "../lib/iap/iapService";
import {
  getPurchaseSku,
  getRecognizedSkusForPlan,
  resolveSubscriptionLinks,
  getSubscriptionPlanConfig,
  getSubscriptionPolicy,
} from "../lib/iap/iapRuntimeCatalog";
import { SUBSCRIPTION_PUBLIC_CONFIG_AUDIT } from "../lib/iap/iapConfig";
import { supabase } from "../lib/supabase";

const IOS_MANAGE_SUBSCRIPTIONS_URL =
  "https://apps.apple.com/account/subscriptions";

const SUB_TIER_LABEL = {
  free: "Freeプラン",
  plus: "Plusプラン",
  premium: "Premiumプラン",
};

const SHOW_IAP_DEBUG_DETAILS = false;

const SUBSCRIPTION_NOTICE_LINES = Object.freeze([
  "有料プランは月額課金です。ご購入後は各ストアの規約に基づいて自動更新されます。",
  "料金はご利用の App Store / Google Play アカウントに請求されます。",
  "解約は各ストアのサブスクリプション管理画面から行えます。",
  "アプリを削除しただけではサブスクリプションは解約されません。",
  "解約後も、有効期間が終了するまでは対象プランの機能をご利用いただけます。",
]);

const PLUS_PLAN_DETAILS = [
  {
    title: "Emlisからの返事",
    description: "今回の記録と、それに関係する過去の記録を踏まえて返事が届きます。確認したいことがあるときは、記録1件につき最大1問が届きます。答えずに進むこともできます。",
  },
  {
    title: "わたしを知る問い",
    description: "気になるテーマを選んで問いを受け取り、回答をあとから見返せます。",
  },
  {
    title: "わたしマップ",
    description: "記録をもとに自分の選び方を振り返り、現在のマップと保存済みの月次マップを全期間見比べられます。マップの本文と図をPDFに保存できます。",
  },
  {
    title: "ピース",
    description: "ピースの画像化は無制限です。配色や背景の柄、書体、文字の大きさや揃え方、ロゴの表示を選び、画像を保存・共有できます。",
  },
  {
    title: "アプリのカラーテーマ",
    description: `アプリ全体に使える専用のカラーテーマ${SUBSCRIPTION_THEME_IDS.length}種類を選べます。`,
  },
];

function normalizeSubscriptionTier(raw) {
  const t = String(raw || "").trim().toLowerCase();
  if (t === "plus" || t === "premium" || t === "free") return t;
  return "free";
}

function buildManageSubscriptionUrl(productId, policy = {}, store = Platform.OS) {
  if (store === "ios") {
    return String(policy?.ios_manage_url || IOS_MANAGE_SUBSCRIPTIONS_URL).trim();
  }

  const mode = String(policy?.android_manage_mode || "specific_subscription").trim();
  const packageName = String(policy?.android_package_name || "").trim();
  const sku = String(productId || "").trim();
  if (mode === "specific_subscription" && packageName && sku) {
    return `https://play.google.com/store/account/subscriptions?sku=${encodeURIComponent(
      sku
    )}&package=${encodeURIComponent(packageName)}`;
  }

  return "https://play.google.com/store/account/subscriptions";
}

function formatExpiresAtLabel(raw) {
  const value = String(raw || "").trim();
  if (!value) return "";
  try {
    const dt = new Date(value);
    if (Number.isNaN(dt.getTime())) return "";
    return new Intl.DateTimeFormat("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(dt);
  } catch {
    return "";
  }
}

function buildIapErrorMessage(err) {
  if (!err) return "お申し込みを完了できませんでした。時間をおいてもう一度お試しください。";

  const code = String(err?.code || "");
  const apiCode = String(err?.apiCode || "");
  const msg = String(err?.message || err);

  if (
    /E_USER_CANCELLED/i.test(code) ||
    /USER_CANCELLED/i.test(code) ||
    /cancel/i.test(msg)
  ) {
    return "お申し込みをキャンセルしました。";
  }
  if (/E_PRODUCT_NOT_FETCHED/i.test(code)) {
    return "ストアからプラン情報を取得できませんでした。時間をおいて、もう一度お試しください。";
  }
  if (/E_ANDROID_SUBSCRIPTION_CHANGE_FALLBACK/i.test(code)) {
    return "現在のPlusプランからPremiumプランへの変更は、Google Play のサブスクリプション管理からお手続きください。";
  }
  if (/E_ITEM_UNAVAILABLE/i.test(code)) {
    return "このプランは現在お申し込みいただけません。";
  }
  if (/E_NETWORK/i.test(code) || /network/i.test(msg)) {
    return "通信環境をご確認のうえ、もう一度お試しください。";
  }
  if (/E_SERVICE_ERROR/i.test(code) || /service/i.test(msg)) {
    return "ただいまお申し込みページを開けませんでした。時間をおいてお試しください。";
  }

  if (apiCode === "purchase_already_claimed") {
    return PURCHASE_ALREADY_CLAIMED_MESSAGE;
  }
  if (apiCode === "subscription_pending") {
    return "購入手続きは開始されていますが、ストア側でまだ確定していません。確定後にもう一度お試しください。";
  }
  if (apiCode === "subscription_account_hold") {
    return "サブスクリプションが支払い保留中です。ストアのお支払い設定をご確認ください。";
  }
  if (apiCode === "subscription_revoked") {
    return "このサブスクリプションは取り消されています。";
  }
  if (apiCode === "subscription_inactive") {
    return "このサブスクリプションは現在有効ではありません。";
  }
  if (apiCode === "verification_unavailable") {
    return "ただいま購入確認サーバーへ接続できません。時間をおいて再度お試しください。";
  }
  if (apiCode === "verification_failed") {
    return "ストアの購入確認に失敗しました。時間をおいてもう一度お試しください。";
  }

  return "お申し込みを完了できませんでした。時間をおいてもう一度お試しください。";
}

function buildIapDebugMessage(err) {
  if (!err) return "";

  const parts = [];
  const code = String(err?.code || "").trim();
  const apiCode = String(err?.apiCode || "").trim();
  const responseCode = String(err?.responseCode || "").trim();
  const message = String(err?.message || "").trim();
  const debug = err?.debugInfo && typeof err.debugInfo === "object" ? err.debugInfo : {};

  if (code) parts.push(`code=${code}`);
  if (apiCode) parts.push(`apiCode=${apiCode}`);
  if (responseCode) parts.push(`responseCode=${responseCode}`);
  if (debug?.platform) parts.push(`platform=${debug.platform}`);
  if (debug?.plan) parts.push(`plan=${debug.plan}`);
  if (debug?.targetSku) parts.push(`sku=${debug.targetSku}`);
  if (Array.isArray(debug?.productIds)) {
    parts.push(`fetchedProducts=${debug.productIds.length ? debug.productIds.join(",") : "<none>"}`);
  }
  if (Array.isArray(debug?.knownSkus) && debug.knownSkus.length) {
    parts.push(`knownSkus=${debug.knownSkus.join(",")}`);
  }
  if (Array.isArray(debug?.lookupSkusPrimary) && debug.lookupSkusPrimary.length) {
    parts.push(`lookupPrimary=${debug.lookupSkusPrimary.join(",")}`);
  }
  if (Array.isArray(debug?.lookupSkusFallback) && debug.lookupSkusFallback.length) {
    parts.push(`lookupFallback=${debug.lookupSkusFallback.join(",")}`);
  }
  if (message) parts.push(`message=${message}`);

  const attempts = Array.isArray(debug?.lookupAttempts) ? debug.lookupAttempts : [];
  attempts.slice(0, 3).forEach((attempt, idx) => {
    const shape = String(attempt?.shape || "").trim() || `attempt${idx + 1}`;
    const ok = attempt?.ok ? "ok" : "ng";
    const ids = Array.isArray(attempt?.productIds) ? attempt.productIds.join(",") : "";
    const errMsg = String(attempt?.error?.message || attempt?.error?.code || "").trim();
    parts.push(`${shape}=${ok}${ids ? `:${ids}` : ""}${errMsg ? `:${errMsg}` : ""}`);
  });

  const fallbackErrors = Array.isArray(debug?.fallbackErrors) ? debug.fallbackErrors : [];
  fallbackErrors.slice(0, 2).forEach((item, idx) => {
    const fCode = String(item?.code || "").trim();
    const fMsg = String(item?.message || "").trim();
    parts.push(`fallback${idx + 1}=${fCode || "<no_code>"}${fMsg ? `:${fMsg}` : ""}`);
  });

  const text = parts.filter(Boolean).join("\n");
  if (!text) return "";
  return text.length > 1400 ? `${text.slice(0, 1400)}…` : text;
}

function buildIapFailureAlertMessage(err) {
  const userMessage = buildIapErrorMessage(err);
  const debugMessage = buildIapDebugMessage(err);

  if (debugMessage && __DEV__) {
    console.warn("[SubscriptionSelectScreen/IAPDebug]\n" + debugMessage);
  }

  if (!SHOW_IAP_DEBUG_DETAILS || !debugMessage) {
    return userMessage;
  }

  return `${userMessage}\n\n---- 診断 ----\n${debugMessage}`;
}

function isAndroidPremiumManageFallbackError(err) {
  return (
    /E_ANDROID_SUBSCRIPTION_CHANGE_FALLBACK/i.test(String(err?.code || "")) ||
    err?.requiresManageSubscription === true
  );
}

function asStringArray(value, fallback = []) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean);
  }
  return fallback;
}

function asStringOrNull(value) {
  const v = String(value || "").trim();
  return v || null;
}

function canShowPlanText(value) {
  return PREMIUM_UI_ENABLED || !/premium|プレミアム/i.test(value);
}

function PlanCard({
  title,
  price,
  heading,
  subtitle,
  details,
  features = [],
  noteLines = [],
  isCurrent,
  recommended,
  onPress,
  ctaDisabled,
  ctaLoading,
  ctaTextOverride,
  styles,
  colors,
}) {
  return (
    <View style={[styles.planCard, isCurrent && styles.planCardCurrent]}>
      <View style={styles.planHeaderRow}>
        <View style={{ minWidth: 0 }}>
          <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <Text style={styles.planTitle}>{title}</Text>
            {recommended ? (
              <View style={styles.recommendBadge}>
                <Text style={styles.recommendBadgeText}>おすすめ</Text>
              </View>
            ) : null}
          </View>

          {price ? <Text style={styles.planPrice}>{price}</Text> : null}
          {heading ? <Text accessibilityRole="header" style={styles.planHeading}>{heading}</Text> : null}
          {subtitle ? <Text style={styles.planSubtitle}>{subtitle}</Text> : null}
        </View>

        {details}

        {isCurrent ? (
          <View style={styles.currentBadge}>
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={colors.ON_SURFACE_TONAL}
            />
            <Text style={styles.currentBadgeText}>現在</Text>
          </View>
        ) : null}
      </View>

      {features.length > 0 ? (
        <View style={{ marginTop: 10 }}>
          {features.map((t, idx) => (
            <Text key={String(idx)} style={styles.planFeature}>
              ・{t}
            </Text>
          ))}
        </View>
      ) : null}

      {Array.isArray(noteLines) && noteLines.length > 0 ? (
        <View style={{ marginTop: 8 }}>
          {noteLines.map((t, idx) => (
            <Text key={`note-${idx}`} style={styles.planNote}>
              {t}
            </Text>
          ))}
        </View>
      ) : null}

      {(() => {
        const disabled = !!isCurrent || !!ctaDisabled || !!ctaLoading;
        return (
          <TouchableOpacity
            style={[styles.planCta, disabled && styles.planCtaDisabled]}
            onPress={onPress}
            activeOpacity={0.85}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{ disabled, busy: !!ctaLoading, selected: !!isCurrent }}
          >
            {ctaLoading && !isCurrent ? (
              <ActivityIndicator
                size="small"
                color={disabled ? colors.TEXT_SUBTLE : colors.ACCENT_TEXT}
                style={{ marginRight: 8 }}
              />
            ) : (
              <Ionicons
                name="card-outline"
                size={18}
                color={disabled ? colors.TEXT_SUBTLE : colors.ACCENT_TEXT}
                style={{ marginRight: 6 }}
              />
            )}

            <Text
              style={[
                styles.planCtaText,
                disabled && styles.planCtaTextDisabled,
              ]}
            >
              {isCurrent
                ? "このプランを利用中"
                : ctaLoading
                ? "お手続き中…"
                : ctaTextOverride ?? "このプランを選ぶ"}
            </Text>
          </TouchableOpacity>
        );
      })()}
    </View>
  );
}

function PlusPlanDetails({ styles, colors }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View>
      <TouchableOpacity
        style={[styles.linkButton, styles.linkButtonFirst]}
        accessibilityRole="button"
        accessibilityLabel={expanded ? "プランの詳しい説明を閉じる" : "プランの詳しい説明を開く"}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((current) => !current)}
      >
        <Text style={styles.linkButtonText}>{expanded ? "詳細を閉じる" : "詳しく見る"}</Text>
        <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={18} color={colors.TEXT_SUBTLE} />
      </TouchableOpacity>
      {expanded ? (
        <View style={styles.planDetailsBody}>
          {PLUS_PLAN_DETAILS.map(({ title, description }) => (
            <View key={title}>
              <Text accessibilityRole="header" style={styles.planDetailTitle}>{title}</Text>
              <Text style={styles.planSubtitle}>{description}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export default function SubscriptionSelectScreen({ navigation, renderSettings }) {
  const embeddedInSettings = typeof renderSettings === "function";
  const { colors, themeName } = useTheme();
  const ui = useMemo(() => makeUiTokens(colors, themeName), [colors, themeName]);
  const styles = useMemo(() => createStyles(colors, ui), [colors, ui]);
  const isDark = themeName === "dark";
  const { isFeatureEnabled } = useAppRuntime();
  const runtimeSubscriptionSalesEnabled = isFeatureEnabled("subscription_sales_enabled", true);
  const { user, authOwnerGeneration } = useAuth();
  const { scope: restoreScope, isCurrent: isRestoreScopeCurrent } = useOwnerRequestScope(user?.id, authOwnerGeneration);

  const {
    tier: ctxTier,
    ownerId: subscriptionOwnerId,
    loading: ctxLoading,
    expiresAt,
    autoRenew,
    store,
    productId,
    canDowngradeToFree,
    downgradeToFree,
    refreshTier,
    refreshSubscriptionBootstrap,
    subscriptionBootstrap,
    subscriptionBootstrapLoading,
  } = useSubscription();
  const needsCurrentPlan = ctxTier === "unknown" || subscriptionOwnerId !== (user?.id || null);
  const tier = needsCurrentPlan ? "free" : normalizeSubscriptionTier(ctxTier);

  const [iapReady, setIapReady] = useState(false);
  const [purchaseBusyPlan, setPurchaseBusyPlan] = useState("");
  const [testCheckoutScope, setTestCheckoutScope] = useState(null);
  const testCheckoutRequest = useRef(null);
  const [restoreRequest, setRestoreRequest] = useState(null);
  const restoreLoading = restoreRequest === restoreScope;
  const [returningFromStore, setReturningFromStore] = useState(false);
  const [checkingStoreReturn, setCheckingStoreReturn] = useState(false);
  const loading = !!ctxLoading || needsCurrentPlan || checkingStoreReturn;

  const bootstrap = subscriptionBootstrap || {};
  const links = useMemo(() => resolveSubscriptionLinks(bootstrap.links), [bootstrap.links]);
  const policy = useMemo(
    () => ({
      ...(getSubscriptionPolicy() || {}),
      ...(bootstrap?.policy || {}),
    }),
    [bootstrap]
  );
  const plusPlan = useMemo(
    () => ({
      ...(getSubscriptionPlanConfig("plus") || {}),
      ...(bootstrap?.plans?.plus || {}),
    }),
    [bootstrap]
  );
  const premiumPlan = useMemo(
    () => ({
      ...(getSubscriptionPlanConfig("premium") || {}),
      ...(bootstrap?.plans?.premium || {}),
    }),
    [bootstrap]
  );

  const refreshScreenState = useCallback(
    async ({ force = false, afterStoreVerification } = {}) => {
      await Promise.allSettled([
        refreshSubscriptionBootstrap({ force }),
        refreshTier({ force, afterStoreVerification }),
      ]);
    },
    [refreshSubscriptionBootstrap, refreshTier]
  );

  useEffect(() => {
    if (embeddedInSettings) return undefined;
    let cancelled = false;

    (async () => {
      try {
        await ensureIapConnection();
        if (!cancelled) {
          setIapReady(true);
        }
      } catch {
        if (!cancelled) {
          setIapReady(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [embeddedInSettings]);

  useEffect(() => {
    refreshScreenState().catch(() => null);
  }, [refreshScreenState]);

  useEffect(() => {
    if (!returningFromStore) return undefined;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setReturningFromStore(false);
        setCheckingStoreReturn(true);
        refreshTier({ force: true }).catch(() => null).finally(() => setCheckingStoreReturn(false));
      }
    });
    return () => subscription.remove();
  }, [refreshTier, returningFromStore]);

  useEffect(() => {
    if (!__DEV__) return;
    const warnings = Array.isArray(SUBSCRIPTION_PUBLIC_CONFIG_AUDIT?.warnings)
      ? SUBSCRIPTION_PUBLIC_CONFIG_AUDIT.warnings
      : [];
    if (warnings.length > 0) {
      console.warn("[SubscriptionConfig]", warnings.join(" | "));
    }
  }, []);

  const currentLabel = tier === "premium" && !PREMIUM_UI_ENABLED
    ? "有料プラン" : SUB_TIER_LABEL[tier];
  const plusPriceLabel = asStringOrNull(plusPlan?.price_label) || "月額680円";
  const premiumPriceLabel = asStringOrNull(premiumPlan?.price_label) || "月額1480円";
  const expiresAtLabel = tier === "plus" || tier === "premium" ? formatExpiresAtLabel(expiresAt) : null;

  const plusPurchaseSku = getPurchaseSku("plus", Platform.OS);
  const premiumPurchaseSku = getPurchaseSku("premium", Platform.OS);
  const plusRecognizedSkus = useMemo(
    () => new Set(getRecognizedSkusForPlan("plus", Platform.OS)),
    [subscriptionBootstrap]
  );
  const premiumRecognizedSkus = useMemo(
    () => new Set(getRecognizedSkusForPlan("premium", Platform.OS)),
    [subscriptionBootstrap]
  );

  const salesEnabled = bootstrap?.sales_enabled !== false;
  const clientSalesEnabled = bootstrap?.client_sales_enabled === true;
  const clientSalesDisabledReason = asStringOrNull(bootstrap?.client_sales_disabled_reason);
  const effectiveSalesEnabled = runtimeSubscriptionSalesEnabled && salesEnabled && clientSalesEnabled;
  const canCheckTestCheckout = !embeddedInSettings && !needsCurrentPlan && tier === "free" &&
    bootstrap.sales_enabled === false && plusPlan?.visible !== false;
  const testCheckoutEnabled = canCheckTestCheckout && testCheckoutScope === restoreScope;

  const refreshTestCheckout = useCallback(async (scope) => {
    if (!isRestoreScopeCurrent(scope)) return false;
    const request = {};
    testCheckoutRequest.current = request;
    const isCurrent = () => testCheckoutRequest.current === request && isRestoreScopeCurrent(scope);
    try {
      const decision = await getSubscriptionTestCheckout(scope.options);
      if (!isCurrent()) return false;
      const enabled = decision?.enabled === true;
      setTestCheckoutScope(enabled ? scope : null);
      return enabled;
    } catch {
      if (isCurrent()) setTestCheckoutScope(null);
      return false;
    }
  }, [isRestoreScopeCurrent]);

  useEffect(() => {
    setTestCheckoutScope(null);
    if (!canCheckTestCheckout) {
      testCheckoutRequest.current = null;
      return;
    }
    void refreshTestCheckout(restoreScope);
  }, [canCheckTestCheckout, refreshTestCheckout, restoreScope, subscriptionBootstrap]);

  const salesDisabledReason = !runtimeSubscriptionSalesEnabled
    ? "現在はサブスクリプションのお申し込み受付を一時的に停止しています。"
    : clientSalesDisabledReason && canShowPlanText(clientSalesDisabledReason)
      ? clientSalesDisabledReason : "現在はサブスクリプション販売を停止しています。";
  const reviewNotice = asStringOrNull(policy?.review_notice);
  const manageEnabled = !loading && tier !== "free" && !canDowngradeToFree && policy?.manage_enabled !== false;

  const actionBusy = !!purchaseBusyPlan || restoreLoading;
  // A passive revalidation can keep the current owner's confirmed plan visible.
  // Store actions and owner changes require a fresh confirmation.
  const currentPlanLoading = needsCurrentPlan || actionBusy || checkingStoreReturn;

  const plusNoteLines = asStringArray(plusPlan?.note_lines, []).filter(canShowPlanText);
  const testCheckoutNote = Platform.OS === "ios"
    ? "TestFlightのテスト購入であることをストアの確認画面で確かめてください。"
    : "Google Playでテスト用のお支払い方法が表示された場合だけ確定してください。";
  const resolvedPlusNoteLines = testCheckoutEnabled ? [...plusNoteLines, testCheckoutNote] : plusNoteLines;

  const premiumNoteLines = asStringArray(premiumPlan?.note_lines, []).filter(Boolean);
  const resolvedPremiumNoteLines = premiumNoteLines;

  const openExternalPage = useCallback(async (url, label = "ページ") => {
    if (!url) {
      Alert.alert(
        "ページを開けませんでした",
        `${label}のURLが未設定です。サブスク設定をご確認ください。`
      );
      return;
    }

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        "ページを開けませんでした",
        `${label}を開けませんでした。時間をおいてもう一度お試しください。`
      );
    }
  }, []);

  const onRestorePurchases = useCallback(async () => {
    if (actionBusy) return;
    if (!restoreScope.owner) {
      Alert.alert("ログインが必要です", "購入内容の復元にはログインが必要です。");
      return;
    }
    if (!isRestoreScopeCurrent(restoreScope)) return;

    setRestoreRequest(restoreScope);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData?.session;
      if (!isRestoreScopeCurrent(restoreScope) || (session && session.user?.id !== restoreScope.owner)) return;
      if (!session?.access_token) {
        Alert.alert("ログインが必要です", "購入内容の復元にはログインが必要です。");
        return;
      }
      const purchases = await restoreAvailablePurchases();
      if (!isRestoreScopeCurrent(restoreScope)) return;

      if (!Array.isArray(purchases) || purchases.length === 0) {
        Alert.alert(
          "購入内容が見つかりませんでした",
          "復元できる購入内容が見つかりませんでした。"
        );
        return;
      }

      const normalized = purchases.map((p) => ({
        purchase: p,
        productId: String(p?.productId || p?.product_id || "").trim(),
      }));

      const premiumPurchase = normalized.find((x) => premiumRecognizedSkus.has(x.productId))?.purchase;
      const plusPurchase = normalized.find((x) => plusRecognizedSkus.has(x.productId))?.purchase;
      const targetPurchase =
        Platform.OS === "android"
          ? normalized[0]?.purchase || null
          : premiumPurchase || plusPurchase || normalized[0]?.purchase || null;

      if (!targetPurchase) {
        Alert.alert(
          "購入内容が見つかりませんでした",
          "復元できる購入内容が見つかりませんでした。"
        );
        return;
      }

      const restored = await syncPurchaseToSubscriptionTier(targetPurchase, { ...restoreScope.options, reverify: true });
      if (!isRestoreScopeCurrent(restoreScope)) return;
      if (restored?.ok !== true) {
        Alert.alert("復元できませんでした", "購入内容を確認できませんでした。時間をおいてもう一度お試しください。");
        return;
      }
      await refreshScreenState({ force: true, afterStoreVerification: restoreScope.options });

      if (isRestoreScopeCurrent(restoreScope)) Alert.alert("復元が完了しました", "ご購入内容を復元しました。");
    } catch (e) {
      if (!isRestoreScopeCurrent(restoreScope)) return;
      // A verified inactive purchase is saved before the server returns its current status.
      if (e?.httpStatus === 422 && e.apiDetail?.entitlement_status) {
        await refreshScreenState({ force: true, afterStoreVerification: restoreScope.options });
      }
      if (isRestoreScopeCurrent(restoreScope)) Alert.alert("復元できませんでした", buildIapErrorMessage(e));
    } finally {
      if (isRestoreScopeCurrent(restoreScope)) setRestoreRequest(null);
    }
  }, [
    actionBusy,
    isRestoreScopeCurrent,
    plusRecognizedSkus,
    premiumRecognizedSkus,
    refreshScreenState,
    restoreScope,
  ]);

  const onOpenManageSubscription = useCallback(async () => {
    const purchaseStore = store === "ios" || store === "android" ? store : Platform.OS;
    const sku = productId || getPurchaseSku(tier, purchaseStore);
    const url = buildManageSubscriptionUrl(sku, policy, purchaseStore);
    setReturningFromStore(true);
    await openExternalPage(url, "サブスクリプション管理");
  }, [openExternalPage, policy, productId, store, tier]);

  const onSelectFree = useCallback(() => {
    if (loading || actionBusy || tier === "free" || !user?.id) return;
    if (!canDowngradeToFree) {
      Alert.alert("Freeプランに変更", "ご購入のストアで自動更新を停止してください。有効期間の終了後にFreeプランへ切り替わります。", [
        { text: "キャンセル", style: "cancel" },
        { text: "ストアで管理", onPress: onOpenManageSubscription },
      ]);
      return;
    }

    Alert.alert("Freeプランに変更", "Freeプランに切り替えると、閲覧できる履歴の範囲や使える機能が変わります。変更しますか？", [
      { text: "キャンセル", style: "cancel" },
      { text: "変更する", onPress: async () => {
        setPurchaseBusyPlan("free");
        try {
          if (await downgradeToFree(user.id)) {
            Alert.alert("プランを変更しました", "Freeプランをご利用いただけます。");
          }
        } catch (error) {
          if (error?.name === "AccountChangedError") return;
          const refreshedTier = await refreshTier({ force: true });
          if (Number(error?.status) === 409 && refreshedTier !== "free") {
            Alert.alert("プランの状態が変わりました", "現在のプランを確認してから、もう一度お手続きください。");
          } else {
            Alert.alert("変更結果を確認できませんでした", "現在のプランをご確認ください。");
          }
        } finally {
          setPurchaseBusyPlan("");
        }
      } },
    ]);
  }, [actionBusy, canDowngradeToFree, downgradeToFree, loading, onOpenManageSubscription, refreshTier, tier, user?.id]);

  const onSelectPlus = useCallback(async () => {
    if (tier === "plus") return;
    if (actionBusy || loading || subscriptionBootstrapLoading) return;

    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData?.session?.access_token ?? null;
    if (!accessToken) {
      Alert.alert("ログインが必要です", "お申し込みにはログインが必要です。");
      return;
    }
    if (!isRestoreScopeCurrent(restoreScope) || sessionData?.session?.user?.id !== restoreScope.owner) return;

    if (tier === "premium") {
      Alert.alert(
        "プランの確認",
        "現在のプラン変更は、サブスクリプション管理から行えます。"
      );
      return;
    }

    if (!iapReady) {
      Alert.alert(
        "お申し込みができませんでした",
        "ただいまお申し込みページを開けませんでした。時間をおいてお試しください。"
      );
      return;
    }

    if (!testCheckoutEnabled && (!effectiveSalesEnabled || plusPlan?.purchasable === false)) {
      Alert.alert(
        "現在受付を停止しています",
        plusPlan?.purchasable === false
          ? "ただいまPlusプランのお申し込み受付を停止しています。時間をおいてご確認ください。"
          : salesDisabledReason
      );
      return;
    }

    setPurchaseBusyPlan("plus");

    try {
      if (!plusPurchaseSku) {
        Alert.alert(
          "お申し込みができませんでした",
          "プラン設定の反映待ちです。時間をおいてもう一度お試しください。"
        );
        return;
      }

      if (testCheckoutEnabled) {
        const enabled = await refreshTestCheckout(restoreScope);
        if (!isRestoreScopeCurrent(restoreScope)) return;
        if (!enabled) {
          Alert.alert("テスト購入を開始できませんでした", "テスト購入の受付を確認できませんでした。");
          return;
        }
      } else {
        const latestBootstrap = await refreshSubscriptionBootstrap({ force: true });
        if (!isRestoreScopeCurrent(restoreScope)) return;
        if (latestBootstrap?.sales_enabled === false || latestBootstrap?.client_sales_enabled !== true ||
            latestBootstrap.plans?.plus?.visible === false || latestBootstrap.plans?.plus?.purchasable !== true) {
          Alert.alert(
            "現在受付を停止しています",
            "ただいまPlusプランのお申し込み受付を停止しています。時間をおいてご確認ください。"
          );
          return;
        }
      }

      const {
        purchase: p,
        updateRes,
        purchaseInitiated,
        listenerCompletionPending,
      } = await requestSubscriptionForPlan("plus", testCheckoutEnabled
        ? { ...restoreScope.options, testCheckout: true }
        : restoreScope.options);
      if (!isRestoreScopeCurrent(restoreScope)) return;

      if (!p && purchaseInitiated) {
        Alert.alert(
          "お申し込み手続きを開始しました",
          listenerCompletionPending
            ? "ストア側で購入確定後、プランが反映されます。反映まで少し時間がかかる場合があります。"
            : "プラン情報を更新しています。反映まで少し時間がかかる場合があります。"
        );
        refreshScreenState({ force: true }).catch(() => null);
        return;
      }

      const completionTitle =
        updateRes?.entitlement_status === "pending"
          ? "お申し込み手続きを開始しました"
          : "お申し込みが完了しました";
      const completionMessage =
        updateRes?.entitlement_status === "pending"
          ? "購入手続きは始まっています。ストア側で確定し次第、プランが反映されます。"
          : "プラン情報を更新しています。反映まで少し時間がかかる場合があります。";

      Alert.alert(completionTitle, completionMessage);

      await refreshScreenState({ force: true, afterStoreVerification: restoreScope.options });
    } catch (e) {
      if (!isRestoreScopeCurrent(restoreScope)) return;
      if (
        PREMIUM_UI_ENABLED &&
        Platform.OS === "android" &&
        tier === "plus" &&
        isAndroidPremiumManageFallbackError(e)
      ) {
        Alert.alert(
          "Google Play でプラン変更してください",
          "現在の Plus プランから Premium プランへの変更は、Google Play のサブスクリプション管理からお手続きください。",
          [
            { text: "閉じる", style: "cancel" },
            {
              text: "Google Play を開く",
              onPress: () => {
                onOpenManageSubscription().catch(() => null);
              },
            },
          ]
        );
      } else {
        Alert.alert(
          "お申し込みができませんでした",
          buildIapFailureAlertMessage(e)
        );
      }
    } finally {
      setPurchaseBusyPlan("");
    }
  }, [
    actionBusy,
    effectiveSalesEnabled,
    iapReady,
    isRestoreScopeCurrent,
    loading,
    plusPlan,
    plusPurchaseSku,
    onOpenManageSubscription,
    refreshScreenState,
    refreshSubscriptionBootstrap,
    refreshTestCheckout,
    restoreScope,
    salesDisabledReason,
    subscriptionBootstrapLoading,
    testCheckoutEnabled,
    tier,
  ]);

  const onSelectPremium = useCallback(async () => {
    if (!PREMIUM_UI_ENABLED || tier === "premium") return;
    if (purchaseBusyPlan) return;

    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData?.session?.access_token ?? null;
    if (!accessToken) {
      Alert.alert("ログインが必要です", "お申し込みにはログインが必要です。");
      return;
    }

    if (!iapReady) {
      Alert.alert(
        "お申し込みができませんでした",
        "ただいまお申し込みページを開けませんでした。時間をおいてお試しください。"
      );
      return;
    }

    if (!effectiveSalesEnabled || premiumPlan?.purchasable === false) {
      Alert.alert(
        "現在受付を停止しています",
        premiumPlan?.purchasable === false
          ? "ただいまPremiumプランのお申し込み受付を停止しています。時間をおいてご確認ください。"
          : salesDisabledReason
      );
      return;
    }

    setPurchaseBusyPlan("premium");

    try {
      if (!premiumPurchaseSku) {
        Alert.alert(
          "お申し込みができませんでした",
          "プラン設定の反映待ちです。時間をおいてもう一度お試しください。"
        );
        return;
      }

      if (loading) {
        Alert.alert(
          "確認中です",
          "プラン情報を確認しています。少し時間をおいて、もう一度お試しください。"
        );
        return;
      }

      const {
        purchase: p,
        updateRes,
        purchaseInitiated,
        listenerCompletionPending,
      } = await requestSubscriptionForPlan(
        "premium",
        { expectedUserId: sessionData?.session?.user?.id, ...(Platform.OS === "android" && tier === "plus" ? { fromPlan: "plus" } : {}) }
      );

      const actionLabel = tier === "plus" ? "プラン変更" : "お申し込み";

      if (!p && purchaseInitiated) {
        Alert.alert(
          `${actionLabel}手続きを開始しました`,
          listenerCompletionPending
            ? "ストア側で購入確定後、プランが反映されます。反映まで少し時間がかかる場合があります。"
            : "プラン情報を更新しています。反映まで少し時間がかかる場合があります。"
        );
        refreshScreenState({ force: true }).catch(() => null);
        return;
      }

      const completionTitle =
        updateRes?.entitlement_status === "pending"
          ? `${actionLabel}手続きを開始しました`
          : `${actionLabel}が完了しました`;
      const completionMessage =
        updateRes?.entitlement_status === "pending"
          ? "購入手続きは始まっています。ストア側で確定し次第、プランが反映されます。"
          : "プラン情報を更新しています。反映まで少し時間がかかる場合があります。";

      Alert.alert(completionTitle, completionMessage);

      await refreshScreenState({ force: true });
    } catch (e) {
      Alert.alert(
        "お申し込みができませんでした",
        buildIapFailureAlertMessage(e)
      );
    } finally {
      setPurchaseBusyPlan("");
    }
  }, [
    effectiveSalesEnabled,
    iapReady,
    loading,
    premiumPlan,
    premiumPurchaseSku,
    purchaseBusyPlan,
    refreshScreenState,
    salesDisabledReason,
    tier,
  ]);

  const premiumFeatures = asStringArray(premiumPlan?.features, []);

  if (embeddedInSettings) {
    return renderSettings({
      loading: currentPlanLoading, tier: tier === "premium" && !PREMIUM_UI_ENABLED ? null : tier, currentLabel,
      actionBusy, restoreLoading,
      restoreEnabled: policy?.restore_enabled !== false,
      manageEnabled,
      onRestorePurchases, onOpenManageSubscription, openExternalPage, links,
    });
  }

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.safeArea}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.BG_SILVER}
      />
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <CocolonBackButton
              navigation={navigation}
              fallbackRouteName="Input"
              style={styles.backButton}
            />
            <Text style={styles.headerTitle}>サブスクリプション</Text>
            <TouchableOpacity
              onPress={() => refreshScreenState({ force: true }).catch(() => null)}
              accessibilityRole="button" accessibilityLabel="加入状況と販売情報を更新する"
              style={styles.refreshBtn}
              activeOpacity={0.75}
            >
              <Ionicons name="refresh" size={18} color={colors.TITLE_GOLD} />
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>現在のプラン</Text>
            {currentPlanLoading ? (
              <ActivityIndicator color={colors.TITLE_GOLD} accessibilityLabel="現在のプランを確認中" />
            ) : (
              <View style={styles.currentRow}>
                <Text style={styles.currentPlan}>{currentLabel}</Text>
                {expiresAtLabel ? (
                  <Text style={styles.currentPlanMeta}>
                    {autoRenew ? "次回更新予定" : "有効期限"}：{expiresAtLabel}
                  </Text>
                ) : null}
              </View>
            )}

            {subscriptionBootstrapLoading ? (
              <View style={{ marginTop: 8, marginBottom: 4 }}>
                <Text style={styles.currentPlanMeta}>販売設定を確認しています…</Text>
              </View>
            ) : null}
            {reviewNotice && canShowPlanText(reviewNotice) ? <Text style={styles.planNote}>{reviewNotice}</Text> : null}
            {!effectiveSalesEnabled ? (
              <Text style={styles.planNoteError}>
                {salesDisabledReason}
              </Text>
            ) : null}

            <View style={styles.sectionDivider} />

            <Text style={styles.sectionLabel}>プランを選ぶ</Text>

            <PlanCard
              title="Freeプラン"
              price="無料"
              heading="日々の気持ちを、残して振り返る。"
              subtitle="気持ちを記録すると、Emlisから返事が届きます。こころグラフで振り返ったり、残したい言葉をピースにしたりできます。"
              isCurrent={!currentPlanLoading && tier === "free"}
              onPress={onSelectFree}
              ctaDisabled={loading || restoreLoading || (purchaseBusyPlan !== "" && purchaseBusyPlan !== "free")}
              ctaLoading={purchaseBusyPlan === "free"}
              ctaTextOverride="Freeプランに変更"
              styles={styles}
              colors={colors}
            />

            {plusPlan?.visible === false ? null : (
              <PlanCard
                title={asStringOrNull(plusPlan?.title) || "Plusプラン"}
                price={plusPriceLabel}
                heading="重ねた記録から、自分の選び方を知る。"
                subtitle="関係する過去の記録も踏まえたEmlisの返事が届きます。わたしを知る問いやわたしマップで振り返り、ピースは書体や背景の柄まで選べます。"
                details={<PlusPlanDetails styles={styles} colors={colors} />}
                noteLines={resolvedPlusNoteLines}
                isCurrent={!currentPlanLoading && tier === "plus"}
                recommended={plusPlan?.recommended !== false && tier !== "premium"}
                onPress={onSelectPlus}
                ctaDisabled={
                  loading || subscriptionBootstrapLoading ||
                  restoreLoading ||
                  (purchaseBusyPlan !== "" && purchaseBusyPlan !== "plus") ||
                  (!testCheckoutEnabled && (plusPlan?.purchasable === false || !effectiveSalesEnabled))
                }
                ctaLoading={purchaseBusyPlan === "plus"}
                ctaTextOverride={subscriptionBootstrapLoading ? "販売設定を確認中" : testCheckoutEnabled ? "Plusをテスト購入" : !effectiveSalesEnabled ? "受付停止中" : plusPlan?.purchasable === false ? "現在お申し込みできません" : asStringOrNull(plusPlan?.cta_label)}
                styles={styles}
                colors={colors}
              />
            )}

            {PREMIUM_UI_ENABLED && premiumPlan?.visible !== false ? (
              <PlanCard
                title={asStringOrNull(premiumPlan?.title) || "Premiumプラン"}
                price={premiumPriceLabel}
                subtitle={asStringOrNull(premiumPlan?.subtitle)}
                features={premiumFeatures}
                noteLines={resolvedPremiumNoteLines}
                isCurrent={!currentPlanLoading && tier === "premium"}
                recommended={!!premiumPlan?.recommended}
                onPress={onSelectPremium}
                ctaDisabled={
                  restoreLoading ||
                  (purchaseBusyPlan !== "" && purchaseBusyPlan !== "premium") ||
                  premiumPlan?.purchasable === false ||
                  !effectiveSalesEnabled
                }
                ctaLoading={purchaseBusyPlan === "premium"}
                ctaTextOverride={!effectiveSalesEnabled ? "受付停止中" : premiumPlan?.purchasable === false ? "現在お申し込みできません" : asStringOrNull(premiumPlan?.cta_label)}
                styles={styles}
                colors={colors}
              />
            ) : null}

            <View style={styles.noticeBox}>
              <Text style={styles.noticeTitle}>注意事項</Text>
              {SUBSCRIPTION_NOTICE_LINES.map((line, idx) => (
                <Text key={`notice-${idx}`} style={styles.noticeItem}>
                  ・{line}
                </Text>
              ))}
              <Text style={styles.noticeFootnote}>
                詳細は利用規約と各ストアのサブスクリプション管理画面をご確認ください。
              </Text>
            </View>

            <View style={styles.noteBox}>
              <Text style={styles.noteTitle}>お手続き</Text>

              <TouchableOpacity
                style={[styles.linkButton, styles.linkButtonFirst]}
                accessibilityRole="button" accessibilityLabel="購入内容を復元"
                accessibilityState={{ disabled: actionBusy || policy?.restore_enabled === false, busy: restoreLoading }}
                onPress={onRestorePurchases}
                disabled={actionBusy || policy?.restore_enabled === false}
                activeOpacity={0.75}
              >
                <Text style={[styles.linkButtonText, (actionBusy || policy?.restore_enabled === false) && { color: colors.TEXT_SUBTLE }]}>
                  {restoreLoading ? "購入内容を確認しています…" : "購入内容を復元"}
                </Text>
                <Ionicons name="chevron-forward" size={18} color={colors.TEXT_SUBTLE} />
              </TouchableOpacity>

              {policy?.restore_enabled === false ? <Text style={styles.planNote}>現在、アプリ内での購入内容の復元は利用できません。</Text> : null}

              {manageEnabled ? (
                <TouchableOpacity
                  style={styles.linkButton}
                  accessibilityRole="button" accessibilityLabel="サブスクリプションを管理" accessibilityHint="ストアの管理画面を開きます"
                  onPress={onOpenManageSubscription}
                  activeOpacity={0.75}
                >
                  <Text style={styles.linkButtonText}>
                    サブスクリプションを管理
                  </Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.TEXT_SUBTLE} />
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={styles.linkButton}
                accessibilityRole="link" accessibilityLabel="利用規約" accessibilityHint="外部ページを開きます"
                onPress={() => openExternalPage(links?.terms_url, "利用規約")}
                activeOpacity={0.75}
              >
                <Text style={styles.linkButtonText}>利用規約</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.TEXT_SUBTLE} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.linkButton}
                accessibilityRole="link" accessibilityLabel="プライバシーポリシー" accessibilityHint="外部ページを開きます"
                onPress={() => openExternalPage(links?.privacy_url, "プライバシーポリシー")}
                activeOpacity={0.75}
              >
                <Text style={styles.linkButtonText}>プライバシーポリシー</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.TEXT_SUBTLE} />
              </TouchableOpacity>

              {links?.support_url ? (
                <TouchableOpacity
                  style={styles.linkButton}
                  accessibilityRole="link" accessibilityLabel="サポート" accessibilityHint="外部ページを開きます"
                onPress={() => openExternalPage(links?.support_url, "サポート")}
                  activeOpacity={0.75}
                >
                  <Text style={styles.linkButtonText}>サポート</Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.TEXT_SUBTLE} />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function createStyles(COLORS, ui) {
  const font = ui?.font || {};
  const text = ui?.text || {};
  const radius = ui?.radius || {};
  const spacing = ui?.spacing || {};

  return StyleSheet.create(applyTypographyTokens({
    safeArea: {
      flex: 1,
      backgroundColor: COLORS.BG_SILVER,
    },
    container: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 16,
      backgroundColor: COLORS.BG_SILVER,
      width: '100%',
      maxWidth: 680,
      alignSelf: 'center',
    },

    header: {
      flexDirection: "row",
      alignItems: 'center',
      justifyContent: "space-between",
      marginBottom: 16,
      gap: 8,
    },
    backButton: {
      padding: 4,
      minWidth: 44,
      minHeight: 44,
    },
    headerTitle: {
      color: COLORS.TITLE_GOLD,
      flex: 1,
      minWidth: 0,
      textAlign: 'center',
    },
    refreshBtn: {
      padding: 0,
      minWidth: 44,
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },

    card: {
      paddingVertical: 0,
    },

    sectionLabel: {
      color: text.primary ?? COLORS.TEXT_ON_LIGHT,
      marginBottom: 12,
    },

    currentRow: {
      marginBottom: 12,
      gap: 6,
    },
    currentPlan: {
      color: COLORS.TEXT_ON_LIGHT,
    },
    currentPlanSub: {
      marginTop: 4,
      color: text.description ?? COLORS.TEXT_SUBTLE,
    },
    currentPlanMeta: {
      marginTop: 4,
      color: text.description ?? COLORS.TEXT_SUBTLE,
    },

    sectionDivider: {
      height: 1,
      backgroundColor: COLORS.CARD_BORDER,
      marginTop: 20,
      marginBottom: 20,
    },

    planCard: {
      marginTop: 12,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      borderRadius: 24,
      backgroundColor: COLORS.FIELD_BG,
      padding: 20,
    },
    planCardCurrent: {
      borderColor: COLORS.ON_SURFACE_TONAL,
      borderWidth: 1,
      backgroundColor: COLORS.SURFACE_TONAL,
    },
    planHeaderRow: {
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: 12,
    },
    planTitle: {
      color: text.primary ?? COLORS.TEXT_ON_LIGHT,
      marginRight: 0,
      flexShrink: 1,
      minWidth: 0,
    },
    planPrice: {
      marginTop: 8,
      color: text.primary ?? COLORS.TEXT_ON_LIGHT,
    },
    planHeading: {
      marginTop: 10,
      color: text.primary ?? COLORS.TEXT_ON_LIGHT,
    },
    planSubtitle: {
      marginTop: 6,
      color: text.description ?? COLORS.TEXT_SUBTLE,
    },
    planDetailsBody: {
      paddingTop: 12,
      gap: 14,
      borderTopWidth: 1,
      borderTopColor: COLORS.CARD_BORDER,
    },
    planDetailTitle: {
      color: text.primary ?? COLORS.TEXT_ON_LIGHT,
    },
    recommendBadge: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: radius.pill ?? 999,
      backgroundColor: COLORS.SURFACE_TONAL,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      maxWidth: '100%',
    },
    recommendBadgeText: {
      color: COLORS.ON_SURFACE_TONAL,
    },
    currentBadge: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: radius.pill ?? 999,
      borderWidth: 1,
      borderColor: COLORS.ON_SURFACE_TONAL,
      backgroundColor: COLORS.SURFACE_TONAL,
      alignSelf: 'flex-start',
      maxWidth: '100%',
    },
    currentBadgeText: {
      marginLeft: 4,
      color: COLORS.ON_SURFACE_TONAL,
      flexShrink: 1,
    },

    planFeature: {
      color: text.primary ?? COLORS.TEXT_ON_LIGHT,
      marginBottom: 8,
    },
    planNote: {
      color: text.description ?? COLORS.TEXT_SUBTLE,
      marginBottom: 6,
    },
    planNoteError: {
      marginTop: 12,
      color: COLORS.ON_SURFACE_TONAL,
      backgroundColor: COLORS.SURFACE_TONAL,
      padding: 12,
      borderRadius: 16,
    },

    planCta: {
      marginTop: 16,
      alignSelf: 'stretch',
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 24,
      backgroundColor: COLORS.GOLD_BUTTON,
      borderWidth: 1,
      borderColor: COLORS.GOLD_BUTTON_BORDER,
      minHeight: 52,
      justifyContent: "center",
    },
    planCtaDisabled: {
      backgroundColor: COLORS.FIELD_BG,
      borderColor: COLORS.CARD_BORDER,
    },
    planCtaText: {
      flexShrink: 1,
      color: text.accentOnButton ?? COLORS.ACCENT_TEXT,
      textAlign: 'center',
    },
    planCtaTextDisabled: {
      color: COLORS.TEXT_SUBTLE,
    },

    noticeBox: {
      marginTop: 20,
      padding: 20,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.FIELD_BG,
    },
    noticeTitle: {
      color: COLORS.TEXT_ON_LIGHT,
      marginBottom: 12,
    },
    noticeItem: {
      color: text.primary ?? COLORS.TEXT_ON_LIGHT,
      marginBottom: 10,
    },
    noticeFootnote: {
      marginTop: 6,
      color: text.description ?? COLORS.TEXT_SUBTLE,
    },

    noteBox: {
      marginTop: 20,
      padding: 20,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: COLORS.CARD_BORDER,
      backgroundColor: COLORS.FIELD_BG,
    },
    noteTitle: {
      color: COLORS.TEXT_ON_LIGHT,
      marginBottom: 12,
    },

    linkButton: {
      minHeight: 48,
      paddingVertical: 14,
      borderTopWidth: 1,
      borderTopColor: COLORS.CARD_BORDER,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    linkButtonFirst: {
      borderTopWidth: 0,
    },
    linkButtonText: {
      color: text.primary ?? COLORS.TEXT_ON_LIGHT,
      flex: 1,
      minWidth: 0,
      flexShrink: 1,
    },
  }, ui, {"headerTitle":"screenTitle","sectionLabel":"sectionTitle","currentPlan":"sectionTitle","currentPlanSub":"description","currentPlanMeta":"description","planTitle":"sectionTitle","planPrice":"body","planHeading":"button","planSubtitle":"description","planDetailTitle":"button","recommendBadgeText":"meta","currentBadgeText":"meta","planFeature":"body","planNote":"description","planNoteError":"description","planCtaText":"button","noticeTitle":"sectionTitle","noticeItem":"body","noticeFootnote":"description","noteTitle":"sectionTitle","linkButtonText":"button"}));
}

