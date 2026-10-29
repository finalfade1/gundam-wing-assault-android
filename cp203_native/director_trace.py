#!/usr/bin/env python3
"""Milestone D7-M1: parse an independently captured Director log, fail closed.
Does not execute Director and never labels a synthetic/CP202 trace "native".
"""
from __future__ import annotations
import argparse
import hashlib
import json
import pathlib
import re
import sys

ORIGINAL_DIR_SHA256 = "1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c"
ORIGINAL_DCR_SHA256 = "7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa"
# Standard Director Trace option; compare an actual capture before using as evidence.
NATIVE_HANDLER = re.compile(
    r"==\s*Frame:\s*(\d+)\s+Script:\s*([^\s]+)\s+Handler:\s*([A-Za-z_][\w]*)", re.I
)
MARKER = re.compile(r"CP202\|([A-Za-z_]\w*)(?:\|([^ \r\n]+))?")
PORT_CALL_KINDS = {"AUTHORED_HANDLER_CALL", "AUTHORED_SCORE_HANDLER_CALL"}

def sha256_file(path):
    h = hashlib.sha256()
    with pathlib.Path(path).open("rb") as inp:
        for block in iter(lambda: inp.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()

def assert_originals(original_dir, original_dcr=None):
    actual = sha256_file(original_dir)
    if actual != ORIGINAL_DIR_SHA256:
        raise ValueError("Original DIR SHA-256 mismatch: " + actual)
    if original_dcr:
        actual_dcr = sha256_file(original_dcr)
        if actual_dcr != ORIGINAL_DCR_SHA256:
            raise ValueError("Original DCR SHA-256 mismatch: " + actual_dcr)

def parse_native(raw):
    events = []
    for line_no, line in enumerate(raw.splitlines(), 1):
        m = NATIVE_HANDLER.search(line)
        if m:
            events.append({"event": m.group(3), "frame": int(m.group(1)),
                           "script": m.group(2), "source_line": line_no,
                           "capture": "DIRECTOR_TRACE_SCRIPT_LINE"})
            continue
        m = MARKER.search(line)
        if m:
            params = {}
            for part in (m.group(2) or "").split("|"):
                if "=" in part:
                    k, v = part.split("=", 1)
                    params[k] = v
            if "frame" not in params or not params["frame"].isdigit():
                continue
            events.append({"event": m.group(1), "frame": int(params["frame"]),
                           "script": params.get("script"),
                           "source_line": line_no,
                           "capture": "DIRECTOR_PROBE_MARKER"})
    return events

def read_android(path):
    payload = json.loads(pathlib.Path(path).read_text(encoding="utf-8"))
    witness = payload.get("callbackWitness", {})
    if payload.get("checkpoint") != 202:
        raise ValueError("Expected a CP202 device JSON export, not another format")
    if witness.get("eventOrigin") != "RECOVERED_SCRIPT_PORT_RUNTIME_NOT_NATIVE_DIRECTOR":
        raise ValueError("Wrong or missing CP202 witness origin")
    if witness.get("warnings"):
        raise ValueError("CP202 witness has log gaps or warnings; capture again")
    src = witness.get("observedSourceCallbacks", [])
    seqs = [entry.get("seq") for entry in src]
    if any(not isinstance(n, int) for n in seqs) or any(a >= b for a, b in zip(seqs, seqs[1:])):
        raise ValueError("Nonmonotonic or missing CP202 event sequence")
    result = []
    for entry in src:
        if entry.get("kind") in PORT_CALL_KINDS:
            if not entry.get("name") or not isinstance(entry.get("frame"), int):
                raise ValueError("Incomplete CP202 callback call")
            result.append({"frame": entry["frame"], "event": entry["name"],
                           "script": entry.get("script"), "seq": entry["seq"],
                           "capture": "TRANSLATED_JAVASCRIPT_PORT"})
    return result

def parse_window(value):
    start, end = [int(x) for x in value.split(":")]
    if not 1 <= start <= end <= 363:
        raise ValueError("Frame window must be between 1 and 363, e.g. 114:149")
    return start, end

def in_window(events, first, last):
    return [e for e in events if first <= e["frame"] <= last]

def compare(native, android):
    # DO NOT equate a traceScript Script number to a JS script path/ID.
    # Only the ordered event names and Score frame numbers are comparable.
    if not native or not android:
        return {"status": "INSUFFICIENT_OBSERVATIONS", "verified": False,
                "nativeEvents": len(native), "androidEvents": len(android)}
    for index, (a, b) in enumerate(zip(native, android)):
        if (a["event"].lower(), a["frame"]) != (b["event"].lower(), b["frame"]):
            return {"status": "FIRST_DIVERGENCE", "verified": False,
                    "index": index, "native": a, "android": b,
                    "nativeEvents": len(native), "androidEvents": len(android)}
    if len(native) != len(android):
        i = min(len(native), len(android))
        return {"status": "EVENT_COUNT_DIVERGENCE", "verified": False,
                "index": i, "nextNative": native[i] if i < len(native) else None,
                "nextAndroid": android[i] if i < len(android) else None,
                "nativeEvents": len(native), "androidEvents": len(android)}
    return {"status": "EVENT_FRAME_SEQUENCE_MATCH_ONLY", "verified": False,
            "matched": len(native), "nativeEvents": len(native), "androidEvents": len(android),
            "director7ParityCertified": False,
            "note": "Matching selected events does not prove event semantics, sprite state, Xtra fidelity, audio or pixels."}

def run():
    p = argparse.ArgumentParser(description="D7-M1 fail-closed native-event evidence parser")
    p.add_argument("--native-log", required=True, type=pathlib.Path)
    p.add_argument("--original-dir", required=True, type=pathlib.Path)
    p.add_argument("--original-dcr", type=pathlib.Path)
    p.add_argument("--android-trace", type=pathlib.Path)
    p.add_argument("--frames", default="1:363")
    p.add_argument("--out", type=pathlib.Path)
    p.add_argument("--native-runtime", help="Observed Director application version; must come from operator")
    p.add_argument("--flash-xtra", help="Observed installed Flash Asset Xtra build; must come from operator")
    args = p.parse_args()
    assert_originals(args.original_dir, args.original_dcr)
    first, last = parse_window(args.frames)
    raw = args.native_log.read_bytes()
    if len(raw) < 20:
        raise ValueError("Native log empty/implausibly short")
    try:
        trace = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        trace = raw.decode("cp1252")
    native = in_window(parse_native(trace), first, last)
    if not native:
        raise ValueError("No Director Trace lines or CP202 probe markers for requested window; NOT A NATIVE CAPTURE")
    output = {
        "milestone": "D7-M1", "nativeRuntimeExecutedByThisTool": False,
        "nativeLogSha256": hashlib.sha256(raw).hexdigest(),
        "originalDirSha256": ORIGINAL_DIR_SHA256,
        "originalDcrSha256": ORIGINAL_DCR_SHA256 if args.original_dcr else None,
        "nativeRuntimeClaim": args.native_runtime or "UNRECORDED",
        "flashXtraClaim": args.flash_xtra or "UNRECORDED",
        "window": [first, last], "nativeEventCount": len(native),
        "nativePreview": native[:24], "nativeCaptureIndependentlyAuthenticated": False,
        "director7ParityCertified": False
    }
    if args.android_trace:
        android = in_window(read_android(args.android_trace), first, last)
        output["comparison"] = compare(native, android)
    else:
        output["comparison"] = {"status": "ANDROID_TRACE_NOT_SUPPLIED", "verified": False}
    blob = json.dumps(output, indent=2) + "\n"
    if args.out:
        args.out.write_text(blob, encoding="utf-8")
    print(blob)
    # Fail closed: without two independent logs, no verified comparison.
    return 0 if args.android_trace and output["comparison"]["status"] == "EVENT_FRAME_SEQUENCE_MATCH_ONLY" else 2

if __name__ == "__main__":
    try:
        sys.exit(run())
    except (OSError, ValueError, KeyError, json.JSONDecodeError) as ex:
        print(json.dumps({"status": "BLOCKED_NO_VALID_EVIDENCE", "reason": str(ex)}), file=sys.stderr)
        sys.exit(2)
