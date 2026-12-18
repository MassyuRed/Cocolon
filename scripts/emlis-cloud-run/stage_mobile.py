"""Prepare a private, offline iOS + Android source copy for the first release.

Run python3 -IB scripts/emlis-cloud-run/stage_mobile.py <new-directory-outside-repo>
with EMLIS_MOBILE_API_ORIGIN set to the separately verified HTTPS origin. For the
direct Tokyo URL, supply EMLIS_PRODUCTION_TARGET from the protected environment.
HEAD must have exactly the reviewed input tree, even on a shallow checkout.
No network, build, signing or upload.
Provide Firebase configuration and signing inputs only in a protected build step.
Check both final packages with the API repository's ops/cloud_run/check_endpoints.py
and verify the actual device traffic before distribution.
"""
import hashlib
import io
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
PIN = "d094ed776ea3c1bb9f8376e8891d823357cfed17"
# SHA-256 of git ls-tree -rz <PIN> -- <INPUTS>, before any omissions.
INPUT_TREE_SHA256 = "34bf2f490c045e42e23ab4708c69e51c10c947b06822eb333c13b8f8e91108c7"
# Same number:project identity as the Tokyo install in provision/first.json.
# Matching two caller-provided strings alone would also admit a different project.
TARGET_HASH = "46cff8653b1d71a305a95868ed6a96dea52103f2bcb2c1fe696b86a3e1e2b355"
INPUTS = (
    "App.js AppRuntimeContext.js AuthContext.js AuthScreen.js SubscriptionContext.js "
    "TutorialContext.js TutorialOverlay.js UnreadContext.js index.js app.json "
    "babel.config.js metro.config.js package.json package-lock.json react-native.config.js "
    "tsconfig.json scripts/postinstall.js android ios app assets components constants "
    "features guide hooks lib navigation patches runtime screens theme tutorial ui"
).split()
OMIT = ("android/key.properties", "android/app/google-services.json",
        "ios/tempCocolon/GoogleService-Info.plist", "ios/ExportOptions.plist",
        "android/app/src/main/assets/index.android.bundle")
FORBIDDEN = re.compile(rb"onrender\.com|render_external_url|-----BEGIN (?:\w+ )*PRIVATE KEY-----"
                       rb"|(?:sk_live_|rk_live_|sb_secret_|AIzaSy)[\w-]{16,}", re.I)


def check(ok):
    if not ok:
        raise ValueError("Unexpected release input")


def origin(value, target):
    if target:
        check(hashlib.sha256(target.encode("utf8")).hexdigest() == TARGET_HASH)
    if value == "https://api.emlis.app":
        return value
    check(re.fullmatch(r"[1-9][0-9]{4,19}:emlis-prod-[0-9a-f]{16}", target))
    check(value == "https://emlis-api-" + target.split(":")[0] + ".asia-northeast1.run.app")
    return value


def git(*args, data=b""):
    return subprocess.run(["git", "--no-replace-objects", *args], cwd=ROOT,
                          env={"PATH": os.environ["PATH"], "GIT_NO_LAZY_FETCH": "1",
                               "GIT_ALLOW_PROTOCOL": "", "GIT_CONFIG_NOSYSTEM": "1",
                               "GIT_CONFIG_GLOBAL": os.devnull}, input=data, check=True,
                          capture_output=True, timeout=60).stdout


def copy_inputs(destination):
    # Check modes, paths and blob IDs together. Never fall back to an older
    # revision if an input changed. Read exactly the verified IDs below.
    tree = git("ls-tree", "-rz", "HEAD", "--", *INPUTS)
    check(hashlib.sha256(tree).hexdigest() == INPUT_TREE_SHA256)
    entries = {}
    for row in tree.rstrip(b"\0").split(b"\0"):
        metadata, filename = row.split(b"\t", 1)
        mode, kind, oid = metadata.split()
        name = filename.decode("utf8")
        check(kind == b"blob" and mode in (b"100644", b"100755")
              and not set(name.split("/")).intersection({"", ".", "..", ".git"}) and "\\" not in name)
        if name in OMIT or name.endswith((".keystore", ".aar", ".txt")) and name.startswith("android/"):
            continue
        check(not name.endswith((".key", ".pem", ".p8", ".p12", ".jks", ".keystore", ".bundle")))
        entries[name] = oid
    stream = io.BytesIO(git("cat-file", "--batch", data=b"".join(v + b"\n" for v in entries.values())))
    for name, oid in entries.items():
        actual, kind, size = stream.readline().split()
        check(actual == oid and kind == b"blob")
        content = stream.read(int(size))
        check(hashlib.sha1(b"blob " + size + b"\0" + content).hexdigest().encode() == oid
              and stream.read(1) == b"\n")
        path = destination / name
        path.parent.mkdir(exist_ok=True, parents=True)
        with path.open("xb") as handle:
            handle.write(content)
    check(not stream.read())
    (destination / "android/gradlew").chmod(0o700)


