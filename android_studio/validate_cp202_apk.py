#!/usr/bin/env python3
"""Validate a real Gradle-produced CP202 debug APK without claiming device parity."""
import hashlib
import json
import sys
import zipfile
from pathlib import Path

PROJECT = Path(__file__).resolve().parent
ROOT = PROJECT.parent
ASSETS = PROJECT / "app/src/main/assets"
REQUIRED_ASSETS = (
    "game_cp202.html",
    "wing_app202.js",
    "wing_callback_witness202.js",
    "wing_device_repair203.js",
    "title204.png",
    "battle205.png",
    "wing_battle205.js",
    "wing_finale209.js",
    "ending209.png",
    "assets/m148_mtw.png",
    "assets/m149_mtw.png",
    "source_battle_continue_cp186.js",
    "source_encounter_bridge_cp170.js",
    "source_encounter_lifecycle_cp191.js",
    "source_event_routing_cp187.js",
    "source_game_cp190.js",
    "wing_event_guard197.js",
    "wing_runtime194.js",
    "wing_score_stage195.js",
)
APK_DEFAULT = PROJECT / "app/build/outputs/apk/debug/app-debug.apk"


def validate_apk(apk: Path, assets: Path = ASSETS) -> dict:
    if not apk.is_file():
        raise ValueError(f"NO APK PRODUCED: {apk}")
    try:
        with zipfile.ZipFile(apk) as z:
            bad = z.testzip()
            if bad:
                raise ValueError(f"INVALID ZIP MEMBER: {bad}")
            names = set(z.namelist())
            required = {"AndroidManifest.xml", "classes.dex"}
            required.update("assets/" + n for n in REQUIRED_ASSETS)
            missing = required - names
            if missing:
                raise ValueError("MISSING COMPILED APK CONTENT: " + ", ".join(sorted(missing)))
            checked = {}
            for filename in REQUIRED_ASSETS:
                source = assets / filename
                if not source.is_file():
                    raise ValueError(f"MISSING SOURCE ASSET: {source}")
                expected = source.read_bytes()
                inside = z.read("assets/" + filename)
                if inside != expected:
                    raise ValueError(f"STALE/MODIFIED APK ASSET: {filename}")
                checked[filename] = hashlib.sha256(inside).hexdigest()
    except zipfile.BadZipFile as e:
        raise ValueError("NOT A VALID APK ZIP") from e
    return {
        "checkpoint": 202,
        "result": "COMPILED_APK_STATICALLY_VALIDATED_DEVICE_UNTESTED",
        "apk": str(apk),
        "apk_sha256": hashlib.sha256(apk.read_bytes()).hexdigest(),
        "apk_bytes": apk.stat().st_size,
        "verified_asset_sha256": checked,
        "native_director7_fidelity_certified": False,
        "android_device_playtest_passed": False,
    }


def main() -> int:
    apk = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else APK_DEFAULT
    java = PROJECT / "app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java"
    if 'game_cp202.html' not in java.read_text():
        raise ValueError("NATIVE ENTRYPOINT IS NOT CP202")
    cfg = (PROJECT / "app/build.gradle").read_text()
    if 'versionCode 202' not in cfg:
        raise ValueError("ANDROID PROJECT IS NOT CP202")
    result = validate_apk(apk)
    (PROJECT / "CI_CP202_APK_BUILD_RESULT.json").write_text(json.dumps(result, indent=2)+"\n")
    (PROJECT / "CI_CP202_APK_SHA256.txt").write_text(f"{result['apk_sha256']}  {apk.name}\n")
    print(json.dumps(result, indent=2))
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, FileNotFoundError) as exc:
        sys.exit(f"FAIL CP202 BUILD VALIDATION: {exc}")
