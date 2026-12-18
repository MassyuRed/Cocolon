"""Offline unsigned archive fixtures. Optionally set EMLIS_TEST_HERMESC to RN 0.77.3's hermesc."""
from contextlib import redirect_stdout
import gzip
import hashlib
import io
import os
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import unittest
from unittest.mock import patch
import zipfile

HERE = Path(__file__).resolve().parent
M = runpy.run_path(str(HERE / "check_packages.py"))
ORIGIN = "https://emlis-api-1234567890.asia-northeast1.run.app"
TARGET = "1234567890:emlis-prod-" + "a" * 16
ENV = dict(EMLIS_MOBILE_API_ORIGIN=ORIGIN, EMLIS_PRODUCTION_TARGET=TARGET)
IOS = "Payload/Emlis.app/main.jsbundle"
ANDROID = "base/assets/index.android.bundle"


def hbc(*strings, wide=False):
    header = bytearray(128)
    header[:8] = bytes.fromhex("c61fbc03c103191f")
    storage, entries = bytearray(), bytearray()
    for s in strings:
        entries.extend(struct.pack("<I", len(s) << 24 | len(storage) << 1 | int(wide)))
        storage.extend(s.encode("utf-16le" if wide else "ascii"))
    struct.pack_into("<I", header, 8, 96)
    struct.pack_into("<I", header, 32, len(header) + len(entries) + len(storage) + 20)
    struct.pack_into("<III", header, 52, len(strings), 0, len(storage))
    body = header + entries + storage
    return body + hashlib.sha1(body).digest()


class Packages(unittest.TestCase):
    def setUp(self):
        self.root = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.enterContext(patch.dict(M["STAGE"]["origin"].__globals__,
                                     TARGET_HASH=hashlib.sha256(TARGET.encode()).hexdigest()))
        self.enterContext(patch("socket.socket.connect", side_effect=AssertionError))
        self.out = self.enterContext(redirect_stdout(io.StringIO()))

    def pack(self, ext, code, extra=None, entry=None):
        path = self.root / ("private-name." + ext)
        with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as archive:
            manifest = "Payload/Emlis.app/Info.plist" if ext == "ipa" else "base/manifest/AndroidManifest.xml"
            archive.writestr(manifest, b"fixture")
            archive.writestr(entry or (IOS if ext == "ipa" else ANDROID), code)
            for key, value in (extra or {}).items():
                archive.writestr(key, value)
        return path

    def check(self, *paths, env=ENV):
        M["main"]([str(p) for p in paths], env)

    def test_both_and_receipts(self):
        a, b = [self.pack(ext, hbc(ORIGIN, "next", wide=wide))
                for ext, wide in [("ipa", True), ("aab", False)]]
        self.check(a, b)
        output = self.out.getvalue()
        for p in (a, b):
            self.assertIn(p.suffix[1:] + "=" + hashlib.sha256(p.read_bytes()).hexdigest(), output)
        self.assertNotIn("private-name", output)
        self.assertNotIn(ORIGIN, output)

    def test_reject_decoy_outside_active_code_and_no_partial_success(self):
        good = self.pack("aab", hbc(ORIGIN))
        for bad in (ORIGIN+".invalid", ORIGIN+"@invalid", ORIGIN+"/", "http://example.invalid"):
            other = self.pack("ipa", hbc(bad), {"decoy": ORIGIN.encode()})
            self.assertRaisesRegex(SystemExit, "package-origin", self.check, good, other)
        self.assertEqual(self.out.getvalue(), "")

    def test_reject_another_project_and_domain_in_same_code(self):
        for other in (ORIGIN.replace("123", "987"), "https://api.emlis.app"):
            path = self.pack("aab", hbc(ORIGIN, other))
            self.assertRaisesRegex(SystemExit, "package-mixed", self.check, path)

    def test_reject_legacy_in_code_or_other_members(self):
        for term in ("old.onrender.com", "prefixRENDER_EXTERNAL_URLsuffix"):
            path = self.pack("aab", hbc(ORIGIN, term))
            self.assertRaisesRegex(SystemExit, "package-legacy", self.check, path)
            raw = b"x" * (256 * 1024 - 6) + term.encode("utf-16le")
            path = self.pack("ipa", hbc(ORIGIN), {"Payload/Emlis.app/supplement": raw})
            self.assertRaisesRegex(SystemExit, "package-legacy", self.check, path)

    def test_android_library_gzip_data_is_checked_after_expansion(self):
        resource = "base/root/okhttp3/internal/publicsuffix/publicsuffixes.gz"
        self.check(self.pack("aab", hbc(ORIGIN), {resource: gzip.compress(b"fixture")}))
        path = self.pack("aab", hbc(ORIGIN), {resource: gzip.compress(b"old.onrender.com")})
        self.assertRaisesRegex(SystemExit, "package-legacy", self.check, path)

    def test_reject_incorrect_entry_and_multiple_bundles(self):
        code = hbc(ORIGIN)
        self.assertRaisesRegex(SystemExit, "package-entry", self.check, self.pack("ipa", code, entry=ANDROID))
        for name in ("Payload/Other.app/main.jsbundle", IOS.upper(), "other.zip", "../file"):
            self.assertRaises(SystemExit, self.check, self.pack("ipa", code, {name: b"extra"}))

    def test_reject_corrupt_uncompiled_or_old_bundle(self):
        self.assertRaises(ValueError, self.check, self.pack("ipa", hbc(ORIGIN)[:-2]))
        old = HERE.parents[1] / "android/app/src/main/assets/index.android.bundle"
        for data in [ORIGIN.encode(), old.read_bytes() if old.exists() else b""]:
            self.assertRaises(SystemExit, self.check, self.pack("aab", data))

    def test_decline_untrusted_inputs(self):
        path = self.pack("ipa", hbc(ORIGIN))
        self.assertRaises(SystemExit, self.check, path, path)
        self.assertRaises(SystemExit, self.check, path, env={})
        self.assertRaises(SystemExit, self.check, path, env=dict(ENV, EMLIS_MOBILE_API_ORIGIN="https://api.emlis.app"))
        clone = self.root / "clone.ipa"
        clone.symlink_to(path)
        self.assertRaises(SystemExit, self.check, clone)
        self.assertRaisesRegex(SystemExit, "package-scanner", M["scanner"], path)

    @unittest.skipUnless(os.getenv("EMLIS_TEST_HERMESC"), "optional RN 0.77.3 hermesc")
    def test_real_compiler(self):
        src = self.root / "test.js"
        dest = self.root / "test.hbc"
        for use_old in (False, True):
            src.write_text('global.api = "' + ORIGIN + '";' +
                           ('global.old = "https://old.onrender.com";' if use_old else ""))
            subprocess.run([os.environ["EMLIS_TEST_HERMESC"], "-O", "-emit-binary", "-out", dest, src],
                           check=True, capture_output=True, timeout=20)
            for ext in ("aab", "ipa"):
                package = self.pack(ext, dest.read_bytes())
                if use_old:
                    self.assertRaisesRegex(SystemExit, "package-legacy", self.check, package)
                else:
                    self.check(package)


if __name__ == "__main__":
    unittest.main()
