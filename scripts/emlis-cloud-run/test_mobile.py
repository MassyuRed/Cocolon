"""Run python3 -IB scripts/emlis-cloud-run/test_mobile.py with Node 20+ and the pinned source commit."""
import os
from pathlib import Path
import runpy
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

HERE = Path(__file__).resolve().parent
APP = runpy.run_path(str(HERE / "stage_mobile.py"))
NUMBER = "1234567890"
TARGET = NUMBER + ":emlis-prod-" + "a" * 16
DIRECT = "https://emlis-api-" + NUMBER + ".asia-northeast1.run.app"
DOMAIN = "https://api.emlis.app"


class MobileSource(unittest.TestCase):
    def test_only_reviewed_origin(self):
        for api in ("", "http://api.emlis.app", DOMAIN + "/", DOMAIN + ":443",
                    DOMAIN + ".invalid", DOMAIN + "@invalid", DIRECT + "/path",
                    DIRECT.replace(NUMBER, "1234567891"), DIRECT.replace("northeast", "east"),
                    "https://retired.onrender.com"):
            with self.assertRaises(ValueError):
                APP["origin"](api, TARGET)
        for target in ("", "not-a-target", NUMBER + ":unrelated-project"):
            with self.assertRaises(ValueError):
                APP["origin"](DIRECT, target)

    def test_both_release_sources(self):
        for origin, target in ((DOMAIN, ""), (DIRECT, TARGET)):
            with TemporaryDirectory() as tmp:
                root = Path(tmp) / "mobile"
                env = {"PATH": os.environ["PATH"], "EMLIS_MOBILE_API_ORIGIN": origin,
                       "EMLIS_PRODUCTION_TARGET": target, "EXPO_PUBLIC_API_BASE_URL": "https://old.invalid"}
                command = [sys.executable, "-IB", str(HERE / "stage_mobile.py"), str(root)]
                result = subprocess.run(command, cwd=tmp, capture_output=True, env=env, check=True)
                self.assertEqual(result.stdout, b"Emlis-MOBILE-SOURCE-READY\n")
                self.assertEqual(result.stderr, b"")
                self.assertEqual(root.stat().st_mode & 0o077, 0)
                for item in (*APP["OMIT"], ".git", ".github", ".env", "android/app/libs"):
                    self.assertFalse((root / item).exists())
                self.assertFalse(list(root.rglob("*.keystore")))
                for name in ("babel.config.js", "metro.config.js", "lib/compat/legacyWireContracts.js",
                             "screens/AnalysisEnsureClient.js"):
                    self.assertNotIn("EXPO_PUBLIC_", (root / name).read_text())
                for name in ("android/app/build.gradle", "ios/Podfile", "lib/iap/iapConfig.js",
                             "screens/SettingsAppSettingsScreen.js", "package-lock.json"):
                    self.assertTrue((root / name).read_bytes() == APP["git"]("show", APP["PIN"] + ":" + name))
                subprocess.run(["node", "--experimental-vm-modules", "--no-warnings",
                                str(HERE / "check_mobile.mjs")], cwd=root, env=env, check=True, timeout=30)
                with self.assertRaises(ValueError):
                    APP["stage"](root, origin, target)

    def test_output_cannot_be_in_checkout(self):
        with self.assertRaises(ValueError):
            APP["stage"](APP["ROOT"] / "mobile-copy", DOMAIN)

    def test_invalid_input_is_not_logged(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp) / "mobile"
            result = subprocess.run([sys.executable, "-IB", str(HERE / "stage_mobile.py"), str(root)],
                                    env={"EMLIS_MOBILE_API_ORIGIN": "https://invalid.invalid/private"},
                                    capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(result.stdout, b"")
            self.assertEqual(result.stderr, b"Emlis-STOP mobile-source\n")
            self.assertFalse(root.exists())


if __name__ == "__main__":
    unittest.main()
