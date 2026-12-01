/** Saved artifacts have no preview expiry or current-plan admission. */
import { readPieceOwnerSnapshot } from './pieceApi';
import { verifyPieceArtifactHashes } from './piecePreviewModel';

export function readPieceOwnerDisplay(raw) {
  const record = readPieceOwnerSnapshot(raw);
  verifyPieceArtifactHashes(record);
  return record;
}

export function pieceOwnerPermissions(flags = {}) {
  const read = flags.piece_v2_owner_read_enabled === true;
  return Object.freeze({
    read,
    visibility: read && flags.piece_v2_visibility_toggle_enabled === true,
    publish: read && flags.piece_v2_visibility_toggle_enabled === true && flags.piece_v2_public_write_enabled === true,
    delete: read && flags.piece_v2_delete_enabled === true,
  });
}

export const piecePublicationAudience = 'あなたと、ピース投稿の公開を許可しているフォロワーが「投稿」から本文を読めます。';
// A navigation parameter carries an opaque reference to one confirmed body.
// An expired, replayed or different record requires fresh confirmation.
let approvedPublication = null;

export function rememberPiecePublication(approval) {
  approvedPublication = { ...approval, expiresAt: Date.now() + 5 * 60 * 1000 };
}

export function consumePiecePublication(token, owner, record) {
  if (!token || approvedPublication?.token !== token) return false;
  const approval = approvedPublication;
  approvedPublication = null;
  return Date.now() <= approval.expiresAt && approval.owner === owner && approval.pieceId === record.piece_id &&
    approval.textHash === record.piece_text_hash && approval.contentHash === record.content_payload_hash;
}
