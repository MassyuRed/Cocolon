import React from 'react';
import { Alert, AppState, Platform, View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { useAuth } from '../AuthContext';
import { useAppRuntime } from '../AppRuntimeContext';
import { useTutorial } from '../TutorialContext';
import { createPieceOwnerHistoryController } from '../features/piece/PieceOwnerHistoryController';
import { PieceApiError, hasPiecePlusEditorOptions, requestPieceOwner } from '../features/piece/pieceApi';
import { consumePiecePublication, readPieceOwnerDisplay } from '../features/piece/pieceOwnerModel';
import { preparePieceNativeSavedDisplay } from '../features/piece/pieceLayout';
import { canRenderPieceSavedImage } from '../features/piece/pieceRenderer';
import { isPieceExpandedAppearance, PIECE_LAYOUT_EDIT_DEFAULTS, PIECE_THEME_APPEARANCE_DEFAULTS, pieceRecipeWithSelection } from '../features/piece/piecePalette';
import { pieceVisualRecipeHash } from '../features/piece/piecePreviewModel';
import Button from '../components/CocolonButton';
import { useTheme } from '../theme/ThemeContext';
import { makeUiTokens } from '../ui/uiTokens';
import PieceExportCanvas from '../components/piece/PieceExportCanvas';
import PiecePreviewModal from '../components/piece/PiecePreviewModal';
import NexusPieceCard from './nexus/NexusPieceCard';
import { isPieceV2Post, resolvePieceOwnerUserId, resolvePieceQInstanceId } from './nexus/nexusHistoryModel';

const h = React.createElement;
const flagNames = ['piece_v2_owner_read_enabled', 'piece_v2_visibility_toggle_enabled',
  'piece_v2_public_write_enabled', 'piece_v2_delete_enabled', 'piece_v2_export_enabled'];
const savedPieceUnavailable = '保存したピースを確認できませんでした。もう一度読み込んでください。';
const imageFitUnavailable = 'この設定では画像を準備できませんでした。別の設定を選んでください。';

export class PieceOwnerHistoryHost extends React.Component {
  constructor(props) {
    super(props);
    this.state = { revision: 0 };
    this.mounted = false; this.foreground = false; this.controller = null; this.binding = null;
    this.requestedSavedTarget = null; this.deletedSavedTarget = null; this.exportAttempt = null; this.exportMessage = null; this.exportSerial = 0;
    this.exportOperation = null; this.exportStopStamp = null;
    this.imageEditor = null; this.imageEditorDismissal = null;
    this.pendingSavedAction = null; this.lastPublicationConfirmation = null;
    this.actionConfirmation = null; this.actionFinished = false;
    this.actionMessage = null;
    this.actionPublication = null;
    this.publicationRetryRecord = null;
    this.pendingHistoryRefresh = false;
  }
  savedTarget() {
    const value = this.props.savedPiece;
    const keys = value && Object.keys(value).sort().join();
    const actions = this.props.actionOnly && !this.props.creationAction ? ['image', 'delete'] : ['post', 'image'];
    if (!value || typeof value !== 'object' || Array.isArray(value) ||
        (this.props.actionOnly && !actions.includes(value.initialAction)) ||
        (keys !== 'expectedUserId,pieceId' &&
          (keys !== 'expectedUserId,initialAction,pieceId' || !actions.includes(value.initialAction)) &&
          (keys !== 'expectedUserId,initialAction,pieceId,publicationToken' || !actions.includes('post') || value.initialAction !== 'post' ||
            typeof value.publicationToken !== 'string' || !/^piece-publication-[0-9a-f]{32}$/.test(value.publicationToken))) ||
        typeof value.pieceId !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value.pieceId) ||
        value.pieceId === '00000000-0000-0000-0000-000000000000' ||
        typeof value.expectedUserId !== 'string' || !value.expectedUserId.trim()) return null;
    return { pieceId: value.pieceId, expectedUserId: value.expectedUserId,
      ...(value.initialAction ? { initialAction: value.initialAction } : {}),
      ...(value.publicationToken ? { publicationToken: value.publicationToken } : {}) };
  }
  targetKey() {
    return this.props.savedPiece == null ? null : JSON.stringify(this.savedTarget() || 'invalid');
  }
  stamp() {
    return JSON.stringify([this.props.owner, this.props.enabled, this.props.flags, this.targetKey(),
      this.props.actionOnly === true, this.props.creationAction === true, this.props.runtimePending === true]);
  }
  current() {
    return this.mounted && !this.actionFinished && this.foreground && this.props.enabled === true &&
      this.props.runtimePending !== true &&
      !!this.props.owner && this.binding === this.stamp() &&
      (this.props.savedPiece == null || this.savedTarget()?.expectedUserId === this.props.owner);
  }
  componentDidMount() {
    this.mounted = true; this.foreground = AppState.currentState === 'active';
    this.controller = createPieceOwnerHistoryController({ postedOnly: this.props.postedOnly === true, onFeatureDisabled: () => {
      if (this.current()) return this.props.refreshRuntime?.();
    } });
    this.unsubscribe = this.controller.subscribe(() => {
      const view = this.controller.getView();
      const deleted = view.deletedPieceId;
      if (deleted && this.current() && deleted === this.savedTarget()?.pieceId) {
        this.deletedSavedTarget = this.targetKey();
        if (this.props.actionOnly) this.finishAction(deleted);
      }
      this.syncExportContext();
      if (this.mounted) this.setState(s => ({ revision: s.revision + 1 }));
      if (this.current() && view.phase === 'detail') this.onDetailReady(view);
      if (this.pendingHistoryRefresh && view.phase !== 'loading') this.refreshPublishedHistory();
    });
    this.appSubscription = AppState.addEventListener('change', state => {
      this.foreground = state === 'active';
      if (!this.foreground && this.exportOperation?.phase === 'running') this.exportOperation.suspended = true;
      this.binding = null; this.cancelExport(); this.cancelImageEditor(); this.sync();
    });
    this.sync();
  }
  componentDidUpdate() { this.sync(); }
  componentWillUnmount() {
    this.mounted = false; this.exportOperation = null; this.cancelExport(); this.cancelImageEditor();
    this.unsubscribe?.(); this.appSubscription?.remove(); this.controller?.dispose();
  }
  sync() {
    if (!this.mounted) return;
    this.syncExportContext();
    if ((this.imageEditor && !this.imageEditorCurrent(this.imageEditor)) ||
        (this.imageEditorDismissal && (!this.current() || !this.presentationActive() ||
          this.stamp() !== this.imageEditorDismissal.stamp))) this.cancelImageEditor();
    const next = this.stamp();
    if (next === this.binding) {
      void this.restoreCancelledEditor(this.exportOperation);
      return;
    }
    this.pendingSavedAction = null;
    this.actionConfirmation = null;
    this.actionMessage = null;
    this.publicationRetryRecord = null;
    if (this.actionPublication?.targetKey !== this.targetKey() || this.actionPublication?.owner !== this.props.owner) {
      this.actionPublication = null;
    }
    this.pendingHistoryRefresh = false;
    this.binding = next;
    const target = this.savedTarget(), targetKey = this.targetKey();
    if (targetKey === null) this.requestedSavedTarget = null;
    if (this.deletedSavedTarget !== targetKey) this.deletedSavedTarget = null;
    // A target-only route change must also hide/abort the previous record.
    this.controller.setContext({ enabled: this.current(), expectedUserId: this.props.owner,
      suspended: this.presentationActive() === true &&
        (!this.foreground || AppState.currentState !== 'active' || this.props.runtimePending === true),
      flags: this.props.flags, savedPieceId: target && target.expectedUserId === this.props.owner ? target.pieceId : null });
    // The navigation tap requests this read once. Background/flag refresh drops
    // the body; coming back offers an explicit same-ID read, not an auto retry.
    if (target && this.current() && this.controller.getView().phase !== 'hidden' &&
        this.requestedSavedTarget !== targetKey && this.deletedSavedTarget !== targetKey) {
      this.requestedSavedTarget = targetKey;
      if (target.initialAction) this.pendingSavedAction = target;
      void this.controller.openDetail(target.pieceId);
    } else if (targetKey === null && this.current() && this.props.postedOnly &&
        !this.controller.getView().canRetryDetail) void this.controller.loadHistory();
    void this.restoreCancelledEditor(this.exportOperation);
    this.setState(s => ({ revision: s.revision + 1 }));
  }
  openSavedDetail(targetKey, pieceId) {
    if (this.current() && targetKey === this.targetKey() && targetKey !== this.deletedSavedTarget &&
        pieceId === this.savedTarget()?.pieceId) {
      return this.act('openDetail', pieceId);
    }
  }
  finishAction(deletedPieceId) {
    if (!this.mounted || !this.props.actionOnly || this.actionFinished) return;
    this.actionFinished = true;
    this.props.onActionFinished?.(deletedPieceId);
  }
  refreshPublishedHistory() {
    if (!this.current() || !this.props.inline || !this.props.postedOnly || this.props.actionOnly) return;
    this.pendingHistoryRefresh = this.controller.getView().phase === 'loading';
    if (!this.pendingHistoryRefresh) void this.controller.loadHistory();
  }
  retrySavedAction() {
    const target = this.savedTarget();
    if (!this.current() || !this.presentationActive() || !target) return;
    this.pendingSavedAction = target;
    const view = this.controller.getView();
    if (view.canRetryDetail) return this.act('retryDetail', view.detailRetryToken);
    return this.openSavedDetail(this.targetKey(), target.pieceId);
  }
  onDetailReady(view) {
    const saved = this.savedTarget();
    const confirmation = view.visibilityConfirmation;
    if (confirmation?.visibility_scope === 'public' && confirmation !== this.lastPublicationConfirmation) {
      this.lastPublicationConfirmation = confirmation;
      Alert.alert('投稿完了', 'ピース画面の「投稿」に掲載されました。', [{ text: '閉じる' }]);
      if (this.props.creationAction && saved?.initialAction === 'post') {
        this.finishAction();
        return;
      }
    }
    if (this.props.postedOnly && view.record.visibility_scope === 'private' && saved?.pieceId !== view.record.piece_id) {
      void this.controller.loadHistory();
      return;
    }
    const target = this.pendingSavedAction;
    if (!target || target.pieceId !== view.record.piece_id || target.expectedUserId !== this.props.owner) return;
    this.pendingSavedAction = null;
    if (!this.presentationActive() || !this.canUseActionRecord(view.record)) return;
    if (target.initialAction === 'post') {
      if (view.record.visibility_scope === 'public') {
        if (this.props.creationAction) {
          Alert.alert('投稿済み', 'このピースは「投稿」に掲載されています。', [{ text: '閉じる' }]);
          this.finishAction();
        }
      } else if (this.approvedPublicationFor(view.record)) {
        this.publicationRetryRecord = view.record;
        this.setState(s => ({ revision: s.revision + 1 }));
      } else if (view.permissions.publish && consumePiecePublication(target.publicationToken, this.props.owner, view.record)) {
        this.actionPublication = { targetKey: this.targetKey(), owner: this.props.owner,
          textHash: view.record.piece_text_hash, contentHash: view.record.content_payload_hash };
        void this.act('setVisibility', 'public');
      } else {
        this.actionMessage = '投稿を確認できませんでした。元の記録からもう一度作成してください。';
        this.setState(s => ({ revision: s.revision + 1 }));
      }
    } else if (target.initialAction === 'image') {
      void this.openImageEditor(view.record);
    } else if (target.initialAction === 'delete' && this.props.actionOnly && view.permissions.delete) {
      this.confirmDelete(view.record);
    }
  }
  canUseActionRecord(record) {
    return !!record && (!this.props.actionOnly || record.visibility_scope === 'public' ||
      (this.props.creationAction && this.savedTarget()?.pieceId === record.piece_id));
  }
  approvedPublicationFor(record) {
    const approval = this.actionPublication;
    return !!approval && approval.targetKey === this.targetKey() && approval.owner === this.props.owner &&
      record?.piece_id === this.savedTarget()?.pieceId && record?.visibility_scope === 'private' &&
      record.piece_text_hash === approval.textHash && record.content_payload_hash === approval.contentHash;
  }
  act(action, ...args) {
    if (!this.current() || (this.props.inline && this.props.visible === false)) return;
    if (action === 'openDetail' && this.exportOperation &&
        args[0] !== this.exportOperation.pieceId) this.exportOperation = null;
    if (action === 'openDetail' && this.props.inline) this.props.scrollToHistoryTop?.();
    return this.controller[action](...args);
  }
  exportIdentity(record) {
    return JSON.stringify([record.piece_id, record.row_version, record.piece_text_hash,
      record.content_payload_hash, record.visual_recipe_hash, record.renderer_version]);
  }
  exportFlags() {
    return JSON.stringify(flagNames.map(name => this.props.flags?.[name] === true));
  }
  presentationActive() {
    return (!this.props.inline || this.props.visible !== false) && (this.props.presentationActive ?? this.props.enabled);
  }
  ownsExportOperation(operation) {
    if (!operation) return false;
    const settled = this.foreground && AppState.currentState === 'active' && this.props.runtimePending !== true;
    const record = this.controller?.getView().record;
    return this.mounted && this.presentationActive() === true && this.props.owner === operation.owner &&
      this.targetKey() === operation.targetKey && (!settled ||
        this.props.enabled === true && this.exportFlags() === operation.flags) &&
      (!record || this.exportIdentity(record) === operation.identity);
  }
  syncExportOperation() {
    if (!this.ownsExportOperation(this.exportOperation)) this.exportOperation = null;
    else if (this.exportOperation?.phase === 'running' &&
        (!this.foreground || this.props.runtimePending === true)) this.exportOperation.suspended = true;
  }
  exportOperationFor(record) {
    const operation = this.exportOperation;
    return this.ownsExportOperation(operation) && record &&
      operation.identity === this.exportIdentity(record) ? operation : null;
  }
  async restoreCancelledEditor(operation) {
    if (!operation?.fromEditor || operation.outcome !== 'cancelled' || operation.restoring ||
        !this.current() || !this.ownsExportOperation(operation) || this.imageEditor) return;
    operation.restoring = true;
    // The system activity may have backgrounded Emlis and discarded the
    // original editor. Restart it from a fresh same-owner read on return.
    await this.controller.openDetail(operation.pieceId);
    if (this.exportOperation !== operation) return;
    operation.restoring = false;
    if (!this.current()) return;
    this.exportOperation = null;
    const view = this.controller.getView();
    if (view.phase === 'detail' && view.record.piece_id === operation.pieceId) {
      void this.openImageEditor(view.record);
    } else this.setState(s => ({ revision: s.revision + 1 }));
  }
  exportOutcomeMessage(outcome, action) {
    if (outcome === 'unconfirmed') return action === 'saveToPhotos'
      ? '写真への保存結果を確認できませんでした。写真アプリで保存済みか確認できます。'
      : '共有結果を確認できませんでした。';
    return outcome === 'saved_to_photos' ? '写真に保存しました。'
      : outcome === 'cancelled' ? '共有をキャンセルしました。' : '共有画面を閉じました。';
  }
  exportCurrent(attempt) {
    const view = this.controller?.getView();
    return !!attempt && this.exportAttempt === attempt && this.current() && this.presentationActive() &&
      this.props.flags?.piece_v2_export_enabled === true && view?.phase === 'detail' &&
      view.record === (attempt.editor?.anchor ?? attempt.displayed) && this.stamp() === attempt.stamp &&
      (!attempt.editor || this.imageEditor === attempt.editor);
  }
  imageEditorCurrent(editor) {
    const view = this.controller?.getView();
    return !!editor && this.imageEditor === editor && this.current() && this.presentationActive() &&
      this.props.flags?.piece_v2_export_enabled === true && this.stamp() === editor.stamp &&
      view?.phase === 'detail' && view.record === editor.anchor;
  }
  cancelImageEditor() {
    const editor = this.imageEditor; this.imageEditor = null;
    this.imageEditorDismissal = null;
    editor?.abort.abort();
  }
  canStartImagePreparation(record, editor = null) {
    const view = this.controller?.getView();
    const displayed = editor?.anchor ?? record;
    return this.current() && this.presentationActive() && view?.phase === 'detail' && view.record === displayed &&
      this.canUseActionRecord(displayed) &&
      this.props.flags?.piece_v2_export_enabled === true && canRenderPieceSavedImage(record.renderer_version) &&
      this.imageEditor === editor && !this.imageEditorDismissal && !this.exportAttempt?.busy &&
      this.exportOperationFor(displayed)?.phase !== 'running' &&
      this.exportStopStamp !== this.stamp() && !(this.exportMessage?.displayed === displayed && this.exportMessage.needsReread);
  }
  async openImageEditor(record) {
    if (!this.canStartImagePreparation(record)) return;
    this.cancelExport();
    const editor = { anchor: record, record, stamp: this.stamp(), busy: true, capabilities: null,
      abort: new AbortController(), needsRefresh: false, message: '', draft: null, fit: null, unfittedRecipes: new Set() };
    editor.onFit = (next, previous) => {
      const candidate = editor.draft ?? editor.record;
      if (!this.imageEditorCurrent(editor) || (next
        ? next.key !== preparePieceNativeSavedDisplay(candidate)?.key || !next.isCurrent()
        : previous !== editor.fit)) return;
      editor.fit = next;
      if (next && editor.unfittedRecipes.delete(candidate.visual_recipe_hash) && editor.message === imageFitUnavailable) {
        editor.message = '';
      }
      this.setState(s => ({ revision: s.revision + 1 }));
    };
    editor.onUnfitted = candidate => {
      if (!this.imageEditorCurrent(editor) || editor.busy || !editor.draft || candidate !== editor.draft ||
          editor.unfittedRecipes.has(candidate.visual_recipe_hash)) return;
      editor.unfittedRecipes.add(candidate.visual_recipe_hash);
      editor.fit = null;
      editor.message = imageFitUnavailable;
      this.setState(s => ({ revision: s.revision + 1 }));
    };
    this.imageEditor = editor;
    this.setState(s => ({ revision: s.revision + 1 }));
    try {
      const result = await requestPieceOwner('appearance', { piece_id: record.piece_id },
        { expectedUserId: this.props.owner, signal: editor.abort.signal });
      if (!this.imageEditorCurrent(editor)) return;
      if (result.row_version === record.row_version) editor.capabilities = result.plan_capabilities;
      else {
        editor.needsRefresh = true;
        editor.message = 'ピースが更新されました。詳細を読み直してから、もう一度画像の設定を開いてください。';
      }
    } catch (error) {
      if (this.imageEditorCurrent(editor)) {
        if (error?.code === 'PIECE_FEATURE_DISABLED') {
          this.stopImageExport(editor.anchor, editor.stamp);
          return;
        }
        editor.needsRefresh = error?.code === 'PIECE_NOT_FOUND';
        editor.message = editor.needsRefresh ? savedPieceUnavailable :
          '画像設定を読み込めませんでした。保存済みの見た目で画像を準備できます。';
      }
    } finally {
      if (this.imageEditorCurrent(editor)) {
        editor.busy = false;
        this.setState(s => ({ revision: s.revision + 1 }));
      }
    }
  }
  chooseImageAppearance(editor, visualSelection) {
    if (!this.imageEditorCurrent(editor) || editor.busy || editor.sharing || !editor.capabilities) return;
    if (this.exportAttempt?.editor === editor) this.cancelExport();
    const record = editor.record, caps = editor.capabilities;
    const selection = { ...visualSelection };
    for (const [field, allowed] of Object.entries({ theme_id: caps.theme_ids,
      aspect_ratio: caps.aspect_ratios, branding_mode: caps.branding_modes })) {
      const keepTheme = field === 'theme_id' && hasPiecePlusEditorOptions(caps) && selection.theme_id === record.visual_recipe.theme.theme_id;
      if (!allowed.includes(selection[field]) && !keepTheme) selection[field] = allowed[0];
    }
    if (caps.aspect_ratios.length === 1 && caps.aspect_ratios[0] === '9:16' &&
        !caps.text_sizes?.includes(selection.text_size)) delete selection.text_size;
    const recipe = pieceRecipeWithSelection(record.visual_recipe, {
      font_style_id: null, text_color_id: null, text_color: null, background_color: null,
      text_alignment: null, text_size: null, ...PIECE_THEME_APPEARANCE_DEFAULTS,
      ...PIECE_LAYOUT_EDIT_DEFAULTS, ...selection,
    });
    const visualRecipeHash = pieceVisualRecipeHash(recipe);
    if (visualRecipeHash === editor.draft?.visual_recipe_hash) return;
    const draft = { ...record, visual_recipe: recipe, visual_recipe_hash: visualRecipeHash };
    if (!preparePieceNativeSavedDisplay(draft)) return;
    editor.draft = visualRecipeHash === record.visual_recipe_hash ? null : draft;
    editor.selection = editor.draft ? selection : null;
    editor.fit = null;
    editor.message = editor.draft && editor.unfittedRecipes.has(visualRecipeHash) ? imageFitUnavailable : '';
    this.setState(s => ({ revision: s.revision + 1 }));
  }
  async applyImageAppearance(editor) {
    if (!this.imageEditorCurrent(editor) || editor.busy || !editor.draft || editor.fit?.isCurrent() !== true) return false;
    const record = editor.record, draft = editor.draft;
    editor.needsRefresh = true; editor.busy = true; editor.message = '画像設定を反映しています。';
    this.setState(s => ({ revision: s.revision + 1 }));
    const options = { expectedUserId: this.props.owner, signal: editor.abort.signal };
    try {
      const saved = await requestPieceOwner('changeAppearance', { piece_id: record.piece_id,
        expected_row_version: record.row_version, visual_selection: editor.selection }, options).catch(error => {
        if (error?.code === 'PIECE_FEATURE_DISABLED' && this.imageEditorCurrent(editor)) {
          this.stopImageExport(editor.anchor, editor.stamp);
        }
        if (error?.code !== 'PIECE_TEMPORARILY_UNAVAILABLE') throw error;
        // The edit may have committed before its response was lost. Verify
        // the next version of this Piece through the usual owner read.
        return null;
      });
      if (!this.imageEditorCurrent(editor)) return false;
      const checked = readPieceOwnerDisplay(await requestPieceOwner('detail', { piece_id: record.piece_id }, options));
      if (!this.imageEditorCurrent(editor)) return false;
      if (checked.row_version !== (saved?.row_version ?? record.row_version + 1) ||
          (saved && checked.visual_recipe_hash !== saved.visual_recipe_hash) || checked.visibility_scope !== record.visibility_scope ||
          checked.visual_recipe_hash !== draft.visual_recipe_hash ||
          checked.piece_text_hash !== record.piece_text_hash || checked.content_payload_hash !== record.content_payload_hash ||
          checked.renderer_version !== record.renderer_version) throw new Error('PIECE_CONFLICT');
      editor.record = checked;
      return true;
    } catch {
      if (this.imageEditorCurrent(editor)) {
        editor.capabilities = null; editor.draft = null; editor.fit = null;
        editor.message = '画像設定の結果を確認できませんでした。詳細を読み直してから、もう一度お試しください。';
      }
      return false;
    } finally {
      if (this.imageEditorCurrent(editor)) {
        editor.busy = false;
        this.setState(s => ({ revision: s.revision + 1 }));
      }
    }
  }
  async shareImageEditor(editor) {
    if (!this.imageEditorCurrent(editor) || editor.busy || editor.sharing ||
        (editor.needsRefresh && !editor.capabilities) ||
        (editor.draft && editor.unfittedRecipes.has(editor.draft.visual_recipe_hash))) return;
    editor.sharing = true;
    editor.shareDispatched = false;
    editor.message = '';
    this.setState(s => ({ revision: s.revision + 1 }));
    const retry = this.exportAttempt;
    if (retry?.editor === editor && retry.target?.isCurrent()) {
      void this.exportImage(retry, 'openShare');
      return;
    }
    if (retry?.editor === editor) this.cancelExport();
    if (editor.draft && !await this.applyImageAppearance(editor)) {
      this.finishEditorSharePreparation(editor);
      return;
    }
    if (!this.imageEditorCurrent(editor)) return;
    // Reuse the verified detail for the confirmed recipe while the editor
    // stays open. Publication state and source text are still bound to it.
    if (editor.record !== editor.anchor) {
      const previous = editor.anchor;
      editor.anchor = editor.record;
      if (!this.controller.replaceAppearanceDetail(previous, editor.record)) {
        editor.anchor = previous;
        this.finishEditorSharePreparation(editor, savedPieceUnavailable, true);
        return;
      }
      editor.needsRefresh = false;
    }
    editor.draft = null;
    editor.selection = null;
    editor.message = '';
    if (this.canStartImagePreparation(editor.record, editor)) {
      void this.prepareExport(editor.record, 'openShare', editor);
    } else this.finishEditorSharePreparation(editor);
  }
  finishEditorSharePreparation(editor, text, needsReread = false) {
    if (!this.imageEditorCurrent(editor)) return;
    editor.sharing = false;
    if (text) editor.message = text;
    if (needsReread) {
      editor.needsRefresh = true;
      editor.capabilities = null;
      editor.fit = null;
    }
    this.setState(s => ({ revision: s.revision + 1 }));
  }
  async closeImageEditor(editor, reload = false) {
    if (!this.imageEditorCurrent(editor) || (editor.busy && editor.needsRefresh) ||
        (editor.sharing && this.exportAttempt?.asset)) return;
    if (this.exportAttempt?.editor === editor) this.cancelExport();
    if (this.props.actionOnly && !reload) {
      this.finishAction();
      return;
    }
    if (this.props.actionOnly && reload) this.pendingSavedAction = this.savedTarget();
    const dismissal = { pieceId: editor.anchor.piece_id, stamp: editor.stamp, needsRefresh: editor.needsRefresh };
    this.cancelImageEditor();
    if (this.props.actionOnly && reload && Platform.OS === 'ios') {
      this.imageEditorDismissal = dismissal;
      this.setState(s => ({ revision: s.revision + 1 }));
    } else {
      this.setState(s => ({ revision: s.revision + 1 }));
      return this.finishImageEditorClose(dismissal);
    }
  }
  async imageEditorDismissed(dismissal) {
    if (this.imageEditorDismissal !== dismissal) return;
    this.imageEditorDismissal = null;
    if (!this.mounted) return;
    this.setState(s => ({ revision: s.revision + 1 }));
    return this.finishImageEditorClose(dismissal);
  }
  async finishImageEditorClose({ pieceId, stamp, needsRefresh }) {
    if (needsRefresh && this.current() && this.presentationActive() && this.stamp() === stamp &&
        this.controller?.getView().record?.piece_id === pieceId) return this.act('openDetail', pieceId);
  }
  failExportAttempt(attempt, text, needsReread = false) {
    this.cancelExport();
    if (attempt.editor) this.finishEditorSharePreparation(attempt.editor, text, needsReread);
    else {
      this.exportMessage = { text, needsReread, displayed: attempt.displayed, stamp: attempt.stamp };
      this.setState(s => ({ revision: s.revision + 1 }));
    }
  }
  cancelExport() {
    const old = this.exportAttempt; this.exportAttempt = null; this.exportMessage = null;
    if (old) { old.abort.abort(); void old.asset?.dispose().catch(() => {}); }
  }
  syncExportContext() {
    if (this.exportStopStamp !== this.stamp()) this.exportStopStamp = null;
    this.syncExportOperation();
    if (this.exportAttempt && !this.exportCurrent(this.exportAttempt)) this.cancelExport();
    if(this.exportMessage && (!this.current() || this.controller?.getView().record!==this.exportMessage.displayed ||
        this.stamp()!==this.exportMessage.stamp))this.exportMessage=null;
  }
  stopExport(attempt) {
    if (!this.exportCurrent(attempt)) return false;
    return this.stopImageExport(attempt.editor?.anchor ?? attempt.displayed, attempt.stamp);
  }
  stopImageExport(record, stamp) {
    // This is an export-only stop. Keep ordinary detail readable, revoke the
    // image editor and attempt, and wait for a runtime refresh.
    this.exportStopStamp = stamp;
    this.exportOperation = null;
    this.cancelImageEditor();
    this.cancelExport();
    // Abort listeners may synchronously change owner, route or runtime. The
    // old stop must not write a notice or refresh that newly selected context.
    const current = () => this.current() && this.stamp() === stamp &&
      this.controller?.getView().record === record &&
      this.exportStopStamp === stamp && this.exportAttempt === null && this.imageEditor === null;
    if (!current()) return true;
    this.exportMessage = { text: '画像の保存・共有は現在利用できません。',
      displayed: record, stamp };
    this.setState(s => ({ revision: s.revision + 1 }));
    if (!current()) return true;
    try { Promise.resolve(this.props.refreshRuntime?.()).catch(() => {}); } catch {}
    return true;
  }
  rereadExportRecord(record) {
    if (!this.current() || this.controller?.getView().record !== record ||
        this.exportMessage?.displayed !== record || this.exportMessage?.needsReread !== true ||
        this.exportMessage.stamp !== this.stamp()) return;
    return this.act('openDetail', record.piece_id);
  }
  startPreparedExport(attempt) {
    if (!this.exportCurrent(attempt) || !attempt.action || attempt.started || attempt.busy ||
        !attempt.job || !attempt.target?.isCurrent()) return;
    attempt.started = true;
    return this.exportImage(attempt, attempt.action);
  }
  async prepareExport(record, action, editor = null) {
    if (!this.canStartImagePreparation(record, editor)) return;
    this.exportOperation = null;
    this.cancelExport();
    const attempt = { displayed: record, stamp: this.stamp(), abort: new AbortController(), serial: ++this.exportSerial, busy: true,
      action, started: false, editor };
    attempt.onTarget = (target, previous) => {
      if (!this.exportCurrent(attempt)) return;
      if (target) attempt.target = target;
      else if (!previous || attempt.target === previous) attempt.target = null;
      const pending = this.startPreparedExport(attempt);
      if (pending) return pending;
      this.setState(s => ({ revision: s.revision + 1 }));
    };
    attempt.onUnavailable = () => {
      if (!this.exportCurrent(attempt)) return;
      // Let a failed owner read take precedence over local layout failure.
      if (!attempt.job) {
        attempt.canvasUnavailable = true;
        return;
      }
      this.failExportAttempt(attempt, '画像を準備できませんでした。もう一度お試しください。');
    };
    this.exportAttempt = attempt;
    this.setState(s => ({ revision: s.revision + 1 }));
    try {
      const { preparePieceExportPrototype } = require('../features/piece/pieceExport');
      const job = await preparePieceExportPrototype({ pieceId: record.piece_id, expectedUserId: this.props.owner,
        signal: attempt.abort.signal, isCurrent: () => this.exportCurrent(attempt), confirmImageUse: true });
      if (!this.exportCurrent(attempt)) return;
      if (this.exportIdentity(job.record) !== this.exportIdentity(record)) {
        attempt.needsReread = true;
        throw new Error('PIECE_TEMPORARILY_UNAVAILABLE');
      }
      attempt.job = job; attempt.busy = false;
      if (attempt.canvasUnavailable) return attempt.onUnavailable();
      void this.startPreparedExport(attempt);
      this.setState(s => ({ revision: s.revision + 1 }));
    } catch (error) {
      if (error?.code === 'PIECE_FEATURE_DISABLED' && this.stopExport(attempt)) return;
      if (this.exportCurrent(attempt)) {
        const missing = error?.code === 'PIECE_NOT_FOUND';
        this.failExportAttempt(attempt, missing ? savedPieceUnavailable : attempt.needsReread === true
          ? '保存済みのPieceが更新されています。同じPieceを読み直してから画像を準備してください。'
          : '画像を準備できませんでした。もう一度お試しください。', missing || attempt.needsReread === true);
      }
    }
  }
  async exportImage(attempt, action) {
    if (!this.exportCurrent(attempt) || attempt.busy || !attempt.job ||
        !['saveToPhotos', 'openShare'].includes(action) || !attempt.target?.isCurrent()) return;
    attempt.busy = true; this.setState(s => ({ revision: s.revision + 1 }));
    let operation;
    try {
      if (!attempt.asset) attempt.asset = await attempt.job.capture(attempt.target);
      if (!this.exportCurrent(attempt)) { await attempt.asset.dispose(); return; }
      // Keep only completion identity when lifecycle invalidation drops the
      // record, canvas and asset. Native effects are never replayed on resume.
      operation = { owner: this.props.owner, pieceId: attempt.displayed.piece_id,
        identity: this.exportIdentity(attempt.displayed), flags: this.exportFlags(),
        targetKey: this.targetKey(), action, phase: 'running', outcome: null, suspended: false,
        fromEditor: !!attempt.editor };
      this.exportOperation = operation;
      const result = attempt.editor ? await attempt.asset.openShare({ onDispatched: () => {
        if (this.exportCurrent(attempt)) {
          attempt.editor.shareDispatched = true;
          this.setState(s => ({ revision: s.revision + 1 }));
        }
      } }) : await attempt.asset[action]();
      this.syncExportOperation();
      if (this.exportOperation === operation) {
        if (['saved_to_photos', 'cancelled', 'share_result_returned'].includes(result?.outcome)) {
          operation.phase = 'complete';
          // A missing/contradictory share response does not establish that the
          // native session ended, even while this screen remained active.
          operation.outcome = attempt.asset.nativeStatus === 'unknown'
            ? 'unconfirmed' : result.outcome;
        } else this.exportOperation = null;
        if (this.mounted) this.setState(s => ({ revision: s.revision + 1 }));
      }
      const confirmed = this.exportOperation === operation && operation.phase === 'complete' &&
        operation.outcome !== 'unconfirmed';
      if (confirmed && attempt.editor && operation.outcome === 'cancelled') {
        if (this.exportCurrent(attempt)) {
          this.exportOperation = null;
          this.cancelExport();
          this.finishEditorSharePreparation(attempt.editor);
        } else void this.restoreCancelledEditor(operation);
        return;
      }
      if (this.exportCurrent(attempt)) {
        const editor = attempt.editor;
        if (editor && confirmed) {
          this.cancelImageEditor();
          this.cancelExport();
          this.setState(s => ({ revision: s.revision + 1 }));
        } else this.failExportAttempt(attempt, this.exportOutcomeMessage(operation.outcome ?? result.outcome, action));
      }
      if (confirmed && this.exportOperation === operation) this.finishAction();
    } catch (error) {
      if (error?.code === 'PIECE_FEATURE_DISABLED' && this.stopExport(attempt)) return;
      this.syncExportOperation();
      const nativeStatus = attempt.asset?.nativeStatus;
      const photoUnconfirmed = action === 'saveToPhotos' && nativeStatus === 'unknown';
      if (operation && this.exportOperation === operation) {
        if (photoUnconfirmed || (operation.suspended && ['started', 'unknown'].includes(nativeStatus))) {
          operation.phase = 'complete'; operation.outcome = 'unconfirmed';
        } else this.exportOperation = null;
        if (this.mounted) this.setState(s => ({ revision: s.revision + 1 }));
      }
      if (this.exportCurrent(attempt)) {
        const { PieceExportReceiptRetryError } = require('../features/piece/pieceExport');
        if (typeof PieceExportReceiptRetryError === 'function' && error instanceof PieceExportReceiptRetryError) {
          attempt.busy = false;
          const text = '画像の確認結果を受け取れませんでした。接続を確認して、もう一度お試しください。';
          if (attempt.editor) this.finishEditorSharePreparation(attempt.editor, text);
          else {
            this.exportMessage = { text, displayed: attempt.displayed, stamp: attempt.stamp };
            this.setState(s => ({ revision: s.revision + 1 }));
          }
          return;
        }
        const missing = error?.code === 'PIECE_NOT_FOUND';
        const needsReread = missing || ['PIECE_CONFLICT', 'PIECE_HASH_MISMATCH'].includes(error?.code);
        if (needsReread || error?.code === 'PIECE_QUOTA_EXHAUSTED') {
          this.cancelExport();
          this.exportMessage = { text: missing ? savedPieceUnavailable : needsReread
            ? 'ピースが更新されています。詳細を読み直してから画像を準備してください。'
            : new PieceApiError('PIECE_QUOTA_EXHAUSTED').message,
          displayed: attempt.displayed, stamp: attempt.stamp, needsReread };
          this.setState(s => ({ revision: s.revision + 1 }));
          return;
        }
        this.failExportAttempt(attempt, photoUnconfirmed
          ? this.exportOutcomeMessage('unconfirmed', action)
          : '画像を保存・共有できませんでした。権限や接続を確認して、もう一度お試しください。');
      }
    }
  }
  confirmDelete(record) {
    const stamp = this.stamp();
    const current = () => this.current() && this.presentationActive() && this.stamp() === stamp &&
      this.controller.getView().record === record && this.controller.getView().permissions.delete &&
      (!this.props.actionOnly || record.visibility_scope === 'public');
    if (!current() || this.actionConfirmation) return;
    const confirmation = this.props.actionOnly ? {} : null;
    this.actionConfirmation = confirmation;
    const cancel = () => {
      if (confirmation && this.actionConfirmation === confirmation && current()) {
        this.actionConfirmation = null;
        this.finishAction();
      }
    };
    Alert.alert('Pieceを削除しますか？',
      'Emlis内のこのピースを削除します。すでに端末へ保存・外部共有された画像は回収できません。',
      [{ text: 'キャンセル', style: 'cancel', onPress: cancel }, { text: '削除する', style: 'destructive',
        onPress: () => {
          if (!current() || this.actionConfirmation !== confirmation) return;
          this.actionConfirmation = null;
          return this.act('deleteConfirmed', record);
        } }], { cancelable: true, onDismiss: cancel });
  }
  render() {
    const { colors = {}, ui, inline, visible, actionOnly, onOwnPieceAction, publishedPieces = [], owner, accountDisplayName } = this.props;
    if (inline && visible === false) return null;
    if (actionOnly && this.actionFinished) return null;
    const view = this.current() ? this.controller.getView() : null;
    const available = view && view.phase !== 'hidden';
    const record = available && (!this.props.postedOnly || view.record?.visibility_scope === 'public' ||
      this.savedTarget()?.pieceId === view.record?.piece_id) ? view.record : null;
    const imageSupported = record && canRenderPieceSavedImage(record.renderer_version);
    const exportEnabled = imageSupported && this.props.flags?.piece_v2_export_enabled === true;
    const targetKey = this.targetKey();
    const target = targetKey === this.deletedSavedTarget ? null : this.savedTarget();
    const attempt = this.exportCurrent(this.exportAttempt) ? this.exportAttempt : null;
    const imageEditor = this.imageEditorCurrent(this.imageEditor) ? this.imageEditor : null;
    const dismissal = this.imageEditorDismissal;
    const rereadBeforeExport = imageEditor?.needsRefresh === true && !imageEditor.capabilities;
    const imageDraftFitFailed = imageEditor?.draft && imageEditor.unfittedRecipes.has(imageEditor.draft.visual_recipe_hash);
    const operation = this.exportOperationFor(record);
    const pendingOperation = operation?.phase === 'running';
    const exportStopped = this.current() && this.exportStopStamp === this.stamp();
    const exporting = !!attempt?.busy || pendingOperation, exportReady = !!attempt?.target?.isCurrent();
    // A tall styled backdrop and the exporter share the native raster budget.
    // Keep one artwork canvas mounted while preparing and using the export.
    const exportOwnsArtwork = !!attempt && record.visual_recipe.aspect_ratio === '9:16' &&
      isPieceExpandedAppearance(record.visual_recipe.theme);
    const exportMessage = operation?.phase === 'complete' ? this.exportOutcomeMessage(operation.outcome, operation.action)
      : exportStopped ? '画像の保存・共有は現在利用できません。'
      : this.current() && record === this.exportMessage?.displayed && this.stamp() === this.exportMessage?.stamp
        ? this.exportMessage.text : null;
    const needsReread = this.current() && record === this.exportMessage?.displayed &&
      this.stamp() === this.exportMessage?.stamp && this.exportMessage?.needsReread === true;
    const historyCards = inline && this.props.postedOnly;
    const publishedById = new Map(historyCards ? publishedPieces.filter(item =>
      isPieceV2Post(item) && resolvePieceOwnerUserId(item) === owner).map(item => [resolvePieceQInstanceId(item), item]) : []);
    const actionInProgress = !!imageEditor || !!dismissal || !!this.actionConfirmation || exporting || view?.phase === 'loading';
    // Android's chooser backgrounds the app. We still revoke the owner view,
    // and keep the area beneath the system sheet clear until its native result.
    const nativeShare = this.ownsExportOperation(this.exportOperation) && this.exportOperation.fromEditor
      ? this.exportOperation : null;
    if (!imageEditor && (nativeShare?.phase === 'running' || nativeShare?.outcome === 'cancelled')) return null;
    const exportCanvas = attempt ? h(View, { collapsable: false, pointerEvents: 'none', accessible: false,
      accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants',
      style: { position: 'absolute', left: -10000, top: 0, width: 1080 } },
      h(PieceExportCanvas, { key: attempt.serial, savedRecord: attempt.displayed,
        onCaptureTargetChange: attempt.onTarget, onCaptureUnavailable: attempt.onUnavailable })) : null;
    const content = h(View, null,
          !available && !nativeShare ? h(Text, { accessibilityRole: 'alert', style: { ...ui?.typography?.body, color: colors.TEXT_ON_LIGHT } },
            target ? '現在、このピースを確認できません。' : '現在、投稿履歴を確認できません。') : null,
          available && view.message ? h(Text, { accessibilityLiveRegion: 'polite', style: { ...ui?.typography?.body, color: colors.TEXT_ON_LIGHT, marginBottom: 12 } }, view.message) : null,
          available && view.phase === 'loading' ? h(ActivityIndicator, { accessibilityLabel: 'Pieceを確認中' }) : null,
          available && view.phase === 'history' && view.items.length === 0 ? h(Text, { style: { ...ui?.typography?.body, color: colors.TEXT_ON_LIGHT } }, '現在、投稿中のピースはありません。') : null,
          ...(available && historyCards && !actionOnly ? view.items.map(item => {
            const published = publishedById.get(item.public_id);
            const resonances = published?.metrics?.resonances ?? published?.resonances;
            const startAction = action => {
              if (this.current() && this.presentationActive() && this.controller.getView().items.includes(item)) {
                onOwnPieceAction?.(item.piece_id, action);
              }
            };
            return h(NexusPieceCard, { key: item.piece_id, viewerUserId: owner, isUnread: false,
              item: { q_instance_id: item.public_id, source_type: 'piece_v2', body: item.piece_text,
                created_at: published?.created_at ?? item.saved_at,
                owner: { user_id: owner, display_name: published?.owner?.display_name || accountDisplayName || '自分' },
                metrics: { resonances: Number.isInteger(resonances) && resonances >= 0 ? resonances : null } },
              canOpenImage: typeof onOwnPieceAction === 'function' && this.props.flags?.piece_v2_export_enabled === true,
              onOpenImage: () => startAction('image'),
              canDelete: typeof onOwnPieceAction === 'function' && view.permissions.delete,
              onPressDelete: () => startAction('delete') });
          }) : []),
           attempt && !attempt.editor && !exportReady && (attempt.action || exportOwnsArtwork) ? h(ActivityIndicator, { accessibilityLabel: '画像を準備中' }) : null,
          record && !imageSupported && (!actionOnly || target?.initialAction === 'image') ? h(Text,
            { style: { ...ui?.typography?.description, color: colors.TEXT_SUBTLE, marginBottom: 8 } },
            'この端末では、このPieceの画像を表示・保存・共有できません。') : null,
          needsReread ? h(Button, { variant: 'secondary', style: { marginTop: 12 }, title: '同じPieceを読み込み直す',
            onPress: () => actionOnly ? this.retrySavedAction() : this.rereadExportRecord(record) }) : null,
          attempt && !attempt.editor ? exportCanvas : null,
           attempt?.started && !attempt.editor && !exporting ? h(Button, { variant: 'primary',
             style: { marginTop: 12 }, title: attempt.action === 'saveToPhotos' ? '写真への保存を再試行' : '共有を再試行',
             disabled: !exportReady, onPress: () => this.exportImage(attempt, attempt.action) }) : null,
          attempt && !attempt.editor ? h(Button, { variant: 'secondary', style: { marginTop: 12 }, title: '画像の準備をやめる',
            disabled: !!attempt.job && attempt.busy,
            onPress: () => {
              if (this.exportCurrent(attempt) && !(attempt.job && attempt.busy)) {
                this.cancelExport(); this.setState(s => ({ revision: s.revision + 1 }));
              }
            } }) : null,
          pendingOperation ? h(Text, { accessibilityLiveRegion: 'polite', style: { ...ui?.typography?.body, color: colors.TEXT_ON_LIGHT } },
            operation.action === 'saveToPhotos' ? '写真への保存結果を待っています。' : '共有画面の終了を待っています。') : null,
          (exportMessage || nativeShare?.outcome === 'unconfirmed') ? h(Text, { accessibilityLiveRegion: 'polite',
            style: { ...ui?.typography?.body, color: colors.TEXT_ON_LIGHT } },
          exportMessage ?? this.exportOutcomeMessage('unconfirmed', 'openShare')) : null,
          actionOnly && available && this.actionMessage ? h(Text, { accessibilityRole: 'alert',
            style: { ...ui?.typography?.body, color: colors.TEXT_ON_LIGHT } }, this.actionMessage) : null,
          this.props.creationAction && !actionInProgress && target?.initialAction === 'post' &&
            view?.permissions.publish && this.publicationRetryRecord === record && this.approvedPublicationFor(record)
            ? h(Button, { variant: 'secondary',
              title: '投稿を再試行', onPress: () => {
                if (this.current() && this.publicationRetryRecord === record &&
                    this.controller?.getView().record === record && this.approvedPublicationFor(record)) {
                  this.publicationRetryRecord = null;
                  this.act('setVisibility', 'public');
                }
              } }) : null,
          available && view.canRetryDelete ? h(Button, { variant: 'secondary', style: { marginTop: 12 }, title: '同じ削除要求で結果を確認', onPress: () => this.act('retryDelete', view.deleteRetryToken) }) : null,
          available && view.canRetryDetail ? h(Button, { variant: 'secondary', style: { marginTop: 12 }, title: target ? '保存したPieceを読み込む' : '同じPieceを読み込み直す',
            onPress: () => actionOnly ? this.retrySavedAction() : this.act('retryDetail', view.detailRetryToken) }) : null,
          available && target && !view.canRetryDelete && !view.canRetryDetail && (view.phase === 'idle' ||
            view.phase === 'unavailable' && view.code === 'PIECE_TEMPORARILY_UNAVAILABLE') ? h(Button, { variant: 'secondary', style: { marginTop: 12 },
            title: '保存したPieceを読み込む', onPress: () => actionOnly ? this.retrySavedAction() : this.openSavedDetail(targetKey, target.pieceId) }) : null,
          actionOnly && !actionInProgress && this.canUseActionRecord(record) && target?.initialAction === 'image' &&
            exportEnabled && !attempt && !exportStopped && !needsReread ? h(Button, { variant: 'secondary', style: { marginTop: 12 },
            title: '画像編集を開く', onPress: () => this.openImageEditor(record) }) : null,
          actionOnly && !actionInProgress && record?.visibility_scope === 'public' && target?.initialAction === 'delete' &&
            view.permissions.delete ? h(Button, { variant: 'secondary', style: { marginTop: 12 },
            title: '削除', onPress: () => this.confirmDelete(record) }) : null,
          actionOnly && !actionInProgress ? h(Button, { variant: 'secondary', style: { marginTop: 12 },
            title: '閉じる', onPress: () => this.finishAction() }) : null,
          !actionOnly && available && !['loading', 'history'].includes(view.phase) && !view.canRetryDelete ? h(Button, { variant: 'secondary', style: { marginTop: 12 },
            title: record ? '投稿履歴に戻る' : '投稿履歴を読み込む',
            onPress: () => this.act('loadHistory') }) : null,
          available && view.phase === 'history' && view.nextCursor ? h(Button, { variant: 'secondary', style: { marginTop: 12 }, title: '続きを読み込む', onPress: () => this.act('loadMore', view.nextCursor) }) : null,
    );
    const editor = imageEditor ? h(PiecePreviewModal, { visible: true, savedAppearance: imageEditor,
        display: { phase: imageEditor.busy ? 'loading' : imageEditor.capabilities ? 'received' : 'unavailable',
          message: imageEditor.message },
        onClose: () => this.closeImageEditor(imageEditor),
        onSaveImage: rereadBeforeExport || imageDraftFitFailed ? null : () => this.shareImageEditor(imageEditor),
        onReloadSavedAppearance: rereadBeforeExport ? () => this.closeImageEditor(imageEditor, true) : null,
        onVisualChange: !imageEditor.busy && !imageEditor.sharing ? selection => this.chooseImageAppearance(imageEditor, selection) : null
      }, attempt?.editor === imageEditor ? exportCanvas : null) :
      dismissal ? h(PiecePreviewModal, { visible: false, retainDismiss: true,
        onDismiss: () => this.imageEditorDismissed(dismissal) }) : null;
    return h(View, null, content, editor);
  }
}

