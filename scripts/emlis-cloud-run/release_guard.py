"""Offline hooks for a fresh Tokyo release directory only. Never sign or upload.

Use the two protected settings from stage_mobile.py. Run this script from the
reviewed checkout with Python 3.10+ before adding protected native inputs:
  python3 -IB release_guard.py prepare "$new_directory"
Keep the printed run ID in this build's job output. Run the native release
steps in that directory. The bundling phases check the generated Hermes code
before signing. Before submitting the single export from ios/build or the
standard Android release directory run, with the original run ID:
  python3 -IB release_guard.py check "$new_directory" ios "$run_id"
  python3 -IB release_guard.py check "$new_directory" android "$run_id"
Submit only the file whose SHA-256 matches the printed result. A fresh copy is
required for each build. This binds the package to the inspected code and run,
not the signature, signing identity, device traffic or store acceptance.
"""
import hashlib
import io
import json
import os
from pathlib import Path
import re
import runpy
import secrets
import sys
import tempfile

HERE = Path(__file__).resolve().parent
M = runpy.run_path(str(HERE / "check_packages.py"))
STAGE, require = M["STAGE"], M["require"]
PRIVATE = ".emlis-release"
MARKER = "emlis-release.id"
NAMES = {"ios": "main.jsbundle", "android": "index.android.bundle"}

# The reviewed RN 0.77.3 plugin exposes jsBundleDir and bundleAssetName on this
# producer. Register after its own compilation action and bypass stale caches.
ANDROID_HOOK = """
gradle.projectsEvaluated {
  def bundle = tasks.named('createBundleReleaseJsAndAssets').get()
  def guard = rootProject.file('../.emlis-release/release_guard.py')
  bundle.outputs.upToDateWhen { false }
  bundle.outputs.doNotCacheIf('Fresh Tokyo release receipt') { true }
  bundle.doLast { task ->
    def code = task.jsBundleDir.file(task.bundleAssetName.get()).get().asFile
    def status = new ProcessBuilder('python3', '-IB', guard.absolutePath, 'bundle',
        'android', code.absolutePath).inheritIO().start().waitFor()
    if (status != 0) throw new GradleException('Tokyo Android bundle rejected')
  }
}
"""
IOS_HOOK = '''
test "$CONFIGURATION" = Release
test -z "${SKIP_BUNDLING:-}"
python3 -IB "$SRCROOT/../.emlis-release/release_guard.py" bundle ios "$CONFIGURATION_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/main.jsbundle"
'''


def target(env):
    api = STAGE["origin"](env.get("EMLIS_MOBILE_API_ORIGIN", ""), env.get("EMLIS_PRODUCTION_TARGET", ""))
    require(api.endswith(".asia-northeast1.run.app"), "target")
    return api


def expected(api):
    return re.compile(re.escape(api.removeprefix("https://").encode("ascii")))


def prepare(output, env):
    api = target(env)
    require(not output.is_symlink() and not output.exists(), "directory")
    source = M["SCANNER"].read_bytes()
    require(hashlib.sha256(source).hexdigest() == M["DIGEST"], "scanner")
    run_id = secrets.token_hex(16)
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        root = Path(tmp) / "mobile"
        STAGE["stage"](root, api, env["EMLIS_PRODUCTION_TARGET"])
        guard = root / PRIVATE
        guard.mkdir(mode=0o700)
        for name in ("stage_mobile.py", "check_packages.py", "release_guard.py"):
            (guard / name).write_bytes((HERE / name).read_bytes())
        (guard / "check_endpoints.py").write_bytes(source)
        (guard / "run.json").write_text(json.dumps([run_id, api]))
        with (root / "android/app/build.gradle").open("a") as gradle:
            gradle.write(ANDROID_HOOK)
        path = root / "ios/tempCocolon.xcodeproj/project.pbxproj"
        text = path.read_text()
        lines = [x for x in text.splitlines() if "shellScript = " in x and "REACT_NATIVE_XCODE" in x]
        require(len(lines) == 1 and lines[0].endswith('";'), "ios-phase")
        prefix, _, command = lines[0].partition("shellScript = ")
        shell = json.loads(command[:-1])
        require(shell.startswith("set -e\n") and shell.rstrip().endswith('$REACT_NATIVE_XCODE"'), "ios-phase")
        path.write_text(text.replace(lines[0], prefix + "shellScript = " + json.dumps(shell + IOS_HOOK) + ";"))
        require(not output.is_symlink() and not output.exists(), "directory")
        root.rename(output)
    return run_id