def bind(root, api):
    def replace(name, start, end, new):
        path = root / name
        source = path.read_text(encoding="utf8")
        check(source.count(start) == 1)
        left, _, rest = source.partition(start)
        right = rest[rest.index(end):] if end else ""
        path.write_text(left + new + right, encoding="utf8")

    wire = "lib/compat/legacyWireContracts.js"
    replace(wire, "export const RUNTIME_COMPAT_ENV", "export const CONNECT_WIRE", "")
    replace(wire, "function readCompatEnv(", "export function buildAnalysisReportsReadyPath",
            'export function readRuntimeApiBaseUrl() {\n  return "' + api + '";\n}\n\n')
    replace("lib/iap/iapService.js", "const RUNTIME_API_BASE_URL =", "export const IAP_PRODUCT_IDS",
            "const RUNTIME_API_BASE_URL = SUBSCRIPTION_PUBLIC_CONFIG.apiBaseUrl;\n\n")
    replace("screens/AnalysisEnsureClient.js", 'import { apiFetch }',
            "const ENSURE_ENDPOINT", '''import { apiFetch, API_BASE_URL as API_BASE } from "../lib/apiClient";
import { ANALYSIS_WIRE } from "../lib/compat/legacyWireContracts";

''')
    replace("lib/monitoring.js", "const MONITORING_ENDPOINT =", "const MONITORING_SAMPLE_RATE", "")
    replace("lib/monitoring.js", "function resolveMonitoringUrl()", "async function getAuthorizationHeader",
            '''function resolveMonitoringUrl() {
  return readRuntimeApiBaseUrl() + "/ops/client-events";
}

''')
    # Only submit's confirmed queue receipt can precede a delayed first claim.
    # Keep the original active-attempt, owner, error and foreground safeguards.
    modal = "screens/input/EmlisThreadModal.js"
    replace(modal, "    if (!polling.current || polling.current.inputId", "    if (dto.attempt_id) {", '''    const queued = thread.waitForInitial === true && dto.state === "NOT_CREATED"
      && !dto.attempt_id && dto.can_write === true;
    const now = Date.now();
    if (!polling.current || polling.current.inputId !== inputId) {
      polling.current = { inputId, startedAt: now, deadlineAt: now + (queued ? 300000 : 35000),
        queued, serverDeadlineBound: false, attemptId: null, stopped: false };
    }
    const budget = polling.current;
    if (budget.queued && !queued && now < budget.deadlineAt && !budget.stopped) {
      budget.queued = false;
      budget.startedAt = now;
      budget.deadlineAt = now + 35000;
    }
    if (budget.attemptId && !dto.attempt_id) budget.stopped = true;
''')
    replace(modal, "    }, 1000);\n    // Do not abort", " the hook's shared", '''    }, Math.min(budget.deadlineAt - now,
      !budget.queued || now - budget.startedAt < 10000 ? 1000
        : now - budget.startedAt < 30000 ? 2000 : 5000));
    // Do not abort''')
    # NOT_CREATED is also returned when eligibility changed before the first
    # claim. A receipt confirms the save, not that generation is in progress.
    replace(modal, '  const status = error || (', 'readStopped && ["NOT_CREATED"',
            '''  const checkingInitial = thread.waitForInitial === true && dto?.state === "NOT_CREATED" && dto.can_write === true;
  const status = error || (checkingInitial
    ? (readStopped ? "記録は保存されています。返事はまだ確認できません。再入力は不要です。"
                   : "記録を保存しました。Emlisの返事を確認しています。")
    : ''')
    # Absolute URLs are used by several screens. Enforce the same exact origin
    # before fetch while preserving relative routes, query strings and signals.
    replace("lib/apiClient.js", "function resolveApiUrl(", "function createFetchSignal", r'''function resolveApiUrl(pathOrUrl, baseUrl = API_BASE_URL) {
  const raw = String(pathOrUrl || "");
  if (baseUrl !== API_BASE_URL || /[\\\r\n\t]/.test(raw) || raw.startsWith("//")) {
    throw new Error("Emlis API origin mismatch");
  }
  if (raw.startsWith(API_BASE_URL + "/")) return raw;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw.trim())) throw new Error("Emlis API origin mismatch");
  return API_BASE_URL + (raw.startsWith("/") ? raw : "/" + raw);
}

''')
    replace("babel.config.js", "const path = require(", None, """module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['react-native-reanimated/plugin'],
};
""")
    cache = hashlib.sha256(api.encode()).hexdigest()
    replace("metro.config.js", "  // Keep the transform cache", "  transformer:",
            "  cacheVersion: 'emlis-release-" + cache + "',\n")
    for path in root.rglob("*"):
        if path.is_file():
            check(not FORBIDDEN.search(path.read_bytes().replace(b"\0", b"")))


def stage(output, value, target=""):
    api = origin(value, target)
    check(not output.is_symlink() and not output.exists() and not output.resolve().is_relative_to(ROOT))
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        root = Path(tmp) / "mobile"
        root.mkdir(mode=0o700)
        copy_inputs(root)
        bind(root, api)
        check(not output.exists() and not output.is_symlink())
        root.rename(output)


if __name__ == "__main__":
    try:
        check(len(sys.argv) == 2)
        stage(Path(sys.argv[1]), os.environ.get("EMLIS_MOBILE_API_ORIGIN", ""),
              os.environ.get("EMLIS_PRODUCTION_TARGET", ""))
    except (ValueError, OSError, subprocess.SubprocessError):
        raise SystemExit("Emlis-STOP mobile-source")
    print("Emlis-MOBILE-SOURCE-READY")