export default function PieceOwnerHistoryScreen({ inline = true, visible = true,
  expectedUserId, historyRef, scrollToHistoryTop, actionOnly = false, savedPiece, onActionFinished,
  onOwnPieceAction, publishedPieces, creationAction = false }) {
  const { colors, themeName } = useTheme();
  const ui = makeUiTokens(colors, themeName);
  const { session, accountDisplayName } = useAuth();
  const runtime = useAppRuntime();
  const { isTutorialMode } = useTutorial();
  const focused = useIsFocused();
  const flags = Object.fromEntries(flagNames.map(name => [name, runtime.isFeatureEnabled(name, false) === true]));
  const owner = session?.user?.id || '';
  return h(PieceOwnerHistoryHost, { colors, ui, savedPiece: actionOnly ? savedPiece : null, owner, flags,
    ref: historyRef, inline, visible, scrollToHistoryTop, actionOnly, creationAction, onActionFinished, onOwnPieceAction,
    publishedPieces, accountDisplayName,
    postedOnly: true,
    enabled: focused && !isTutorialMode && flags.piece_v2_owner_read_enabled && (!inline || owner === expectedUserId),
    presentationActive: focused && !isTutorialMode,
    runtimePending: runtime.runtime?.loading === true || runtime.runtime?.loaded !== true,
    refreshRuntime: runtime.refreshAppRuntime });
}

export function PieceSavedActionScreen({ route, navigation }) {
  const { colors } = useTheme();
  const savedPiece = route?.params?.savedPiece;
  return h(SafeAreaView, { edges: ['left', 'right'], style: { flex: 1, backgroundColor: colors.BG_SILVER } },
    h(View, { style: { padding: 20, width: '100%', maxWidth: 680, alignSelf: 'center' } },
      h(PieceOwnerHistoryScreen, { actionOnly: true, creationAction: true, savedPiece,
        expectedUserId: savedPiece?.expectedUserId, onActionFinished: () => navigation.goBack() })));
}
