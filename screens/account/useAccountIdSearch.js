import { useEffect, useRef, useState } from "react";
import { Keyboard } from "react-native";

import { useAuth } from "../../AuthContext";
import { useOwnerRequestScope } from "../../hooks/useOwnerRequestScope";
import { apiGet } from "../../lib/apiClient";
import { buildAccountIdSearchPath } from "../../lib/compat/legacyWireContracts";
import { normalizeDisplayName } from "./accountModel";

export function useAccountIdSearch({ navigation, user }) {
  const [idSearchQuery, setIdSearchQuery] = useState("");
  const [idSearchLoading, setIdSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [idSearchError, setIdSearchError] = useState("");
  const requestRef = useRef(null);
  const { authOwnerGeneration } = useAuth();
  const { scope, isCurrent } = useOwnerRequestScope(user?.id, authOwnerGeneration);
  const idSearchResult = searchResult?.owner === scope.owner && searchResult?.generation === scope.generation
    ? searchResult.value
    : null;

  useEffect(() => {
    setIdSearchLoading(false);
    return () => requestRef.current?.abort();
  }, [scope]);

  useEffect(() => {
    setIdSearchQuery("");
    setSearchResult(null);
    setIdSearchError("");
  }, [scope.owner, scope.generation]);

  const onChangeIdSearchQuery = (value) => {
    requestRef.current?.abort();
    requestRef.current = null;
    setIdSearchQuery(value);
    setIdSearchLoading(false);
    setSearchResult(null);
    setIdSearchError("");
  };

  const navigateToAccount = (nextUserId) => {
    const normalizedUserId = String(nextUserId || "").trim();
    if (!isCurrent(scope) || normalizedUserId !== idSearchResult?.userId || !navigation?.push) return;
    if (navigation.isFocused?.() === false) return;

    Keyboard.dismiss();
    // A new Account route starts at its profile header and keeps the search page available on Back.
    navigation.push("Account", {
      viewedUserId: normalizedUserId,
      userId: normalizedUserId,
      user_id: normalizedUserId,
    });
  };

  const searchUserById = async () => {
    if (!isCurrent(scope) || (requestRef.current && !requestRef.current.signal.aborted)) return;

    const code = idSearchQuery.trim();
    if (!code) {
      setSearchResult(null);
      setIdSearchError("ユーザーIDを入力してください。");
      return;
    }

    const controller = new AbortController();
    requestRef.current = controller;
    const { signal } = controller;
    const isFresh = () => isCurrent(scope) && requestRef.current === controller && !signal.aborted;
    setIdSearchLoading(true);
    setSearchResult(null);
    setIdSearchError("");

    try {
      const json = await apiGet(buildAccountIdSearchPath(code), { expectedUserId: scope.owner, signal });
      if (!isFresh()) return;
      const resolvedUserId = String(json?.user_id || "").trim();

      if (!resolvedUserId) {
        throw new Error("user_id not found");
      }

      setSearchResult({
        owner: scope.owner,
        generation: scope.generation,
        value: {
          userId: resolvedUserId,
          displayName: normalizeDisplayName(json?.display_name) || "（ユーザー名未設定）",
        },
      });
    } catch (e) {
      if (!isFresh()) return;
      if (e?.status === 404) {
        setIdSearchError("該当するユーザーが見つかりませんでした。ユーザーIDを確認してください。");
      } else if (e?.name !== "AccountChangedError") {
        console.warn("AccountScreen: ID search failed", e?.name, e?.status);
        setIdSearchError("検索できませんでした。時間をおいてもう一度お試しください。");
      }
    } finally {
      if (requestRef.current === controller) {
        if (isFresh()) setIdSearchLoading(false);
        requestRef.current = null;
      }
    }
  };

  return {
    idSearchQuery,
    idSearchLoading,
    idSearchResult,
    idSearchError,
    onChangeIdSearchQuery,
    searchUserById,
    navigateToAccount,
  };
}