def read_run(guard):
    run_id, api = json.loads((guard / "run.json").read_bytes())
    require(re.fullmatch("[0-9a-f]{32}", run_id) and
            re.fullmatch(r"https://emlis-api-[0-9]+\.asia-northeast1\.run\.app", api), "run")
    return run_id, api


def bundle(platform, code):
    # Only the staged copy is called by the native phases. The ID is a public
    # build marker, not a credential. No per-device or user data is involved.
    require(HERE.name == PRIVATE and code.name == NAMES[platform] and code.is_file()
            and not code.is_symlink() and code.stat().st_size <= M["MAX_HERMES"], "hook")
    if platform == "android":
        require(code.resolve() == HERE.parent / "android/app/build/generated/assets/react/release" / code.name,
                "android-output")
    else:
        require(code.parent.suffix == ".app", "ios-output")
    run_id, api = read_run(HERE)
    scan = M["scanner"](HERE / "check_endpoints.py")
    data = code.read_bytes()
    M["inspect_entry"](io.BytesIO(data), scan, expected(api), True, M["MAX_HERMES"])
    with (HERE / (platform + ".sha256")).open("x") as receipt:
        receipt.write(hashlib.sha256(data).hexdigest())
    with (code.parent / MARKER).open("xb") as marker:
        marker.write(run_id.encode("ascii"))


def check(root, platform, run_id, env):
    require(platform in NAMES and not root.is_symlink(), "platform")
    root = root.resolve(strict=True)
    guard = root / PRIVATE
    api = target(env)
    require(read_run(guard) == (run_id, api), "run")
    receipt = (guard / (platform + ".sha256")).read_text()
    require(re.fullmatch("[a-f0-9]{64}", receipt), "receipt")
    if platform == "ios":
        directory, ext = root / "ios/build", ".ipa"
    else:
        directory, ext = root / "android/app/build/outputs/bundle/release", ".aab"
    files = [p for p in directory.iterdir() if p.suffix.lower() == ext]
    require(len(files) == 1 and directory.resolve() == directory.absolute() and
            (platform == "ios" or files[0].name == "app-release.aab"), "export-count")

    def verify(archive, active):
        marker = archive.getinfo(active.rsplit("/", 1)[0] + "/" + MARKER)
        require(marker.file_size == 32 and archive.read(marker) == run_id.encode("ascii"), "prior-build")
        require(hashlib.sha256(archive.read(active)).hexdigest() == receipt, "bundle-changed")

    return M["check_package"](files[0], M["scanner"](M["SCANNER"]), expected(api), verify=verify)


def main(args):
    if len(args) == 2 and args[0] == "prepare":
        print("Emlis-MOBILE-PREPARED", prepare(Path(args[1]), os.environ))
    elif len(args) == 3 and args[0] == "bundle":
        bundle(args[1], Path(args[2]))
    elif len(args) == 4 and args[0] == "check":
        kind, digest = check(Path(args[1]), args[2], args[3], os.environ)
        print("Emlis-MOBILE-EXPORT-OK", kind + "=" + digest)
    else:
        raise SystemExit("Emlis-STOP mobile-release-arguments")


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except Exception:
        raise SystemExit("Emlis-STOP mobile-release-input") from None
