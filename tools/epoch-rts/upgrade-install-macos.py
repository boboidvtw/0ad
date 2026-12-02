#!/usr/bin/env python3
"""Purpose: verify upgrading an installed epoch_rts .pyromod in place (old -> new) on official 0 A.D. R28 macOS. Created: 2026-12-02.
SPDX-License-Identifier: GPL-2.0-or-later

Runs the game with CFFIXED_USER_HOME pointing at a throw-away home, so the real
~/Library/Application Support/0ad (whose mods/epoch_rts is a symlink to this checkout)
is never touched. Phase "old" installs the old package and plays 100 turns to fill the
cache; phase "new" installs the new package over it without deleting anything and plays
a whole duel against epoch_petra from the installed zip.
"""
import argparse
import hashlib
import json
import os
import pathlib
import re
import subprocess
import time
import zipfile

APP_DEFAULT = pathlib.Path("/Applications/0 A.D..app")


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def install(binary, home, package, log_path):
    """Like a Finder double-click: install only, with no epoch_rts enabled (R28 checks -mod before installing)."""
    return run(binary, home, [str(package), "-mod=mod", "-mod=public", "-autostart=random/mainland",
                              "-autostart-players=2", "-autostart-size=128", "-autostart-nonvisual",
                              "-autostart-disable-replay"], log_path, 60, stop_turn=5)


def run_game(binary, home, extra, log_path, deadline_s, stop_turn=None):
    return run(binary, home, ["-mod=mod", "-mod=public", "-mod=epoch_rts",
               "-autostart=random/epoch_frontier_duel", "-autostart-players=2", "-autostart-size=192",
               "-autostart-seed=42", "-autostart-civ=1:epoch", "-autostart-civ=2:epoch",
               "-autostart-nonvisual", *extra], log_path, deadline_s, stop_turn)


def run(binary, home, args, log_path, deadline_s, stop_turn=None):
    env = dict(os.environ, CFFIXED_USER_HOME=str(home))
    command = [str(binary), *args]
    with log_path.open("x") as handle:
        process = subprocess.Popen(command, env=env, stdout=handle, stderr=subprocess.STDOUT)
        deadline = time.monotonic() + deadline_s
        try:
            while process.poll() is None and time.monotonic() < deadline:
                turns = re.findall(r"Turn (\d+) \(", log_path.read_text(errors="replace"))
                if stop_turn and turns and int(turns[-1]) >= stop_turn:
                    break
                time.sleep(0.2)
        finally:
            if process.poll() is None:
                process.terminate()
                process.wait(timeout=10)
    text = log_path.read_text(errors="replace")
    turns = re.findall(r"Turn (\d+) \(", text)
    return {"exit_code": process.returncode, "last_turn": int(turns[-1]) if turns else None,
            "duel_ready": "Epoch RTS T04: Duel ready;" in text,
            "errors_or_warnings": [l for l in text.splitlines()
                                   if re.search(r"ERROR|WARNING|uncaught exception|Assertion failed", l)]}


def installed_state(home, package):
    mod_dir = home / "Library/Application Support/0ad/mods/epoch_rts"
    zip_path = mod_dir / "epoch_rts.zip"
    with zipfile.ZipFile(package) as pkg:
        packaged_json = json.loads(pkg.read("mod.json"))
    return {"files": sorted(p.name for p in mod_dir.iterdir()) if mod_dir.is_dir() else [],
            "zip_matches_package": zip_path.is_file() and sha256(zip_path) == sha256(package),
            "mod_json_version": json.loads((mod_dir / "mod.json").read_text())["version"],
            "package_version": packaged_json["version"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--old", required=True, type=pathlib.Path)
    parser.add_argument("--new", required=True, type=pathlib.Path)
    parser.add_argument("--home", required=True, type=pathlib.Path, help="throw-away home; must not exist")
    parser.add_argument("--app", default=APP_DEFAULT, type=pathlib.Path)
    args = parser.parse_args()
    args.home = args.home.resolve()
    if args.home.exists():
        parser.error("--home must not exist; it is created fresh for each run")
    if subprocess.run(["pgrep", "-x", "pyrogenesis"], capture_output=True).returncode != 1:
        parser.error("Close running 0 A.D. instances first")
    binary = args.app / "Contents/MacOS/pyrogenesis"
    logs = args.home / "run-logs"
    logs.mkdir(parents=True)
    report = {"old": str(args.old.name), "new": str(args.new.name)}

    report["install_old"] = install(binary, args.home, args.old.resolve(), logs / "install-old.log")
    report["phase_old"] = run_game(binary, args.home, ["-autostart-disable-replay"],
                                   logs / "old.log", 60, stop_turn=100)
    report["phase_old"]["installed"] = installed_state(args.home, args.old)
    cache = args.home / "Library/Caches/0ad"
    report["phase_old"]["cache_files"] = sum(1 for p in cache.rglob("*") if p.is_file())

    replays = args.home / "Library/Application Support/0ad/replays/0.28.0"
    report["install_new"] = install(binary, args.home, args.new.resolve(), logs / "install-new.log")
    report["phase_new"] = run_game(binary, args.home,
                                   ["-autostart-aiseed=42", "-autostart-ai=2:epoch_petra", "-autostart-aidiff=2:3"],
                                   logs / "new.log", 300)
    report["phase_new"]["installed"] = installed_state(args.home, args.new)
    metas = sorted(replays.glob("*/metadata.json"))
    outcome = None
    if len(metas) == 1:
        meta = json.loads(metas[0].read_text())
        outcome = {"seconds": meta["timeElapsed"] / 1000,
                   "states": [p.get("state") for p in meta["playerStates"][1:]]}
    report["phase_new"]["ai_outcome"] = outcome

    old, new = report["phase_old"], report["phase_new"]
    installs_clean = not report["install_old"]["errors_or_warnings"] and not report["install_new"]["errors_or_warnings"]
    report["passed"] = (installs_clean and old["duel_ready"] and not old["errors_or_warnings"] and old["installed"]["zip_matches_package"]
                        and old["cache_files"] > 0
                        and new["duel_ready"] and not new["errors_or_warnings"] and new["exit_code"] == 0
                        and new["installed"]["zip_matches_package"]
                        and new["installed"]["mod_json_version"] == new["installed"]["package_version"]
                        and new["installed"]["files"] == ["epoch_rts.zip", "mod.json"]
                        and outcome is not None and outcome["states"] == ["defeated", "won"])
    (args.home / "result.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
