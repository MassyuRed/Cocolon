/** B13 fixed-canvas export for the current owner's saved record.
 * The host supplies owner/runtime/lifecycle checks, mounts the saved-record
 * canvas and establishes renderer admission before exposing actions.
 * A receipt records render evidence before the later OS operation.
 */
import { Platform, PermissionsAndroid, NativeModules, DeviceEventEmitter } from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { FileSystem } from 'react-native-file-access';
import { requestPieceOwner, PieceApiError } from './pieceApi';
import { readPieceOwnerDisplay } from './pieceOwnerModel';
import { verifyPieceExportPngSrgb, verifyPieceExportPngStructure } from './pieceExportPngProfile';
import { preparePieceNativeSavedDisplay, PIECE_ANDROID_BITMAP_RENDERER_VERSION, PIECE_BITMAP_RENDERER_VERSION, PIECE_BITMAP_RENDERER_V2_VERSION } from './pieceLayout';
import { keepPieceExportCopy, preparePieceExportCache, readPieceRawCapturePath } from './pieceExportCache';

const failed = () => new PieceApiError('PIECE_TEMPORARILY_UNAVAILABLE');
export class PieceExportReceiptRetryError extends Error {}
const IOS_RECEIPT_RENDERERS = [PIECE_BITMAP_RENDERER_VERSION, PIECE_BITMAP_RENDERER_V2_VERSION];
const hashPattern = /^[0-9a-f]{64}$/;

