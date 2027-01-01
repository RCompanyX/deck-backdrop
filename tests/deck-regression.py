#!/usr/bin/env python3
"""Run the theme's regression checks from the PC against the Deck's CEF."""

import argparse
import base64
from collections import Counter
import hashlib
import json
import os
from pathlib import Path
import socket
import struct
from urllib.parse import urlsplit
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parents[1]
MATRIX = json.loads((ROOT / "tests/regression-matrix.json").read_text())
STATUSES = ("PASS", "FAIL", "BLOCKED", "PENDING", "N/A")
COVERAGE = {
    "Home: background position": "home",
    "Home: full-screen background": "home",
    "Home: library background": "home",
    "Details: hide top bar": "details",
    "Details: action row transparency": "details",
    "Details: button background color": "details",
    "Details: button text and icon color": "details",
    "Top bar: hide search": "home",
    "Top bar: hide notification bell": "home",
    "Top bar: hide network icon": "home",
    "Top bar: hide recent chats": "home",
    "Top bar: hide battery indicator": "home",
    "Top bar: hide clock": "home",
    "Top bar: hide active voice chat": "home",
    "Top bar: hide account avatar": "home",
    "Steam menu: style": "steam",
    "Quick Access: style": "quick",
    "General: hide bottom bar": "home, details, steam, quick, shared",
    "General: volume indicator": "volume",
}
VERSIONS = {
    "steamos": "SteamOS version/build and channel",
    "steam": "Steam Client build and channel",
    "decky": "Decky version",
    "css_loader": "CSS Loader version",
}


