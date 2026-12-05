import { Dirs, FileSystem } from 'react-native-file-access';

const sessionName = /^[0-9a-f]{32}$/;
const exportName = /^(?:emlis|cocolon)-piece_[0-9a-f]{32}_[0-9a-f]{12}_(?:4x5|9x16)\.png$/;
const rawName = /^piece-[A-Za-z0-9-]+\.png$/;
const activityFile = 'piece-export-activity';
const retentionMs = 48 * 60 * 60 * 1000;
const activeCopies = new Set();
const pendingRemovals = new Map();
let rawCleanup;
let staleCleanup;

export function readPieceRawCapturePath(value, root) {
  if (typeof value !== 'string') throw new Error('Invalid Piece capture.');
  const path = value.startsWith('file://') ? value.slice(7) : value;
  if (!path.startsWith(`${root}/`) || !rawName.test(path.slice(root.length + 1))) throw new Error('Invalid Piece capture.');
  return path;
}

// Raw captures cannot be shared. Clean only owned names once per JS process,
// before either platform can create a new raw capture in that cache.
async function prepareRawCache(root) {
  if (!rawCleanup) rawCleanup = (async () => {
    if (!await FileSystem.exists(root)) await FileSystem.mkdir(root);
    if ((await FileSystem.stat(root)).type !== 'directory') throw new Error('Invalid Piece capture cache.');
    for (const name of await FileSystem.ls(root)) {
      if (rawName.test(name)) await FileSystem.unlink(`${root}/${name}`);
    }
  })();
  const pending = rawCleanup;
  try { await pending; }
  catch (error) {
    if (rawCleanup === pending) rawCleanup = undefined;
    throw error;
  }
}

function removeExportCopy(directory) {
  const pending = pendingRemovals.get(directory);
  if (pending) return pending;
  const removal = Promise.resolve().then(async () => {
    try {
      if (await FileSystem.exists(directory)) await FileSystem.unlink(directory);
      pendingRemovals.delete(directory);
    } catch (error) {
      pendingRemovals.set(directory, null);
      throw error;
    }
  });
  pendingRemovals.set(directory, removal);
  return removal;
}

export function keepPieceExportCopy(directory) {
  activeCopies.add(directory);
  return {
    markActivity: () => FileSystem.writeFile(`${directory}/${activityFile}`, String(Date.now()), 'utf8'),
    async release(handedOff) {
      if (!handedOff) {
        try { await removeExportCopy(directory); }
        finally { activeCopies.delete(directory); }
      } else activeCopies.delete(directory);
    },
  };
}

async function sweepStaleExports(root) {
  if (!await FileSystem.exists(root) || (await FileSystem.stat(root)).type !== 'directory') return;
  const cutoff = Date.now() - retentionMs;
  for (const name of await FileSystem.ls(root)) {
    if (!sessionName.test(name)) continue;
    const directory = `${root}/${name}`;
    if (activeCopies.has(directory)) continue;
    try {
      const folder = await FileSystem.stat(directory);
      if (folder.type !== 'directory') continue;
      const names = await FileSystem.ls(directory);
      const pngs = names.filter(file => exportName.test(file));
      // A folder can contain a single owned PNG plus its activity marker. Do
      // not remove unexpected content from a directory with a matching name.
      if (pngs.length > 1 || names.some(file => !exportName.test(file) && file !== activityFile)) continue;
      const timestamps = [folder.lastModified];
      if (pngs.length) {
        const png = await FileSystem.stat(`${directory}/${pngs[0]}`);
        if (png.type !== 'file') continue;
        timestamps.push(png.lastModified);
      }
      if (names.includes(activityFile)) {
        const marker = `${directory}/${activityFile}`;
        const timestamp = await FileSystem.stat(marker);
        if (timestamp.type !== 'file' || timestamp.size > 32) continue;
        timestamps.push(timestamp.lastModified, Number(await FileSystem.readFile(marker, 'utf8')));
      }
      const latest = Math.max(0, ...timestamps.filter(value => Number.isFinite(value) && value > 0));
      if (latest > 0 && latest <= cutoff && !activeCopies.has(directory)) await removeExportCopy(directory);
    } catch { /* Cache pressure or a concurrent removal can be retried on the next sweep. */ }
  }
}

export async function preparePieceExportCache({ waitForMaintenance = true } = {}) {
  const base = Dirs.CacheDir;
  if (typeof base !== 'string' || !base.startsWith('/') || base.endsWith('/')) throw new Error('Invalid Piece cache root.');
  const dirs = { raw: `${base}/piece-capture`, exports: `${base}/piece-export` };
  if (!staleCleanup) staleCleanup = sweepStaleExports(dirs.exports).finally(() => { staleCleanup = undefined; });
  const maintenance = Promise.allSettled([staleCleanup, ...Array.from(pendingRemovals.keys(), removeExportCopy)]);
  // The raw directory must be ready before capture. Old export copies use
  // separate, unique directories and can be swept while sharing proceeds.
  await prepareRawCache(dirs.raw);
  if (waitForMaintenance) await maintenance;
  return dirs;
}
