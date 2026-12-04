import { useEffect, useRef, useState } from "react";
import { Alert, Share } from "react-native";

import { useAuth } from "../../AuthContext";
import { apiGet, apiPatch } from "../../lib/apiClient";
import {
  readConnectCode,
  readShareCode,
} from "../../lib/compat/legacyWireContracts";
import {
  DISPLAY_NAME_MAX_LENGTH,
  DISPLAY_NAME_TAKEN_MESSAGE,
  mapDisplayNameConflictMessage,
  normalizeDisplayName,
} from "./accountModel";
import { subscribeToFollowChanges } from "./followChanges";

function matchesProfileScope(profile, owner, generation, target) {
  return !!owner && profile?.owner === owner && profile.generation === generation && profile.target === target;
}

async function checkDisplayNameAvailability(candidate, options) {
  const normalized = normalizeDisplayName(candidate);
  if (!normalized) return false;

  try {
    const json = await apiGet(
      `/account/display-name/availability?candidate=${encodeURIComponent(normalized)}`, options
    );
    return typeof json?.available === "boolean" ? json.available : !!json?.available;
  } catch (e) {
    console.warn("AccountScreen: display name availability check failed", e);
    return null;
  }
}

export function useAccountProfile({ user, targetUserId, isSelf }) {
  const { authOwnerGeneration, rememberOwnDisplayName, screenReadCache } = useAuth();
  const ownerRequestRef = useRef(null);
  const [profile, setProfile] = useState(null);
  const [profileRevision, setProfileRevision] = useState(0);
  const owner = user?.id;
  const target = targetUserId || owner;
  const cached = isSelf ? screenReadCache?.ownProfile : null;
  const shown = matchesProfileScope(profile, owner, authOwnerGeneration, target) ? profile
    : matchesProfileScope(cached, owner, authOwnerGeneration, target) ? cached : null;
  const displayName = shown?.displayName ?? "";
  const shareCode = shown?.shareCode ?? "";
  const connectCode = shown?.connectCode ?? "";
  const loading = !!owner && !shown;
  const unavailable = shown?.unavailable === true;

  const [nameDraft, setNameDraft] = useState("");
  const [nameSaving, setNameSaving] = useState(false);
  const [nameChecking, setNameChecking] = useState(false);
  const [nameError, setNameError] = useState("");
  const [nameEditOpen, setNameEditOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const request = { expectedUserId: user?.id, signal: controller.signal };
    const scope = { owner: request.expectedUserId, generation: authOwnerGeneration, target };
    const existing = isSelf ? screenReadCache?.ownProfile : null;
    const snapshot = matchesProfileScope(existing, scope.owner, scope.generation, target) ? existing : scope;
    const read = { request, target, edited: false, snapshot };
    ownerRequestRef.current = read;
    if (!isSelf) setProfile(null);
    setNameDraft("");
    setNameEditOpen(false);
    setNameError("");
    setNameSaving(false);
    setNameChecking(false);

    const loadProfile = async () => {
      if (!scope.owner) return;
      try {
        const json = isSelf
          ? await apiGet("/account/profile/me", request)
          : await apiGet(`/account/profile?target_user_id=${encodeURIComponent(target)}`, request);
        if (request.signal.aborted || read.edited) return;
        const profileUserId = isSelf ? json?.user_id : json?.target_user_id ?? json?.user_id;
        if (profileUserId && String(profileUserId) !== String(target)) throw Object.assign(new Error("profile owner mismatch"), { status: 403 });
        const next = { ...scope, targetConfirmed: !!profileUserId, displayName: String(json?.display_name || ""),
          shareCode: String(readShareCode(json, "") || ""), connectCode: String(readConnectCode(json, "") || "") };
        read.snapshot = next;
        if (isSelf && screenReadCache) screenReadCache.ownProfile = next;
        setProfile(next);
      } catch (e) {
        if (request.signal.aborted || read.edited) return;
        console.warn("loadProfile error:", e);
        if (e?.status >= 400 && e.status < 500) {
          read.snapshot = { ...scope, unavailable: !isSelf && e.status === 404 };
          if (isSelf && screenReadCache) screenReadCache.ownProfile = null;
        }
        setProfile(read.snapshot);
      }
    };

    loadProfile();
    const unsubscribe = !isSelf && scope.owner ? subscribeToFollowChanges(scope.owner, authOwnerGeneration, target, null, change => {
      if (change.kind !== "moderation") return;
      if (change.blocked) {
        controller.abort();
        setProfile({ ...scope, unavailable: true });
      } else {
        setProfile(null);
        setProfileRevision(value => value + 1);
      }
    }) : null;
    return () => { controller.abort(); unsubscribe?.(); };
  }, [user?.id, target, authOwnerGeneration, isSelf, screenReadCache, profileRevision]);

  const openNameEdit = () => {
    if (!user) {
      Alert.alert("ログインが必要です", "ユーザー名の編集にはログインが必要です。");
      return;
    }
    if (!isSelf) return;
    setNameDraft(displayName || "");
    setNameError("");
    setNameChecking(false);
    setNameEditOpen(true);
  };

  const closeNameEdit = () => {
    if (nameSaving || nameChecking) return;
    setNameEditOpen(false);
    setNameError("");
  };

  const saveDisplayName = async () => {
    if (nameSaving || nameChecking) return;

    if (!user) {
      Alert.alert("ログインが必要です", "ユーザー名の編集にはログインが必要です。");
      return;
    }
    if (!isSelf) return;

    const read = ownerRequestRef.current;
    const request = read?.request;
    if (request?.expectedUserId !== user.id || request.signal.aborted || read.target !== target) return;
    const nextName = normalizeDisplayName(nameDraft);

    if (!nextName) {
      setNameError("ユーザー名を入力してください。");
      Alert.alert("入力してください", "ユーザー名を入力してください。");
      return;
    }

    if (nextName.length > DISPLAY_NAME_MAX_LENGTH) {
      const message = `ユーザー名は${DISPLAY_NAME_MAX_LENGTH}文字以内で入力してください。`;
      setNameError(message);
      Alert.alert("文字数オーバー", message);
      return;
    }

    setNameError("");
    setNameChecking(true);
    try {
      const available = await checkDisplayNameAvailability(nextName, request);
      if (request.signal.aborted) return;
      if (available === false) {
        setNameError(DISPLAY_NAME_TAKEN_MESSAGE);
        return;
      }
    } finally {
      if (!request.signal.aborted) setNameChecking(false);
    }

    if (request.signal.aborted) return;
    setNameSaving(true);
    try {
      const json = await apiPatch("/account/profile/me", {
        display_name: nextName,
      }, request);
      if (request.signal.aborted) return;
      if (json?.user_id && String(json.user_id) !== String(user.id)) throw new Error("profile owner mismatch");

      // The account profile is the display-name source of truth. A second
      // current-session metadata write could target an account switched to
      // while this profile request was pending.
      const resolvedDisplayName = normalizeDisplayName(json?.display_name || nextName);
      if (json?.user_id === user.id) {
        rememberOwnDisplayName?.(user.id, authOwnerGeneration, json.display_name);
      }
      read.edited = true;
      const updatedProfile = { ...read.snapshot, displayName: resolvedDisplayName || nextName };
      read.snapshot = updatedProfile;
      if (screenReadCache) screenReadCache.ownProfile = updatedProfile;
      setProfile(updatedProfile);
      setNameDraft(resolvedDisplayName || nextName);
      setNameEditOpen(false);
      setNameError("");
      Alert.alert("更新完了", "ユーザー名を更新しました。");
    } catch (e) {
      if (request.signal.aborted || e?.name === "AccountChangedError") return;
      const displayNameMessage = mapDisplayNameConflictMessage(e) || String(e?.message || e);
      if (displayNameMessage === DISPLAY_NAME_TAKEN_MESSAGE) {
        setNameError(displayNameMessage);
      }
      console.warn("profile update error:", e);
      Alert.alert("更新に失敗しました", displayNameMessage);
    } finally {
      if (!request.signal.aborted) setNameSaving(false);
    }
  };

  const onCopyShareCode = async () => {
    const code = String(shareCode || "").trim();
    if (!code) {
      Alert.alert("準備中", "ユーザーIDがまだ取得できていません。");
      return;
    }
    try {
      await Share.share({ message: code });
    } catch (e) {
      console.warn("copy share code failed:", e);
    }
  };

  return {
    displayName,
    shareCode,
    connectCode,
    loading,
    unavailable,
    targetConfirmed: shown?.targetConfirmed === true,
    nameDraft,
    setNameDraft,
    nameSaving,
    nameChecking,
    nameError,
    setNameError,
    nameEditOpen,
    openNameEdit,
    closeNameEdit,
    saveDisplayName,
    onCopyShareCode,
  };
}
