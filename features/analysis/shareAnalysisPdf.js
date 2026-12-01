import { NativeModules, PermissionsAndroid, Platform } from "react-native";
import { FileSystem } from "react-native-file-access";

let sharing = false;
let exportSequence = 0;

async function exportAnalysisPdf({ html, fileName, message, canShare }, action) {
  if (!canShare()) return false;
  const { RNHTMLtoPDF, RNShare } = NativeModules;
  const ios = Platform.OS === "ios";
  const save = action === "save";
  const needsShareModule = ios || !save;
  if (sharing || typeof RNHTMLtoPDF?.convert !== "function" ||
      (needsShareModule && typeof RNShare?.open !== "function")) {
    throw new Error("analysis_pdf_share_unavailable");
  }
  const base = String(fileName || "Emlis-analysis").replace(/[^a-zA-Z0-9-]/g, "-").slice(0, 48);
  const prefix = `${base}-${Date.now()}-${++exportSequence}`;
  let path;
  let handedOff = false;
  sharing = true;
  try {
    const result = await RNHTMLtoPDF.convert({
      html,
      fileName: prefix,
      width: 595,
      height: 842,
      padding: 0,
      base64: false,
    });
    const location = String(result?.filePath ?? "").replace(/^file:\/\//, "");
    const generatedName = location.split("/").at(-1);
    if (!location.startsWith("/") || !generatedName.startsWith(prefix) || !generatedName.endsWith(".pdf")) {
      throw new Error("analysis_pdf_file_unavailable");
    }
    path = location;
    if (!canShare()) return false;
    const info = await FileSystem.stat(path);
    if (!(Number(info.size) > 0)) throw new Error("analysis_pdf_file_empty");
    if (!canShare()) return false;
    if (save && !ios) {
      if (Number(Platform.Version) < 29) {
        const permission = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
        if (permission !== PermissionsAndroid.RESULTS.GRANTED) throw new Error("analysis_pdf_storage_permission");
      }
      if (!canShare()) return false;
      await FileSystem.cpExternal(path, `${prefix}.pdf`, "downloads");
      return true;
    }
    const url = `file://${encodeURI(path)}`;
    handedOff = true;
    // Android's native promise may resolve before the receiving app reads the cache file.
    const resultShare = await RNShare.open({
      type: "application/pdf",
      ...(save ? { saveToFiles: true } : message ? { message } : {}),
      ...(ios ? { urls: [url] } : { url }),
      failOnCancel: false,
    }).catch(error => {
      if (ios && save && error?.code === "CANCELLED") return { success: false };
      throw error;
    });
    if (ios || resultShare?.success === false) handedOff = false;
    return resultShare?.success === true;
  } finally {
    try {
      if (path && !handedOff) await FileSystem.unlink(path);
    } catch {
      // A cache cleanup failure does not invalidate a completed share.
    } finally {
      sharing = false;
    }
  }
}

export function saveAnalysisPdf(options) {
  return exportAnalysisPdf(options, "save");
}

export function shareAnalysisPdf(options) {
  return exportAnalysisPdf(options, "share");
}