def evaluate(endpoint, page, expression, wait=0):
    """Send one Runtime.evaluate request over the local CEF WebSocket."""
    address = urlsplit(page["webSocketDebuggerUrl"])
    key = base64.b64encode(os.urandom(16)).decode()
    accept = base64.b64encode(hashlib.sha1(
        (key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode()
    ).digest())
    with socket.create_connection((endpoint.hostname, endpoint.port or 80), timeout=wait + 12) as connection:
        with connection.makefile("rb") as stream:
            connection.sendall((
                f"GET {address.path} HTTP/1.1\r\nHost: {endpoint.netloc}\r\n"
                "Upgrade: websocket\r\nConnection: Upgrade\r\n"
                f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
            ).encode())
            status = stream.readline().split()
            headers = {}
            for line in stream:
                if line == b"\r\n":
                    break
                name, _, value = line.partition(b":")
                headers[name.lower()] = value.strip()
            if status[1:2] != [b"101"] or headers.get(b"sec-websocket-accept") != accept:
                raise ValueError("CEF rejected the WebSocket connection")

            def send(opcode, payload):
                length = len(payload)
                if length < 126:
                    size = bytes([128 | length])
                else:
                    size = b"\xff" + struct.pack("!Q", length)
                mask = os.urandom(4)
                connection.sendall(bytes([128 | opcode]) + size + mask + bytes(
                    byte ^ mask[index % 4] for index, byte in enumerate(payload)
                ))

            send(1, json.dumps({"id": 1, "method": "Runtime.evaluate", "params": {
                "expression": expression, "returnByValue": True, "awaitPromise": True,
            }}).encode())
            fragments = bytearray()
            while True:
                header = stream.read(2)
                if len(header) != 2:
                    raise ValueError("CEF closed the connection")
                flags, length = header
                if length == 126:
                    length = struct.unpack("!H", stream.read(2))[0]
                elif length == 127:
                    length = struct.unpack("!Q", stream.read(8))[0]
                payload = stream.read(length)
                opcode = flags & 15
                if opcode == 8:
                    raise ValueError("CEF closed the WebSocket")
                if opcode == 9:
                    send(10, payload)
                if opcode not in (0, 1):
                    continue
                fragments.extend(payload)
                if not flags & 128:
                    continue
                message = json.loads(fragments)
                fragments.clear()
                if message.get("id") != 1:
                    continue
                result = message.get("result", {})
                if "exceptionDetails" in result or "error" in message or "value" not in result.get("result", {}):
                    raise ValueError("CEF could not run the checks")
                return result["result"]["value"]


def row(status, check, layer, evidence, *, required=True):
    return dict(status=status, id=check, layer=layer, evidence=evidence, required=required)


def manifest_checks(manifest, css):
    known_targets = {"bigpicture", "MainMenu.*", "QuickAccess.*"}
    patch_targets = {
        "hide-footer.css": known_targets,
        "steam-menu.css": {"bigpicture", "MainMenu.*"},
        "quick-access.css": {"bigpicture", "QuickAccess.*"},
        **{f"hide-home-{name}.css": {"bigpicture", "QuickAccess.*"}
           for name in ("battery", "clock", "network", "notification-bell", "profile", "recent-chats", "voice-chat")},
    }

    def valid_targets(targets):
        return (isinstance(targets, list) and bool(targets)
                and all(isinstance(target, str) and target in known_targets for target in targets))

    def valid_value(prop, value):
        if prop.startswith("--"):
            return (isinstance(value, list) and len(value) == 2 and isinstance(value[0], str)
                    and value[1] == "bigpicture")
        return (prop in css and valid_targets(value)
                and set(value) == patch_targets.get(prop, {"bigpicture"}))

    inject = manifest.get("inject", {})
    patches = manifest.get("patches", {})
    missing_coverage = set(patches) - COVERAGE.keys()
    obsolete_checks = COVERAGE.keys() - set(patches)
    yield row("PASS" if not (missing_coverage or obsolete_checks) else "FAIL", "manifest/coverage",
              "manifest", f"{len(patches)} settings; missing coverage: {', '.join(sorted(missing_coverage)) or 'none'}; "
              f"obsolete checks: {', '.join(sorted(obsolete_checks)) or 'none'}.")
    for filename in sorted(set(inject) | {"home.css", "game-details.css"}):
        targets = inject.get(filename)
        valid = filename in css and valid_targets(targets) and set(targets) == {"bigpicture"}
        yield row("PASS" if valid else "FAIL", f"manifest/inject/{filename}", "manifest",
                  "Always injected into Big Picture." if valid else "Expected a local stylesheet targeting Big Picture.")
    for name, patch in patches.items():
        values = patch.get("values", {})
        valid = isinstance(values, dict) and isinstance(patch.get("default"), str) and patch["default"] in values and all(
            isinstance(entries, dict) and all(valid_value(prop, value) for prop, value in entries.items())
            for entries in values.values()
        ) and all(
            component.get("on") in values and bool(component.get("default"))
            and bool(component.get("css_variable")) and component.get("tabs") == ["bigpicture"]
            for component in patch.get("components", [])
        )
        yield row("PASS" if valid else "FAIL", f"manifest/setting/{name}", "manifest",
                  f"Default: {patch.get('default')}; coverage: {COVERAGE.get(name, 'missing')}."
                  if valid else "Invalid default, stylesheet, variable, component or injection target.")


class Deck:
    def __init__(self, base_url, manifest, css):
        self.base_url = base_url.rstrip("/")
        self.endpoint = urlsplit(base_url)
        self.manifest = manifest
        self.css = css
        self.script = (ROOT / "tests/deck-regression.js").read_text()

    def get(self, path):
        with urlopen(self.base_url + path, timeout=5) as response:
            return json.load(response)

    def target(self, pages, kind):
        matches = [page for page in pages if kind.lower() in page["title"].lower()]
        if len(matches) == 1:
            return matches[0]
        if kind == "Big":
            # The title of Steam's main target depends on its language.
            candidates = matches or [page for page in pages
                                     if not any(menu in page["title"].lower()
                                                for menu in ("mainmenu", "quickaccess"))]
            main_pages = []
            for page in candidates:
                try:
                    if evaluate(self.endpoint, page,
                                'document.visibilityState === "visible" && !!document.querySelector(".BasicUI")'):
                        main_pages.append(page)
                except (OSError, ValueError, KeyError):
                    continue
            if len(main_pages) == 1:
                return main_pages[0]
        return None

    def collect(self, report, case, profile, mode, wait):
        scene, _, variant = case.partition(":")
        kind = {"steam": "MainMenu", "steam-running": "MainMenu",
                "quick": "QuickAccess", "quick-keyboard": "QuickAccess"}.get(scene, "Big")
        prefix = f"{profile}/{case}/{mode}"
        results = []
        try:
            pages = [page for page in self.get("/json/list") if page.get("type") == "page"
                     and page.get("webSocketDebuggerUrl")]
            if not report["meta"].get("cef"):
                report["meta"]["cef"] = self.get("/json/version").get("Browser", "unknown")
            target = self.target(pages, kind)
            if target is None:
                return [row("BLOCKED", f"{prefix}/target", "setup", f"{kind} CEF target unavailable or ambiguous.")]
            results.extend(self.measure(report, target, prefix, scene, profile, mode, wait, variant))
            if kind == "QuickAccess" and any(result["status"] == "PASS" for result in results):
                big = self.target(pages, "Big")
                if big is None:
                    results.append(row("BLOCKED", f"{prefix}/container/target", "setup", "Big Picture CEF target unavailable."))
                else:
                    results.extend(self.measure(report, big, prefix, "quick-container", profile, mode, 0, ""))
        except (OSError, ValueError, KeyError, TypeError) as error:
            results.append(row("BLOCKED", f"{prefix}/connection", "setup",
                               f"CEF connection or execution failed ({type(error).__name__}). Check Gaming Mode and remote CEF."))
        return results

    def measure(self, report, target, prefix, scene, profile, mode, wait, variant):
        payload = json.dumps([scene, self.manifest, self.css, profile, mode, wait * 1000, variant])
        result = evaluate(self.endpoint, target, f"({self.script})(...{payload})", wait)
        suffix = "/container" if scene == "quick-container" else ""
        report["viewports"][prefix + suffix] = result["viewport"]
        return [row(status, f"{prefix}{suffix}/{check}", layer, evidence)
                for status, check, layer, evidence in result["rows"]]


def markdown_cell(value):
    return str(value).replace("|", r"\|").replace("\n", " ")


def exit_code(rows):
    if any(result["status"] == "FAIL" for result in rows):
        return 1
    if any(result["required"] and result["status"] in {"BLOCKED", "PENDING"} for result in rows):
        return 2
    return 0


def markdown(report):
    meta = report["meta"]
    rows = report["rows"]
    counts = Counter(result["status"] for result in rows)
    verdict = {0: "PASS", 1: "FAIL", 2: "INCOMPLETE"}[exit_code(rows)]
    lines = [f"# Steam Deck regression: {meta['run']}", "", f"**{verdict}** · "
             + ", ".join(f"{counts[status]} {status}" for status in STATUSES), "",
             f"Local theme **{meta['theme']}** · source SHA-256 `{meta['source_sha256']}`",
             f"Display: **{meta['display']}** ({meta['display_source']}) · CEF: {meta.get('cef', 'not measured')}"]
    lines.extend(f"- {label}: {markdown_cell(meta.get(key) or 'not recorded')}" for key, label in VERSIONS.items())
    if report["viewports"]:
        lines += ["", "CEF viewports (CSS px):"]
        lines.extend(f"- `{case}`: {width} × {height}, DPR {dpr}"
                     for case, (width, height, dpr) in report["viewports"].items())
    lines += ["", "| Result | Layer | Case / check | Evidence |", "| --- | --- | --- | --- |"]
    lines.extend("| " + " | ".join(markdown_cell(result[key]) for key in ("status", "layer", "id", "evidence")) + " |"
                 for result in rows)
    return "\n".join(lines) + "\n"


def checkpoint(report, args):
    if args.json_output:
        temporary = args.json_output.with_name(args.json_output.name + ".tmp")
        temporary.write_text(json.dumps(report, indent=2) + "\n")
        temporary.replace(args.json_output)


def guided(deck, report, args):
    rows = report["rows"]
    groups = MATRIX[args.suite]
    manuals = MATRIX["manual"]["smoke"] + (MATRIX["manual"]["full"] if args.suite == "full" else [])
    # Restoration is always last, even if a prior check could not be completed.
    manuals = [entry for entry in manuals if entry[0] != "restore"] + [
        entry for entry in manuals if entry[0] == "restore"
    ]
    remaining = {
        f"{profile}/{case}": row("PENDING", f"{profile}/{case}/not-run", "setup", "Case not run.")
        for profile, *cases in groups for case in cases
    }
    remaining.update({f"manual/{key}": row("PENDING", f"manual/{key}", "manual", instruction)
                      for key, instruction in manuals})

    def save_progress():
        checkpoint({**report, "rows": [*rows, *remaining.values()]}, args)

    try:
        save_progress()
        answer = input(f"Confirm the {args.display} display is active [Enter / q=stop]: ").strip().lower()
        if answer:
            return
        report["meta"]["display_source"] = "operator confirmed"
        for profile, *cases in groups:
            print(f"\nProfile {profile}: {MATRIX['profiles'][profile]}", flush=True)
            group_answer = input("[Enter=ready / s=skip profile / q=stop]: ").strip().lower()
            if group_answer == "q":
                return
            for case in cases:
                scene, _, variant = case.partition(":")
                instruction = MATRIX["scenes"][scene]
                if scene == "volume" and variant != "zero":
                    instruction = "Press a physical volume button when the runner is armed (use a nonzero level)."
                if scene == "launch-logo" and (profile == "native" or variant == "reduced"):
                    instruction = "Start a game with a logo when the runner is armed, without cancelling."
                if variant == "reduced":
                    instruction = f"Enable or keep reduced motion active. {instruction}"
                transient = scene.startswith("launch") or scene == "volume"
                answer = "s" if group_answer == "s" else input(
                    f"\n[{profile}/{case}] {instruction}\n[Enter={'arm' if transient else 'check'} / s=blocked / q=stop]: "
                ).strip().lower()
                if answer == "q":
                    return
                if answer == "s":
                    results = [row("BLOCKED", f"{profile}/{case}/skipped", "setup", "Operator could not prepare the case.")]
                else:
                    if transient:
                        print(f"Armed for {args.wait} seconds. Trigger the state now.", flush=True)
                    results = deck.collect(report, case, profile, "native" if profile == "native" else "installed",
                                           args.wait if transient else 0)
                    if exit_code(results):
                        print("  " + "\n  ".join(f"{result['status']}: {result['evidence']}"
                                                for result in results if result["status"] in {"FAIL", "BLOCKED"}))
                rows.extend(results)
                remaining.pop(f"{profile}/{case}")
                save_progress()
                print("Result: " + {0: "PASS", 1: "FAIL", 2: "BLOCKED"}[exit_code(results)])
        print("\nManual checklist for this display. Restore the original motion preference after the reduced-motion checks.")
        for key, instruction in manuals:
            while True:
                answer = input(f"\n[{key}] {instruction}\n[p=pass / f=fail / b=blocked / q=stop]: ").strip().lower()
                if answer == "q":
                    return
                if answer in {"p", "f", "b"}:
                    break
                print("Choose p, f, b or q.")
            rows.append(row({"p": "PASS", "f": "FAIL", "b": "BLOCKED"}[answer], f"manual/{key}", "manual", instruction))
            remaining.pop(f"manual/{key}")
            save_progress()
    except (EOFError, KeyboardInterrupt):
        print("\nRun interrupted; unchecked cases are pending.")
    finally:
        rows.extend(remaining.values())


def compare(before_path, after_path):
    before, after = [json.loads(path.read_text()) for path in (before_path, after_path)]
    old_meta, new_meta = before["meta"], after["meta"]
    incompatible = [key for key in ("schema", "run", "source_sha256", "runner_sha256", "display")
                    if not old_meta.get(key) or old_meta.get(key) != new_meta.get(key)]
    lines = ["# Steam Deck regression comparison", ""]
    if incompatible:
        return "\n".join(lines + [f"Incompatible reports: {', '.join(incompatible)}.", ""]), 2
    for key, label in {**VERSIONS, "cef": "CEF"}.items():
        lines.append(f"- {label}: {markdown_cell(old_meta.get(key) or 'not recorded')} → "
                     f"{markdown_cell(new_meta.get(key) or 'not recorded')}")
    old = {result["id"]: result for result in before["rows"]}
    new = {result["id"]: result for result in after["rows"]}
    lines += ["", "| Check | Before | After | Evidence after update |", "| --- | --- | --- | --- |"]
    changes = 0
    for key in sorted(old.keys() | new.keys()):
        previous, current = old.get(key, {}), new.get(key, {})
        if (previous.get("status"), previous.get("evidence")) != (current.get("status"), current.get("evidence")):
            lines.append("| " + " | ".join(map(markdown_cell, (key, previous.get("status", "—"),
                         current.get("status", "—"), current.get("evidence", "—")))) + " |")
            changes += 1
    if not changes:
        lines.append("| No changes | | | |")
    lines += ["", "Viewport changes:"]
    changed_viewports = [f"- `{case}`: {before['viewports'].get(case)} → {after['viewports'].get(case)}"
                         for case in sorted(before["viewports"].keys() | after["viewports"].keys())
                         if before["viewports"].get(case) != after["viewports"].get(case)]
    lines += changed_viewports or ["- None"]
    baseline_code, current_code = exit_code(before["rows"]), exit_code(after["rows"])
    labels = {0: "PASS", 1: "FAIL", 2: "INCOMPLETE"}
    lines += ["", f"Baseline: **{labels[baseline_code]}** · After update: **{labels[current_code]}**", ""]
    return "\n".join(lines), current_code or (2 if baseline_code else 0)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group()
    action.add_argument("--scene", choices=MATRIX["scenes"], help="Screen expected to be open (default: home)")
    action.add_argument("--suite", choices=["smoke", "full"], help="Guide an operator through a regression on one display")
    action.add_argument("--compare", nargs=2, type=Path, metavar=("BEFORE", "AFTER"), help="Compare two JSON reports")
    action.add_argument("--check-manifest", action="store_true", help="Check coverage and injection configuration offline")
    parser.add_argument("--cef", help="Deck CEF URL, for example http://<deck-ip>:8081")
    parser.add_argument("--display", choices=["built-in", "external"], default="built-in")
    parser.add_argument("--profile", choices=["current", *MATRIX["profiles"]],
                        help="Expected CSS Loader settings for a focused scene (default: current)")
    parser.add_argument("--mode", choices=["installed", "temporary", "both", "native"],
                        help="Focused scene check layers (default: both; native for the native profile)")
    parser.add_argument("--wait", type=int, help="Seconds to wait for a transient state (guided default: 20)")
    parser.add_argument("--volume-zero", action="store_true", help="In a focused volume check, expect the fill to reach zero")
    for key, label in VERSIONS.items():
        parser.add_argument(f"--{key.replace('_', '-')}", help=label)
    parser.add_argument("--output", type=Path, help="Save the Markdown report outside the theme")
    parser.add_argument("--json-output", type=Path, help="Save JSON for comparison outside the theme")
    args = parser.parse_args()
    for path in (args.output, args.json_output):
        if path and path.resolve().is_relative_to(ROOT):
            parser.error("Save regression reports outside the theme directory.")
    if args.output and args.json_output and args.output.resolve() == args.json_output.resolve():
        parser.error("Markdown and JSON outputs must be different files.")
    if args.compare:
        if args.json_output:
            parser.error("--compare produces Markdown only.")
        if args.output and args.output.resolve() in {path.resolve() for path in args.compare}:
            parser.error("Save the comparison to a different file from its inputs.")
        try:
            text, code = compare(*args.compare)
        except (OSError, ValueError, KeyError, TypeError) as error:
            parser.error(f"Cannot read the JSON reports ({type(error).__name__}).")
    else:
        if not args.check_manifest and not args.cef:
            parser.error("Live checks require --cef with the Deck CEF URL.")
        scene = args.scene or "home"
        profile = args.profile or ("native" if args.mode == "native" else "current")
        mode = args.mode or ("native" if profile == "native" else "both")
        if (profile == "native") != (mode == "native"):
            parser.error("Use --profile native with --mode native.")
        if args.suite and (args.profile or args.mode or args.volume_zero):
            parser.error("The guided suite sets its own profiles, modes and volume steps.")
        if args.volume_zero and scene != "volume":
            parser.error("--volume-zero requires --scene volume.")
        args.wait = args.wait if args.wait is not None else (20 if args.suite else 0)
        if not 0 <= args.wait <= 60 or (args.suite and not args.wait):
            parser.error("--wait must be 0–60 seconds (1–60 for a guided suite).")
        if args.suite:
            missing = [f"--{key.replace('_', '-')}" for key in VERSIONS if not getattr(args, key)]
            if missing:
                parser.error("A guided suite needs the comparison versions: " + ", ".join(missing))
        manifest = json.loads((ROOT / "theme.json").read_text())
        css = {path.name: path.read_text() for path in ROOT.glob("*.css")}
        case = scene + (":zero" if args.volume_zero else "")
        run = args.suite or ("manifest" if args.check_manifest else f"{profile}/{case}/{mode}")
        source = json.dumps([manifest, css], sort_keys=True).encode()
        runner = b"".join((ROOT / "tests" / filename).read_bytes() for filename in
                           ("deck-regression.py", "deck-regression.js", "regression-matrix.json"))
        report = {"meta": {"schema": 1, "run": run, "theme": manifest["version"],
                           "source_sha256": hashlib.sha256(source).hexdigest(),
                           "runner_sha256": hashlib.sha256(runner).hexdigest(),
                           "display": args.display, "display_source": "operator label only",
                           **{key: getattr(args, key) for key in VERSIONS}},
                  "viewports": {}, "rows": list(manifest_checks(manifest, css))}
        if not args.check_manifest and not exit_code(report["rows"]):
            deck = Deck(args.cef, manifest, css)
            if args.suite:
                guided(deck, report, args)
            else:
                if args.wait and (scene.startswith("launch") or scene == "volume"):
                    print(f"Armed for {args.wait} seconds. Trigger {scene} on the Deck now.", flush=True)
                report["rows"].extend(deck.collect(report, case, profile, mode, args.wait))
                report["rows"].append(row("PENDING", f"{profile}/{case}/manual", "manual",
                                          "Complete the matching physical-input and CSS Loader checks in a guided suite.",
                                          required=False))
        checkpoint(report, args)
        text, code = markdown(report), exit_code(report["rows"])
    if args.output:
        args.output.write_text(text)
    print(text, end="")
    return code


if __name__ == "__main__":
    raise SystemExit(main())