function sessionId() {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

async function pngIdentity(path, width, height, requireSrgb = false) {
  const stat = await FileSystem.stat(path);
  if (stat.type !== 'file') throw failed();
  const verify = requireSrgb ? verifyPieceExportPngSrgb : verifyPieceExportPngStructure;
  if (await verify({ width, height, size: stat.size,
    readChunk: (offset, length) => FileSystem.readFileChunk(path, offset, length, 'base64') }) !== true) throw failed();
  const hash = await FileSystem.hash(path, 'SHA-256');
  if (!hashPattern.test(hash)) throw failed();
  return hash;
}

export async function preparePieceExportPrototype({ pieceId, expectedUserId, isCurrent, signal, confirmImageUse = false } = {}) {
  if (!['ios', 'android'].includes(Platform.OS)) throw failed();
  const current = () => {
    if (signal?.aborted || typeof isCurrent !== 'function' || isCurrent() !== true) throw failed();
  };
  current();
  const readExportRecord = async () => {
    let receipt = false;
    const record = readPieceOwnerDisplay(await requestPieceOwner('export',
      { piece_id: pieceId }, { expectedUserId, signal,
        ...(Platform.OS === 'ios' ? { onExportReceiptSupport: value => { receipt = value === true; } } : {}) }));
    return { record, receipt: receipt && IOS_RECEIPT_RENDERERS.includes(record.renderer_version) };
  };
  const pendingRecord = readExportRecord();
  // Directory cleanup does not read or write this Piece. Run it alongside the
  // owner read, whose failure still takes precedence over a cache failure.
  const pendingDirs = preparePieceExportCache({ waitForMaintenance: false }).catch(() => null);
  const { record, receipt: requireReceipt } = await pendingRecord;
  current();
  const input = preparePieceNativeSavedDisplay(record);
  if (!input) throw failed();
  const dirs = await pendingDirs;
  if (!dirs) throw failed();
  current();
  const androidBitmap = record.renderer_version === PIECE_ANDROID_BITMAP_RENDERER_VERSION;
  let busy = false, captured = false;
  return Object.freeze({ record, async capture(target) {
    current();
    if (busy || captured || target?.key !== input.key || target.width !== input.width ||
        target.height !== input.height || typeof target.isCurrent !== 'function' || !target.node) throw failed();
    if (androidBitmap && typeof target.capture !== 'function') throw failed();
    const check = () => { current(); if (target.isCurrent() !== true) throw failed(); };
    if ([PIECE_BITMAP_RENDERER_VERSION, PIECE_BITMAP_RENDERER_V2_VERSION].includes(record.renderer_version) &&
        (typeof target.bitmapToken !== 'string' || !target.bitmapToken ||
         typeof target.bitmapBinding !== 'string' || !target.bitmapBinding)) throw failed();
    check(); busy = true;
    let raw = null, copy = null, path = null, handedOff = false, operating = false;
    const cleanup = async () => {
      if (copy && !operating) {
        const currentCopy = copy;
        try { await currentCopy.release(handedOff); } catch { throw failed(); }
        if (copy === currentCopy) copy = null;
      }
    };
    try {
      raw = androidBitmap ? await target.capture() : await captureRef(target.node, { format: 'png', result: 'tmpfile', quality: 1,
        width: input.width, height: input.height, snapshotContentContainer: false, cocolonPieceCache: true,
        ...([PIECE_BITMAP_RENDERER_VERSION, PIECE_BITMAP_RENDERER_V2_VERSION].includes(record.renderer_version) ? {
          useRenderInContext: true, cocolonPieceBitmapToken: target.bitmapToken, cocolonPieceBitmapBinding: target.bitmapBinding } : {}) });
      const source = readPieceRawCapturePath(raw, dirs.raw);
      check();
      const token = sessionId();
      const exportDirectory = `${dirs.exports}/${token}`;
      await FileSystem.mkdir(exportDirectory);
      copy = keepPieceExportCopy(exportDirectory);
      await copy.markActivity();
      check();
      const filename = `emlis-piece_${record.piece_id.replace(/-/g, '')}_${record.visual_recipe_hash.slice(0, 12)}_${record.visual_recipe.aspect_ratio.replace(':', 'x')}.png`;
      path = `${exportDirectory}/${filename}`;
      await FileSystem.cp(source, path);
      check();
      const assetHash = await pngIdentity(path, input.width, input.height, requireReceipt);
      const receipt = requireReceipt ? Object.freeze({
        receipt_version: 'piece.export_receipt.v1', piece_id: record.public_id,
        expected_row_version: record.row_version, piece_text_hash: record.piece_text_hash,
        visual_recipe_hash: record.visual_recipe_hash, visual_catalog_version: record.visual_recipe.visual_catalog_version,
        layout_policy_version: record.visual_recipe.layout_policy_version,
        renderer_family: 'rn_native', renderer_version: record.renderer_version,
        export_contract_version: record.export_contract_version, mime_type: 'image/png',
        output_profile: `png_${input.width}x${input.height}_srgb_v1`, width: input.width, height: input.height,
        asset_sha256: assetHash, generated_at: new Date().toISOString(), persistent_server_asset: false, body_free: true,
      }) : null;
      check();
      captured = true;
      let consumed = false, disposed = false, nativeStatus = 'not_started';
      let receiptAcknowledged = false;
      const begin = () => {
        current();
        if (consumed || disposed) throw failed();
        consumed = true; operating = true;
      };
      const verify = async () => {
        check();
        const { record: latest, receipt: receiptSupported } = await readExportRecord();
        check();
        if (!['piece_id', 'row_version', 'piece_text_hash', 'content_payload_hash',
          'visual_recipe_hash', 'renderer_version'].every(key => latest[key] === record[key])) {
          throw new PieceApiError('PIECE_CONFLICT');
        }
        if (receiptSupported !== requireReceipt) throw failed();
        // The first pass verifies PNG structure, dimensions and the required
        // color profile. A fresh hash checks those same bytes after the owner
        // reread without doing a second full PNG parse.
        if (await FileSystem.hash(path, 'SHA-256') !== assetHash) throw failed();
        check(); if (disposed) throw failed();
        if (receipt && !receiptAcknowledged) {
          try {
            await requestPieceOwner('exportReceipt', { piece_id: pieceId, receipt },
              { expectedUserId, signal, idempotencyKey: token });
          } catch (error) {
            check(); if (disposed) throw failed();
            if (error?.code === 'PIECE_TEMPORARILY_UNAVAILABLE') throw new PieceExportReceiptRetryError();
            if (['PIECE_FEATURE_DISABLED', 'PIECE_CONFLICT', 'PIECE_NOT_FOUND'].includes(error?.code)) throw new PieceApiError(error.code);
            throw failed();
          }
          check(); if (disposed) throw failed();
          receiptAcknowledged = true;
        }
        if (confirmImageUse) {
          try {
            await requestPieceOwner('imageUse', { piece_id: pieceId, expected_row_version: record.row_version,
              piece_text_hash: record.piece_text_hash, visual_recipe_hash: record.visual_recipe_hash }, { expectedUserId, signal });
          } catch (error) {
            check(); if (disposed) throw failed();
            if (error?.code === 'PIECE_TEMPORARILY_UNAVAILABLE') throw new PieceExportReceiptRetryError();
            throw error;
          }
          check(); if (disposed) throw failed();
        }
      };
      const stoppedBeforeHandoff = error => nativeStatus === 'not_started' &&
        ['PIECE_FEATURE_DISABLED', 'PIECE_QUOTA_EXHAUSTED', 'PIECE_CONFLICT', 'PIECE_HASH_MISMATCH', 'PIECE_NOT_FOUND'].includes(error?.code);
      return Object.freeze({
        // Candidate metadata only. No body, local URI, recipient or formal receipt.
        get nativeStatus() { return nativeStatus; },
        candidate: Object.freeze({ piece_id: record.public_id, piece_text_hash: record.piece_text_hash,
          visual_recipe_hash: record.visual_recipe_hash, renderer_version: record.renderer_version,
          asset_sha256: assetHash, mime_type: 'image/png', width: input.width, height: input.height }),
        async saveToPhotos() {
          begin();
          let saved = false, cleanupFailed = false, retryReceipt = false, featureStopped = false;
          try {
            check();
            if (Platform.OS === 'android' && Number(Platform.Version) < 29) {
              const status = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
              check();
              if (status !== PermissionsAndroid.RESULTS.GRANTED) throw failed();
            }
            await verify();
            check(); if (disposed) throw failed();
            // No album/read permission: CameraRoll requests iOS add-only itself.
            if (Platform.OS === 'ios') {
              // Pinned 7.10.2 old-architecture opt-in avoids the public API's
              // post-save PHAsset read; the patch returns no asset metadata.
              const saving = NativeModules.RNCCameraRoll.saveToCameraRoll(`file://${path}`,
                { type: 'photo', album: '', cocolonAddOnly: true });
              nativeStatus = 'started';
              const result = await saving;
              if (result?.saved !== true) throw failed();
            } else {
              const saving = CameraRoll.saveAsset(`file://${path}`, { type: 'photo' });
              nativeStatus = 'started';
              try {
                await saving;
              } catch (error) {
                // CameraRoll can reject while scanning or reading metadata
                // after the write. Its load error is reported before writing.
                if (Platform.OS === 'android') nativeStatus = error?.code === 'E_UNABLE_TO_LOAD' ? 'not_started' : 'unknown';
                throw error;
              }
            }
            // The native operation has committed. Later owner/runtime loss or
            // local copy cleanup cannot undo that photo or make it retryable.
            // The host still owns whether this outcome belongs on its screen.
            saved = true; nativeStatus = 'complete';
          } catch (error) {
            if (error instanceof PieceExportReceiptRetryError) {
              retryReceipt = true; throw error;
            }
            if (stoppedBeforeHandoff(error)) {
              featureStopped = true; throw error;
            }
            throw failed();
          } finally {
            operating = false;
            if (retryReceipt && !disposed) {
              consumed = false;
            } else {
              disposed = true;
              try { await cleanup(); }
              catch {
                if (!saved && !featureStopped) throw failed();
                cleanupFailed = true;
              }
            }
          }
          return Object.freeze({ outcome: 'saved_to_photos', ...(cleanupFailed ? { cleanup_failed: true } : {}) });
        },
        async openShare({ onPresented } = {}) {
          begin();
          let outcome = null, cleanupFailed = false, retryReceipt = false, featureStopped = false;
          try {
            if (typeof NativeModules.RNShare?.open !== 'function') throw failed();
            await verify();
            check(); if (disposed) throw failed();
            // Hand off conservatively until a platform's session-end result is
            // known. Backgrounding, dispose and a rejected/unknown result do
            // not establish that an external reader has finished.
            const uri = `file://${path}`;
            // This is always our checked, non-base64 file. The pinned Share
            // wrapper awaits an Android isBase64File bridge query before
            // native open, allowing a revoked attempt to open afterwards.
            // Dispatch directly at this checked boundary, retaining its
            // exact iOS option normalization and failOnCancel:false result.
            const observePresentation = Platform.OS === 'ios' && typeof onPresented === 'function';
            const options = { type: 'image/png', filename, failOnCancel: false,
              ...(Platform.OS === 'ios' ? { urls: [uri], filenames: [filename],
                ...(observePresentation ? { cocolonPiecePresentationId: token } : {}) } : { url: uri }) };
            // Android reports target selection before the recipient has read
            // the file. Start the cache grace period at the actual handoff.
            await copy.markActivity();
            check(); if (disposed) throw failed();
            handedOff = true;
            const presentation = observePresentation ? DeviceEventEmitter.addListener('CocolonPieceSharePresented', id => {
              if (id === token) onPresented();
            }) : null;
            let returned;
            try {
              const sharing = NativeModules.RNShare.open(options);
              nativeStatus = 'started';
              returned = await sharing;
            } finally {
              presentation?.remove();
            }
            const result = !returned.success ? { dismissedAction: true,
              success: returned.success, message: returned.message } : returned;
            const cancelled = result?.success === false && result.dismissedAction === true;
            const completed = result?.success === true && result.dismissedAction === undefined;
            // Pinned RNShare on iOS resolves from UIActivityViewController's
            // completionWithItemsHandler after the service ends/dismisses.
            // Android success resolves at target selection, so its copy stays.
            if (Platform.OS === 'ios' && (completed || cancelled)) handedOff = false;
            nativeStatus = cancelled || completed ? 'complete' : 'unknown';
            outcome = cancelled ? 'cancelled' : 'share_result_returned';
          } catch (error) {
            if (error instanceof PieceExportReceiptRetryError) {
              retryReceipt = true; throw error;
            }
            if (stoppedBeforeHandoff(error)) {
              featureStopped = true; throw error;
            }
            throw failed();
          } finally {
            if (handedOff && copy) await copy.markActivity().catch(() => {});
            operating = false;
            if (retryReceipt && !disposed) {
              consumed = false;
            } else {
              disposed = true;
              try { await cleanup(); }
              catch {
                // An observed share result survives a cleanup failure.
                if (!outcome && !featureStopped) throw failed();
                cleanupFailed = true;
              }
            }
          }
          return Object.freeze({ outcome, ...(cleanupFailed ? { cleanup_failed: true } : {}) });
        },
        async dispose() { disposed = true; await cleanup(); },
      });
    } catch {
      try { await cleanup(); } catch { /* Confined leftovers remain recoverable. */ }
      throw failed();
    } finally {
      busy = false;
      if (raw) {
        // Never pass an arbitrary returned URI to library cleanup.
        try {
          const source = readPieceRawCapturePath(raw, dirs.raw);
          if (androidBitmap) await FileSystem.unlink(source);
          else releaseCapture(raw);
        } catch { /* Next-process cleanup. */ }
      }
    }
  } });
}
