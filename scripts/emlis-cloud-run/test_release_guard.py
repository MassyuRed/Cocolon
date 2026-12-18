"""Exercise staged hooks and unsigned package handoff, without native credentials or an upload."""
from hashlib import sha256
import json
import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

HERE = Path(__file__).resolve().parent
G = runpy.run_path(str(HERE / "release_guard.py"))
F = runpy.run_path(str(HERE / "test_packages.py"))
ENV, ORIGIN, HBC = F["ENV"], F["ORIGIN"], F["hbc"]
PATH = {"PATH": os.environ["PATH"]}


class Release(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch("socket.socket.connect", side_effect=AssertionError))
        self.enterContext(patch.dict(G["STAGE"]["origin"].__globals__,
                                     TARGET_HASH=sha256(F["TARGET"].encode()).hexdigest()))
        base = Path(self.enterContext(tempfile.TemporaryDirectory())).resolve()
        self.root = base / "private build"
        self.run_id = G["prepare"](self.root, ENV)
        self.guard = self.root / G["PRIVATE"]
        self.ios = base / "Products/Emlis.app/main.jsbundle"
        self.android = self.root / "android/app/build/generated/assets/react/release/index.android.bundle"
        self.code = HBC(ORIGIN)
        if os.environ.get("EMLIS_TEST_HERMESC"):
            source = base / "entry.js"
            source.write_text('globalThis.api = ' + json.dumps(ORIGIN) + ';')
            output = base / "entry.hbc"
            subprocess.run([os.environ["EMLIS_TEST_HERMESC"], "-O", "-emit-binary",
                            "-out", output, source], env=PATH, check=True)
            self.code = output.read_bytes()
        for path in (self.ios, self.android):
            path.parent.mkdir(parents=True)
            path.write_bytes(self.code)

    def hook(self, role, skip=""):
        if role == "ios":
            pbx = (self.root / "ios/tempCocolon.xcodeproj/project.pbxproj").read_text()
            phase, = [x for x in pbx.splitlines() if "shellScript = " in x and "REACT_NATIVE_XCODE" in x]
            shell = json.loads(phase.split("shellScript = ")[1][:-1])
            self.assertTrue(shell.endswith(G["IOS_HOOK"]))
            # Run the appended shell on the fixture instead of invoking Xcode.
            env = dict(PATH, CONFIGURATION="Release", SRCROOT=str(self.root / "ios"),
                       CONFIGURATION_BUILD_DIR=str(self.ios.parent.parent), SKIP_BUNDLING=skip,
                       UNLOCALIZED_RESOURCES_FOLDER_PATH=self.ios.parent.name)
            return subprocess.run(["/bin/sh", "-ec", G["IOS_HOOK"]], env=env, capture_output=True)
        gradle = (self.root / "android/app/build.gradle").read_text()
        self.assertTrue(gradle.endswith(G["ANDROID_HOOK"]))
        return subprocess.run([sys.executable, "-IB", self.guard / "release_guard.py",
                               "bundle", role, self.android], env=PATH, capture_output=True)

    def export(self, role, marker=None, code=None):
        if role == "ios":
            path = self.root / "ios/build/Export.ipa"
            active = F["IOS"]
            manifest = "Payload/Emlis.app/Info.plist"
            produced = self.ios
        else:
            path = self.root / "android/app/build/outputs/bundle/release/app-release.aab"
            active = F["ANDROID"]
            manifest = "base/manifest/AndroidManifest.xml"
            produced = self.android
        path.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(path, "w") as archive:
            archive.writestr(manifest, b"fixture")
            archive.writestr(active, code if code is not None else produced.read_bytes())
            archive.writestr(active.rsplit("/", 1)[0] + "/" + G["MARKER"], marker if marker is not None
                             else (produced.parent / G["MARKER"]).read_bytes())
        return path

    def test_both_hooks_bind_same_run_and_hermes_to_single_export(self):
        for role in ("ios", "android"):
            self.assertEqual(self.hook(role).returncode, 0)
            path = self.export(role)
            self.assertEqual(G["check"](self.root, role, self.run_id, ENV),
                             (path.suffix[1:], sha256(path.read_bytes()).hexdigest()))
            self.assertRaisesRegex(SystemExit, "package-run", G["check"], self.root, role, "stale", ENV)
            self.assertNotEqual(self.hook(role).returncode, 0)
            self.export(role, marker=b"0" * 32)
            self.assertRaisesRegex(SystemExit, "prior-build", G["check"], self.root, role, self.run_id, ENV)
            self.export(role, code=HBC(ORIGIN, "previous"))
            self.assertRaisesRegex(SystemExit, "bundle-changed", G["check"], self.root, role, self.run_id, ENV)
            self.export(role)
            path.with_name("second" + path.suffix).write_bytes(path.read_bytes())
            self.assertRaisesRegex(SystemExit, "export-count", G["check"], self.root, role, self.run_id, ENV)

    def test_old_bundle_or_skipped_phase_fails_before_receipt(self):
        self.assertNotEqual(self.hook("ios", "1").returncode, 0)
        for role, path in (("android", self.android), ("ios", self.ios)):
            path.write_bytes(HBC(ORIGIN, "old.onrender.com"))
            result = self.hook(role)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn(b"package-legacy", result.stderr)
            self.assertNotIn(str(self.root).encode(), result.stderr)
            self.assertFalse((self.guard / (role + ".sha256")).exists())
            self.assertFalse((path.parent / G["MARKER"]).exists())
            self.export(role, marker=self.run_id.encode(), code=self.code)
            self.assertRaises(FileNotFoundError, G["check"], self.root, role, self.run_id, ENV)


if __name__ == "__main__":
    unittest.main()
