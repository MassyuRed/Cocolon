import { useEffect, useRef, useState } from "react";
import { Alert } from "react-native";

import { useAuth } from "../../AuthContext";
import { apiFetch } from "../../lib/apiClient";
import {
  ACCOUNT_WIRE,
  readShareCodePublic,
} from "../../lib/compat/legacyWireContracts";

const DEFAULT_ACCOUNT_VISIBILITY = {
  is_share_code_public: true,
  is_recommendation_enabled: true,
  is_ranking_visible: true,
  is_private_account: false,
  requires_follow_approval: null,
};
const VISIBILITY_FRESHNESS_MS = 30_000;

export function useAccountVisibility({ navigation, user, isSelf }) {
  const { authOwnerGeneration } = useAuth();
  const ownerRequestRef = useRef(null);
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);
  const [visibilityLoading, setVisibilityLoading] = useState(false);
  const [visibilitySaving, setVisibilitySaving] = useState(false);
  const [accountVisibility, setAccountVisibility] = useState(DEFAULT_ACCOUNT_VISIBILITY);

  useEffect(() => {
    const controller = new AbortController();
    ownerRequestRef.current = {
      expectedUserId: user?.id,
      signal: controller.signal,
      generation: authOwnerGeneration,
      readVersion: 0,
      reading: false,
      confirmedAt: null,
      saving: false,
    };
    setAccountSettingsOpen(false);
    setVisibilityLoading(false);
    setVisibilitySaving(false);
    setAccountVisibility(DEFAULT_ACCOUNT_VISIBILITY);
    return () => controller.abort();
  }, [user?.id, isSelf, authOwnerGeneration]);

  const loadAccountVisibilityMe = async (options = {}) => {
    if (!user || !isSelf) return;
    const request = ownerRequestRef.current;
    if (request?.expectedUserId !== user.id || request.generation !== authOwnerGeneration ||
        request.signal.aborted || request.saving || request.reading) return;
    if (options?.reuse === true && request.confirmedAt !== null &&
        Date.now() - request.confirmedAt < VISIBILITY_FRESHNESS_MS) return;

    const readVersion = ++request.readVersion;
    const current = () => !request.signal.aborted && request.readVersion === readVersion;
    request.reading = true;
    request.confirmedAt = null;

    setVisibilityLoading(true);
    try {
      const res = await apiFetch(ACCOUNT_WIRE.routes.visibilityMe, {
        expectedUserId: request.expectedUserId,
        signal: request.signal,
        method: "GET",
      });

      if (!res.ok) {
        let detail = `HTTP ${res.status}`;
        try {
          const j = await res.json();
          if (j && typeof j.detail === "string") detail = j.detail;
        } catch {}
        throw new Error(detail);
      }

      const json = await res.json().catch(() => ({}));
      if (!current()) return;
      if (json && typeof json === "object") {
        if (typeof json.requires_follow_approval === "boolean") request.confirmedAt = Date.now();
        setAccountVisibility((prev) => ({
          ...prev,
          is_share_code_public: readShareCodePublic(json, false),
          is_recommendation_enabled: !!json.is_recommendation_enabled,
          is_ranking_visible: !!json.is_ranking_visible,
          is_private_account: !!json.is_private_account,
          requires_follow_approval:
            typeof json.requires_follow_approval === "boolean"
              ? json.requires_follow_approval
              : prev.requires_follow_approval,
        }));
      }
    } catch (e) {
      if (!current() || e?.name === "AccountChangedError") return;
      console.warn("loadAccountVisibilityMe error:", e);
      Alert.alert("取得に失敗しました", String(e?.message || e));
    } finally {
      if (current()) {
        request.reading = false;
        setVisibilityLoading(false);
      }
    }
  };

  const patchAccountVisibilityMe = async (patch) => {
    if (!user || !isSelf) return;
    const request = ownerRequestRef.current;
    if (request?.expectedUserId !== user.id || request.generation !== authOwnerGeneration || request.signal.aborted) return;
    if (request.saving) return;

    const body = patch && typeof patch === "object" ? patch : null;
    if (!body || Object.keys(body).length === 0) return;

    request.saving = true;
    ++request.readVersion;
    request.reading = false;
    request.confirmedAt = null;
    setVisibilityLoading(false);
    setVisibilitySaving(true);
    try {
      const res = await apiFetch(ACCOUNT_WIRE.routes.visibilityMe, {
        expectedUserId: request.expectedUserId,
        signal: request.signal,
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        let detail = `HTTP ${res.status}`;
        try {
          const j = await res.json();
          if (j && typeof j.detail === "string") detail = j.detail;
        } catch {}
        throw new Error(detail);
      }

      const json = await res.json().catch(() => ({}));
      if (request.signal.aborted) return;
      if (typeof body.requires_follow_approval === "boolean" &&
          json?.requires_follow_approval !== body.requires_follow_approval) {
        throw new Error("フォロー申請の設定を確認できませんでした。");
      }
      if (json && typeof json === "object") {
        if (typeof json.requires_follow_approval === "boolean") request.confirmedAt = Date.now();
        setAccountVisibility((prev) => ({
          ...prev,
          is_share_code_public:
            typeof readShareCodePublic(json, undefined) === "boolean"
              ? readShareCodePublic(json, prev.is_share_code_public)
              : prev.is_share_code_public,
          is_recommendation_enabled:
            typeof json.is_recommendation_enabled === "boolean"
              ? json.is_recommendation_enabled
              : prev.is_recommendation_enabled,
          is_ranking_visible:
            typeof json.is_ranking_visible === "boolean"
              ? json.is_ranking_visible
              : prev.is_ranking_visible,
          is_private_account:
            typeof json.is_private_account === "boolean"
              ? json.is_private_account
              : prev.is_private_account,
          requires_follow_approval:
            typeof json.requires_follow_approval === "boolean"
              ? json.requires_follow_approval
              : prev.requires_follow_approval,
        }));
      }
    } catch (e) {
      if (request.signal.aborted || e?.name === "AccountChangedError") return;
      console.warn("patchAccountVisibilityMe error:", e);
      Alert.alert("更新に失敗しました", String(e?.message || e));
    } finally {
      request.saving = false;
      if (!request.signal.aborted) setVisibilitySaving(false);
    }
  };

  const openAccountSettings = () => {
    if (!user) {
      Alert.alert("ログインが必要です", "アカウント設定を開くにはログインが必要です。");
      return;
    }
    if (!isSelf) return;
    setAccountSettingsOpen(true);
  };

  const closeAccountSettings = () => {
    if (visibilitySaving) return;
    setAccountSettingsOpen(false);
  };

  useEffect(() => {
    if (!accountSettingsOpen) return;
    loadAccountVisibilityMe({ reuse: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountSettingsOpen]);

  useEffect(() => {
    loadAccountVisibilityMe({ reuse: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, isSelf, authOwnerGeneration]);

  useEffect(() => {
    if (!navigation?.addListener) return undefined;

    const unsubscribe = navigation.addListener("focus", () => {
      loadAccountVisibilityMe({ reuse: true });
    });

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation, user?.id, isSelf, authOwnerGeneration]);

  return {
    accountSettingsOpen,
    accountVisibility,
    followApprovalRequired:
      isSelf &&
      ownerRequestRef.current?.expectedUserId === user?.id &&
      ownerRequestRef.current?.generation === authOwnerGeneration &&
      !ownerRequestRef.current?.signal.aborted
        ? accountVisibility.requires_follow_approval
        : null,
    visibilityLoading,
    visibilitySaving,
    loadAccountVisibilityMe,
    patchAccountVisibilityMe,
    openAccountSettings,
    closeAccountSettings,
  };
}
