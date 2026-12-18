"""Offline Tokyo route check for the exported IPA and/or AAB, before distribution.

Use the two protected variables from stage_mobile.py, then:
  python3 -IB scripts/emlis-cloud-run/check_packages.py build/app.ipa app-release.aab

Requires the reviewed mashos-api/ops/cloud_run/check_endpoints.py next to the
mobile checkout, or pass --scanner PATH. No signing, extraction, or upload.
Only the Tokyo direct URL is accepted. An exact Hermes v96 origin must occur in
the active app bundle. Legacy markers are rejected in every package member.
This does not prove signature validity, runtime routing, or store acceptance.
"""
import argparse
import gzip
from hashlib import sha256
import os
from pathlib import Path
import re
import runpy
import stat
import sys
import zipfile

HERE = Path(__file__).resolve().parent
STAGE = runpy.run_path(str(HERE / "stage_mobile.py"))
SCANNER = HERE.parents[2] / "mashos-api/ops/cloud_run/check_endpoints.py"
# MassyuRed/mashos-api ccfe4424583a02acf2db30d80dc04f689ba5d3d7
DIGEST = "f1320cf49c0a4c91cdc38e68dd0858f694751f442bf806cbe4ca6525857719c9"
ANDROID = "base/assets/index.android.bundle"
IOS = re.compile(r"Payload/[^/]+\.app/main\.jsbundle")
MARKERS = (b"onrender.com", b"render_external_url")
MAX_HERMES = 32 * 1024 ** 2


def require(ok, reason):
    if not ok:
        raise SystemExit("Emlis-STOP mobile-package-" + reason)


def scanner(path):
    # Load only the exact bytes checked, without running the inventory CLI.
    source = path.read_bytes()
    require(sha256(source).hexdigest() == DIGEST, "scanner")
    module = {"__name__": "endpoint_inventory"}
    exec(compile(source, "check_endpoints.py", "exec"), module)
    return module


def validate_members(archive, kind, limit):
    members = archive.infolist()
    require(sum(m.file_size for m in members) <= limit, "size")
    names = set()
    bundles = []
    for item in members:
        name = item.filename
        key = name.removesuffix("/").casefold()
        require(name == item.orig_filename and key not in names and "\\" not in name
                and not {".", "..", ""}.intersection(key.split("/"))
                and not stat.S_ISLNK(item.external_attr >> 16)
                and not item.flag_bits & 1, "member")
        names.add(key)
        if item.is_dir():
            require(item.file_size == 0, "directory")
            continue
        require(not key.endswith((".ipa", ".aab", ".apk", ".zip", ".xz", ".br", ".7z", ".tar")),
                "nested")
        if key.split("/")[-1] in ("main.jsbundle", "index.android.bundle"):
            bundles.append(name)
    require(len(bundles) == 1, "bundle-count")
    active, = bundles
    require((kind == ".ipa" and IOS.fullmatch(active)) or
            (kind == ".aab" and active == ANDROID), "entry")
    manifest = active.rsplit("/", 1)[0] + "/Info.plist" if kind == ".ipa" else "base/manifest/AndroidManifest.xml"
    require(archive.getinfo(manifest).file_size > 0, "manifest")
    return active


def inspect_entry(stream, scan, expected, active, remaining):
    code = bytearray() if active else None
    tail = b""
    while chunk := stream.read(scan["CHUNK"]):
        remaining -= len(chunk)
        require(remaining >= 0, "size")
        # Also catch marker strings adjacent to other Hermes constants, crossing
        # a chunk boundary, or embedded as UTF-16.
        data = tail + chunk.replace(b"\x00", b"").lower()
        require(not any(marker in data for marker in MARKERS), "legacy")
        tail = data[-32:]
        if active:
            require(len(code) + len(chunk) <= MAX_HERMES, "size")
            code.extend(chunk)
    if active:
        require(code.startswith(scan["HBC_MAGIC"]), "hermes")
        require(scan["hermes_origin"](code, expected), "origin")
        other = re.compile(rb"(?!" + expected.pattern + rb"$)(?:api\.emlis\.app|emlis-api-[a-z0-9.-]+\.run\.app)")
        # No other Emlis API origin in this release, even if the correct URL
        # also appeared in an unused constant.
        require(not scan["hermes_origin"](code, other), "mixed")
    return remaining


def check_package(path, scan, expected, *, verify=None):
    kind = path.suffix.lower()
    require(kind in (".ipa", ".aab") and path.is_file() and not path.is_symlink(), "input")
    with path.open("rb") as handle:
        before = os.fstat(handle.fileno())
        digest = sha256()
        while chunk := handle.read(scan["CHUNK"]):
            digest.update(chunk)
        with zipfile.ZipFile(handle) as archive:
            active = validate_members(archive, kind, scan["ARCHIVE_LIMIT"])
            remaining = scan["ARCHIVE_LIMIT"]
            for item in archive.infolist():
                if not item.is_dir():
                    with archive.open(item) as stream:
                        # Android libraries may contain gzip resources such as
                        # public suffix lists. Inspect the decompressed data.
                        if item.filename.lower().endswith(".gz"):
                            with gzip.GzipFile(fileobj=stream) as uncompressed:
                                remaining = inspect_entry(uncompressed, scan, expected, False, remaining)
                        else:
                            remaining = inspect_entry(stream, scan, expected, item.filename == active, remaining)
            if verify is not None:
                verify(archive, active)
        after = path.stat()
        require(os.path.samestat(before, after) and before.st_size == after.st_size
                and before.st_mtime_ns == after.st_mtime_ns and not path.is_symlink(), "changed")
    return kind[1:], digest.hexdigest()


class Parser(argparse.ArgumentParser):
    def error(self, message):
        require(False, "arguments")


def main(argv, env):
    cli = Parser(description=__doc__, allow_abbrev=False)
    cli.add_argument("--scanner", type=Path, default=SCANNER)
    cli.add_argument("packages", type=Path, nargs="+")
    opts = cli.parse_args(argv)
    require(len(opts.packages) <= 2 and
            len({p.suffix.lower() for p in opts.packages}) == len(opts.packages), "arguments")
    try:
        api = STAGE["origin"](env.get("EMLIS_MOBILE_API_ORIGIN", ""), env.get("EMLIS_PRODUCTION_TARGET", ""))
        require(api.endswith(".asia-northeast1.run.app"), "target")
    except ValueError:
        require(False, "target")
    scan = scanner(opts.scanner)
    expected = re.compile(re.escape(api.removeprefix("https://").encode("ascii")))
    results = [check_package(path, scan, expected) for path in opts.packages]
    print("Emlis-MOBILE-ROUTE-OK", *(kind + "=" + digest for kind, digest in results))


if __name__ == "__main__":
    try:
        main(sys.argv[1:], os.environ)
    except Exception:
        raise SystemExit("Emlis-STOP mobile-package-unreadable") from None
