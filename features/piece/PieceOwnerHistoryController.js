/** B11 owner-only lifecycle. No body/cache persistence, source or public feed. */
import { PieceApiError, isPieceHistoryRecordOlder, requestPieceOwner } from './pieceApi';
import { readPieceOwnerDisplay, pieceOwnerPermissions } from './pieceOwnerModel';
import { notifyNexusFeedChange } from '../../lib/nexusFeedChanges';

export function createPieceOwnerHistoryController(configuration = {}) {
  const listeners = new Set();
  const empty = () => ({ phase: 'idle', items: [], record: null, nextCursor: null, message: '', code: null });
  let state = empty(), context = null, active = null, deletion = null, disposed = false, blocked = false;
  const deleteUncertainMessage = '削除の結果を確認できませんでした。同じ削除要求で結果を確認できます。';
  const visibilityUncertainMessage = '公開範囲の変更結果を確認できませんでした。同じPieceを読み直して現在の公開範囲を確認できます。';
  const permissions = () => pieceOwnerPermissions(context?.flags);
  const emit = () => { for (const fn of [...listeners]) { try { fn(); } catch {} } };
  const enabled = () => !disposed && !blocked && context?.enabled === true && permissions().read;
  function clear(keepDeletion = false, keepDetail = false) {
    const previous = active;
    const retry = keepDetail && !deletion ? state.detailRetry || previous?.detailRetry : null;
    active = null;
    deletion = keepDeletion && deletion ? { ...deletion, token: Object.freeze({}) } : null;
    state = empty();
    if (deletion) state = { ...empty(), phase: 'unavailable',
      code: 'PIECE_TEMPORARILY_UNAVAILABLE', message: deleteUncertainMessage };
    else if (retry) state = { ...empty(), phase: 'unavailable',
      code: 'PIECE_TEMPORARILY_UNAVAILABLE',
      message: retry.message || 'Pieceを読み込めませんでした。もう一度読み込んでください。',
      detailRetry: { ...retry, token: Object.freeze({}) } };
    // Abort listeners can synchronously change the owner/context. Finish all
    // state writes first so that a nested clear cannot be overwritten.
    previous?.abort.abort();
  }
  function setContext(next) {
    const snapshot = { enabled: next?.enabled === true && typeof next?.expectedUserId === 'string' && !!next.expectedUserId,
      expectedUserId: next?.expectedUserId, savedPieceId: typeof next?.savedPieceId === 'string' ? next.savedPieceId : null,
      exportEnabled: next?.flags?.piece_v2_export_enabled === true,
      suspended: next?.suspended === true, flags: pieceOwnerPermissions(next?.flags) };
    // Compare effective permissions, not mutable caller-owned objects.
    const stamp = JSON.stringify(snapshot);
    if (context?.stamp === stamp) return;
    // Preserve only the body-free idempotency identity across a temporary
    // lifecycle/runtime pause. A settled permission or owner/route change
    // discards it; the stored request never includes a record body.
    const keepDeletion = !!deletion && context?.expectedUserId === snapshot.expectedUserId &&
      context?.savedPieceId === snapshot.savedPieceId && (snapshot.flags.delete || snapshot.suspended);
    // A paused detail read or uncertain visibility mutation retains only its
    // selected ID and body-free visibility context. No PATCH is replayed.
    const keepDetail = !blocked && context?.expectedUserId === snapshot.expectedUserId &&
      context?.savedPieceId === snapshot.savedPieceId && (context?.suspended || snapshot.suspended) &&
      (snapshot.enabled || snapshot.suspended) &&
      (snapshot.flags.read || snapshot.suspended);
    blocked = false;
    context = { stamp, enabled: snapshot.enabled, expectedUserId: snapshot.expectedUserId,
      savedPieceId: snapshot.savedPieceId,
      suspended: snapshot.suspended,
      flags: { piece_v2_owner_read_enabled: snapshot.flags.read,
        piece_v2_visibility_toggle_enabled: snapshot.flags.visibility,
        piece_v2_public_write_enabled: snapshot.flags.publish, piece_v2_delete_enabled: snapshot.flags.delete } };
    clear(keepDeletion, keepDetail);
    emit();
  }
  const current = ticket => enabled() && active === ticket && context === ticket.context;
  function getView() {
    if (!enabled()) return Object.freeze({ ...empty(), phase: 'hidden', permissions: pieceOwnerPermissions(), canRetryDelete: false, canRetryDetail: false });
    const canRetryDelete = !active && !!deletion && state.code === 'PIECE_TEMPORARILY_UNAVAILABLE' && permissions().delete;
    const canRetryDetail = !active && !deletion && !!state.detailRetry && state.code === 'PIECE_TEMPORARILY_UNAVAILABLE';
    const { detailRetry, historyNotice, ...display } = state;
    return Object.freeze({ ...display, items: Object.freeze([...state.items]), permissions: permissions(),
      canRetryDelete, deleteRetryToken: canRetryDelete ? deletion.token : null,
      canRetryDetail, detailRetryToken: canRetryDetail ? detailRetry.token : null });
  }
  function newDeleteKey() {
    const bytes = new Uint8Array(24);
    globalThis.crypto.getRandomValues(bytes);
    return 'piece-delete-' + Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
  }
  async function run(action, value, { key = null, notice = '', visibilityReceipt = null, previousVisibilityScope = null,
    historyNotice = null } = {}) {
    if (!enabled() || active) return;
    let abort;
    try { abort = new AbortController(); } catch { return; }
    const previousRecord = action === 'visibility' ? state.record : null;
    const retryVisibilityScope = previousRecord?.visibility_scope ?? previousVisibilityScope;
    const ticket = { abort, context,
      ...(action === 'detail' || action === 'visibility' ? {
        detailRetry: { pieceId: value.piece_id, notice: action === 'detail' ? notice : '',
          visibilityReceipt, previousVisibilityScope: retryVisibilityScope,
          ...(retryVisibilityScope && !notice ? { message: visibilityUncertainMessage } : {}) },
      } : {}) };
    active = ticket;
    const previousPage = action === 'history' && value.cursor !== null ? state : null;
    // Hide stale data while reading/mutating; never display a write as done
    // until the closed server acknowledgement has passed validation.
    state = { ...empty(), phase: 'loading', message: historyNotice?.message ?? '' }; emit();
    if (!current(ticket)) return;
    try {
      const result = await requestPieceOwner(action, value, { expectedUserId: context.expectedUserId,
        idempotencyKey: key, signal: abort.signal, postedOnly: action === 'history' && configuration.postedOnly === true });
      if (!current(ticket)) return;
      if (action === 'history') {
        const incoming = result.items.map(readPieceOwnerDisplay);
        const priorItems = previousPage?.items;
        if (priorItems && incoming.length &&
            !isPieceHistoryRecordOlder(incoming[0], priorItems[priorItems.length - 1])) {
          throw new PieceApiError('PIECE_TEMPORARILY_UNAVAILABLE');
        }
        const items = priorItems ? [...priorItems, ...incoming] : incoming;
        if (new Set(items.map(item => item.piece_id)).size !== items.length) throw new PieceApiError('PIECE_TEMPORARILY_UNAVAILABLE');
        const message = historyNotice && !items.some(item => item.piece_id === historyNotice.pieceId)
          ? historyNotice.message : '';
        state = { ...empty(), phase: 'history', items, nextCursor: result.next_cursor, message };
      } else if (action === 'detail') {
        const record = readPieceOwnerDisplay(result);
        const confirmed = visibilityReceipt && record.piece_id === visibilityReceipt.piece_id &&
          record.visibility_scope === visibilityReceipt.visibility_scope && record.row_version === visibilityReceipt.row_version;
        let message = visibilityReceipt && !confirmed ? '状態が変わったため、最新のPieceを取得しました。' : notice;
        if (previousVisibilityScope) {
          message = message || (record.visibility_scope === 'public' ? '現在、このピースは投稿されています。' : '現在、このピースは非公開です。');
          if (record.visibility_scope !== previousVisibilityScope) {
            notifyNexusFeedChange(ticket.context.expectedUserId, ['piece']);
            if (!current(ticket)) return;
          }
        }
        state = { ...empty(), phase: 'detail', record, message, visibilityConfirmation: confirmed ? visibilityReceipt : null };
      } else if (action === 'delete') {
        const wasPublic = deletion?.wasPublic;
        deletion = null;
        state = { ...empty(), phase: 'idle', deletedPieceId: result.piece_id,
          message: 'ピースを削除しました。使用済みの画像化回数は戻りません。' };
        if (wasPublic) notifyNexusFeedChange(ticket.context.expectedUserId, ['piece']);
      } else {
        // Fetch the current saved record after visibility acknowledgement.
        notifyNexusFeedChange(ticket.context.expectedUserId, ['piece']);
        if (!current(ticket)) return;
        active = null;
        await run('detail', { piece_id: value.piece_id }, { notice: '公開範囲を変更しました。', visibilityReceipt: result });
        return;
      }
    } catch (error) {
      if (!current(ticket)) return;
      const code = error instanceof PieceApiError ? error.code : 'PIECE_TEMPORARILY_UNAVAILABLE';
      if (previousPage && error instanceof PieceApiError && error.ownerHistoryTransportUncertain === true) {
        state = { ...previousPage, message: '続きを読み込めませんでした。もう一度お試しください。' };
        active = null; emit(); return;
      }
      if (previousRecord && code === 'PIECE_PUBLICATION_NOT_ALLOWED') {
        state = { ...empty(), phase: 'detail', record: previousRecord, message: error.message };
        active = null; emit(); return;
      }
      state = { ...empty(), phase: 'unavailable', code, message: new PieceApiError(code).message };
      if ((action === 'detail' || action === 'visibility') && code === 'PIECE_TEMPORARILY_UNAVAILABLE') {
        // A failed read/mutation drops the old body but retains its selected
        // target. Only an acknowledged mutation owns a success notice.
        state.detailRetry = { ...ticket.detailRetry, token: Object.freeze({}) };
      }
      if (code === 'PIECE_TEMPORARILY_UNAVAILABLE') {
        if (historyNotice) {
          state.historyNotice = historyNotice;
          state.message = `${historyNotice.message}\n投稿履歴を読み込めませんでした。もう一度読み込んでください。`;
        } else {
          state.message = action === 'delete' ? deleteUncertainMessage
            : ticket.detailRetry?.message || 'Pieceを読み込めませんでした。もう一度読み込んでください。';
        }
      }
      if (code !== 'PIECE_TEMPORARILY_UNAVAILABLE') deletion = null;
      if (code === 'PIECE_CONFLICT' && (action === 'visibility' || action === 'delete')) {
        active = null;
        await run('detail', { piece_id: value.piece_id }, {
          notice: '状態が変わっていたため、最新のPieceを取得しました。内容を確認してから操作してください。',
          previousVisibilityScope: previousRecord?.visibility_scope,
        });
        return;
      }
      if (code === 'PIECE_FEATURE_DISABLED' || code === 'PIECE_AUTH_REQUIRED') {
        blocked = true; deletion = null;
        if (code === 'PIECE_FEATURE_DISABLED') {
          try { Promise.resolve(configuration.onFeatureDisabled?.()).catch(() => {}); } catch {}
        }
      }
    }
    if (active === ticket) { active = null; emit(); }
  }
  function loadHistory() {
    if (!enabled() || active || deletion) return;
    // Posted history replaces private detail. Keep its visibility notice on return.
    const historyNotice = configuration.postedOnly === true && state.record?.visibility_scope === 'private' && state.message
      ? { pieceId: state.record.piece_id, message: state.message }
      : state.historyNotice;
    return run('history', { cursor: null }, { historyNotice });
  }
  function loadMore(cursor = state.nextCursor) {
    if (state.phase === 'history' && cursor && cursor === state.nextCursor) return run('history', { cursor });
  }
  function openDetail(id) {
    if (!enabled() || active || deletion) return;
    // A saved-entry target is independently owner-authenticated by detail GET;
    // it does not require fetching every history page to locate the new record.
    if (id !== context?.savedPieceId && id !== state.record?.piece_id &&
        !state.items.some(item => item.piece_id === id)) return;
    return run('detail', { piece_id: id });
  }
  function replaceAppearanceDetail(previous, checked) {
    if (!enabled() || active || deletion || state.phase !== 'detail' || state.record !== previous ||
        checked.piece_id !== previous.piece_id || checked.row_version <= previous.row_version ||
        checked.visibility_scope !== previous.visibility_scope ||
        checked.piece_text_hash !== previous.piece_text_hash ||
        checked.content_payload_hash !== previous.content_payload_hash ||
        checked.renderer_version !== previous.renderer_version) return false;
    // The caller just obtained this exact snapshot through the owner detail
    // endpoint and matched it to the appearance the owner chose.
    state = { ...empty(), phase: 'detail', record: checked };
    emit();
    return true;
  }
  function setVisibility(scope) {
    const record = state.record;
    if (state.phase !== 'detail' || !record || !permissions().visibility ||
        !['private', 'public'].includes(scope) || scope === record.visibility_scope ||
        scope === 'public' && !permissions().publish) return;
    return run('visibility', { piece_id: record.piece_id, expected_row_version: record.row_version, visibility_scope: scope });
  }
  function retryDetail(token) {
    if (!getView().canRetryDetail || token !== state.detailRetry.token) return;
    const retry = state.detailRetry;
    return run('detail', { piece_id: retry.pieceId }, retry);
  }
  // The UI must pass the exact record the user confirmed, not a later record.
  function deleteConfirmed(record) {
    if (!enabled() || active || state.phase !== 'detail' || record !== state.record || !permissions().delete) return;
    try {
      deletion = { value: { piece_id: record.piece_id, expected_row_version: record.row_version },
        key: newDeleteKey(), token: Object.freeze({}), wasPublic: record.visibility_scope === 'public' };
    } catch {
      state = { ...empty(), phase: 'unavailable', message: '削除を開始できませんでした。履歴からもう一度確認してください。' }; emit(); return;
    }
    return run('delete', deletion.value, { key: deletion.key });
  }
  function retryDelete(token = deletion?.token) {
    if (getView().canRetryDelete && token === deletion.token) return run('delete', deletion.value, { key: deletion.key });
  }
  function close() { clear(); emit(); }
  function dispose() { disposed = true; clear(); listeners.clear(); context = null; }
  return Object.freeze({ setContext, getView, loadHistory, loadMore, openDetail, retryDetail, replaceAppearanceDetail, setVisibility,
    deleteConfirmed, retryDelete, close, dispose,
    subscribe: fn => { listeners.add(fn); return () => listeners.delete(fn); } });
}
