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
TOKYO_ORIGIN_SHA256 = "755ebab82b0681ddded8e7caf5c9933cc61422109a665592b3d7cc00cc45c2f5"
# SHA-256 of git ls-tree -rz HEAD -- <INPUTS>, before any omissions.
INPUT_TREE_SHA256 = "b7312519b9201df73c0217890fc7b49fd7d6af26a2671617b0a2d3cd25df6b75"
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
    # Both build paths use the same source. The protected copy still verifies
    # its checkout, project, API and Metro cache before any native build steps.
    wire = root / "lib/compat/legacyWireContracts.js"
    source = wire.read_text(encoding="utf8")
    match = re.search(r'export function readRuntimeApiBaseUrl\(\) \{\n  return "([^"]+)";', source)
    check(match and source.count(match[1]) == 1
          and hashlib.sha256(match[1].encode("utf8")).hexdigest() == TOKYO_ORIGIN_SHA256)
    wire.write_text(source.replace(match[1], api), encoding="utf8")
    metro = root / "metro.config.js"
    config = metro.read_text(encoding="utf8")
    check(config.count("emlis-release-" + TOKYO_ORIGIN_SHA256) == 1)
    metro.write_text(config.replace(TOKYO_ORIGIN_SHA256, hashlib.sha256(api.encode()).hexdigest()), encoding="utf8")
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
