#!/usr/bin/env python3
"""Pull verified static data only. Installed separately from release contents."""
import gzip
import hashlib
import io
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

DOMAIN = "id.kengwang.com.cn"
ROOT = Path("/opt/1panel/www/sites") / DOMAIN / "releases"
STATE = Path("/var/lib/kengwang-id")
API = "https://api.github.com/repos/kengwang/id/releases"
RELAY = os.environ.get("RELEASE_RELAY", "")
TAG = re.compile(r"site-([0-9]{1,20})-([0-9]{1,5})")
HASH = re.compile(r"[0-9a-f]{64}")
LIMIT = 32 * 1024 * 1024


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


client = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def latest():
    # Trust the direct GitHub TLS connection for both asset digests.
    with client.open(API + "/latest", timeout=15) as response:
        release = json.loads(response.read(512 * 1024))
    require(not release["draft"] and not release["prerelease"], "unpublished release")
    tag = release["tag_name"]
    require(TAG.fullmatch(tag), "unexpected release tag")
    assets = {item["name"]: item for item in release["assets"]}
    for name, limit in (("site.pack", LIMIT), ("manifest.json", 512 * 1024)):
        asset = assets[name]
        require(asset["state"] == "uploaded" and 0 < asset["size"] <= limit, "asset not ready")
        require(re.fullmatch(r"sha256:[0-9a-f]{64}", asset["digest"] or ""), "missing GitHub digest")
    return tag, release["target_commitish"], assets


def via(url, relay):
    if not relay:
        return url
    parts = urllib.parse.urlsplit(url)
    host = parts.hostname.replace("-", "--").replace(".", "-") + "-s." + RELAY
    return parts._replace(netloc=host).geturl()


def open_asset(asset, relay, start, end):
    endpoint = API + "/assets/" + str(int(asset["id"]))
    headers = {"Accept": "application/octet-stream", "Accept-Encoding": "identity"}
    headers["Range"] = f"bytes={start}-{end-1}"
    try:
        return client.open(urllib.request.Request(via(endpoint, relay), headers=headers), timeout=18)
    except urllib.error.HTTPError as redirect:
        if redirect.code != 302:
            raise
        url = redirect.headers["Location"]
        redirect.close()
    target = urllib.parse.urlsplit(url)
    require(target.scheme == "https" and target.netloc == "release-assets.githubusercontent.com",
            "unexpected release download origin")
    return client.open(urllib.request.Request(via(url, relay), headers=headers), timeout=25)


def fetch(asset, start, end, expected):
    """Resume only within the same immutable asset ID, range and digest."""
    partial = STATE / f'{asset["id"]}-{start}-{end}.part'
    for attempt, relay in enumerate(([True, True, False] if RELAY else [False, False]), 1):
        try:
            done = partial.stat().st_size if partial.exists() else 0
            if done < end-start:
                route = "relay" if relay else "direct"
                print(f'{route} {asset["name"]} [{start},{end}) resume={done}', flush=True)
                with open_asset(asset, relay, start+done, end) as response:
                    if response.status == 206:
                        require(response.headers.get("Content-Range") ==
                                f'bytes {start+done}-{end-1}/{asset["size"]}', "wrong range")
                    elif response.status == 200 and (start+done or end != asset["size"]):
                        # A proxy may ignore Range. Restart at zero and verify the entire asset.
                        data = response.read(asset["size"]+1)
                        require(len(data) == asset["size"] and digest(data) == asset["digest"][7:],
                                "invalid full response")
                        return data[start:end]
                    elif response.status != 200:
                        raise ValueError("bad status")
                    with partial.open("ab") as stream:
                        while stream.tell() < end-start:
                            chunk = response.read(min(32768, end-start-stream.tell()))
                            if not chunk:
                                raise EOFError("short download")
                            stream.write(chunk)
            data = partial.read_bytes()
            partial.unlink()
            require(len(data) == end-start, "wrong size")
            if expected:
                require(digest(data) == expected, "asset digest mismatch")
            return data
        except Exception as exc:
            # Never log a signed download URL.
            print("download attempt", attempt, type(exc).__name__, getattr(exc, "code", ""), flush=True)
            time.sleep(attempt)
    raise RuntimeError("asset unavailable")


def validate(manifest, commit, pack):
    require(manifest["version"] == 1 and manifest["commit"] == commit
            and re.fullmatch("[a-f0-9]{40}", commit), "invalid build identity")
    require(manifest["sha256"] == pack["digest"][7:], "inconsistent assets")
    paths = set()
    offset = total = 0
    for item in manifest["files"]:
        name = item["name"]
        require(re.fullmatch(r"(?:[\w-]+/)*[\w-][\w.-]*\.(?:html|js|css|json|xml|txt|png|webp|woff2|ico|svg|asc|pub|pem|crt)", name, re.ASCII)
                and name not in paths and len(name) < 240, "unexpected file path")
        require(item["offset"] == offset and item["length"] > 0 and item["size"] >= 0
                and HASH.fullmatch(item["sha256"]), "invalid file description")
        offset += item["length"]
        total += item["size"]
        paths.add(name)
    require(offset == pack["size"] and total <= 4*LIMIT, "invalid pack size")
    require({"index.html", "me.txt", "me.json", "404.html", "projects/index.html",
             "friends/index.html", "keys/index.html", "keys/index.json", "keys/ssh.pub",
             "keys/gpg.asc", "site.json"} <= paths, "incomplete site")


def ranges(missing):
    groups = []
    for entry in missing:
        start = entry["offset"]
        end = start + entry["length"]
        if groups and start-groups[-1][1] < 24576:
            groups[-1][1] = end
            groups[-1][2].append(entry)
        else:
            groups.append([start, end, [entry]])
    return groups


def build(stage, previous, manifest, asset):
    missing = []
    for entry in manifest["files"]:
        path = stage / entry["name"]
        path.parent.mkdir(parents=True, exist_ok=True)
        old = previous / entry["name"]
        if old.is_file() and digest(old.read_bytes()) == entry["sha256"]:
            os.link(old, path)
            if Path(str(old)+".gz").is_file():
                os.link(str(old)+".gz", str(path)+".gz")
        else:
            missing.append(entry)
    sent = 0
    for start, end, entries in ranges(missing):
        whole = start == 0 and end == asset["size"]
        data = fetch(asset, start, end, manifest["sha256"] if whole else None)
        sent += len(data)
        for entry in entries:
            offset = entry["offset"] - start
            member = data[offset:offset+entry["length"]]
            with gzip.GzipFile(fileobj=io.BytesIO(member)) as stream:
                raw = stream.read(entry["size"]+1)
            require(len(raw) == entry["size"] and digest(raw) == entry["sha256"],
                    "file digest mismatch")
            path = stage / entry["name"]
            path.write_bytes(raw)
            if len(member)+128 < len(raw):
                Path(str(path)+".gz").write_bytes(member)
    # Verify the final tree including hard links, independently of the network.
    for entry in manifest["files"]:
        require(digest((stage / entry["name"]).read_bytes()) == entry["sha256"], "bad file")
    require(json.loads((stage/"me.json").read_bytes())["url"] == f"https://{DOMAIN}/", "wrong origin")
    for key in json.loads((stage/"keys/index.json").read_bytes())["keys"]:
        require(key["path"] in {f["name"] for f in manifest["files"]}
                and digest((stage/key["path"]).read_bytes()) == key["sha256"], "bad key")
    print("reused", len(manifest["files"])-len(missing), "changed", len(missing),
          "pack bytes", sent, "of", asset["size"], flush=True)


def switch(name):
    require((name == "initial" or TAG.fullmatch(name)) and (ROOT/name).is_dir(), "invalid target")
    link = ROOT/".next"
    link.unlink(missing_ok=True)
    link.symlink_to(name)
    link.replace(ROOT/"current")


def check(path, headers, expected):
    body = subprocess.check_output([
        "curl", "-q", "-fsS", "--noproxy", "*", "--max-time", "10", "--resolve",
        f"{DOMAIN}:443:127.0.0.1", *headers, f"https://{DOMAIN}/{path}"
    ])
    require(body == expected.read_bytes(), "health check failed: "+path)


def deploy():
    pending = STATE/"pending"
    if pending.exists():
        switch(pending.read_text())
        pending.unlink()
    tag, commit, assets = latest()
    current = os.readlink(ROOT/"current")
    if current == tag:
        print("up to date:", tag)
        return
    require(current == "initial" or TAG.fullmatch(current), "unmanaged current version")
    meta = assets["manifest.json"]
    data = fetch(meta, 0, meta["size"], meta["digest"][7:])
    manifest = json.loads(data)
    pack = assets["site.pack"]
    validate(manifest, commit, pack)
    for partial in STATE.glob("*.part"):
        if not partial.name.startswith(str(pack["id"])+"-"):
            partial.unlink()
    for scratch in ROOT.glob(".stage-*"):
        if scratch.is_dir() and not scratch.is_symlink():
            shutil.rmtree(scratch)
    dest = ROOT/tag
    stage = Path(tempfile.mkdtemp(prefix=".stage-", dir=ROOT))
    try:
        previous = dest if dest.is_dir() and not dest.is_symlink() else ROOT/current
        build(stage, previous, manifest, pack)
        stage.chmod(0o755)
        if dest.exists():
            require(dest.is_dir() and not dest.is_symlink(), "invalid inactive directory")
            shutil.rmtree(dest)
        stage.rename(dest)
    finally:
        if stage.exists():
            shutil.rmtree(stage)
    marker = STATE/"pending.new"
    marker.write_text(current)
    marker.replace(pending)
    try:
        switch(tag)
        check("", ["-H", "Accept: text/html"], dest/"index.html")
        check("", [], dest/"me.txt")
        check("keys/index.json", [], dest/"keys/index.json")
        check("keys/ssh.pub", [], dest/"keys/ssh.pub")
    except Exception:
        switch(current)
        pending.unlink()
        print("rolled back to", current, flush=True)
        raise
    pending.unlink()
    print("live:", tag, commit, flush=True)
    older = sorted((p for p in ROOT.iterdir() if TAG.fullmatch(p.name) and p.name not in (tag, current)),
                   key=lambda p:p.stat().st_mtime, reverse=True)
    for old in older[1:]:
        if old.is_dir() and not old.is_symlink():
            shutil.rmtree(old)


if __name__ == "__main__":
    import fcntl

    os.umask(0o022)
    with (STATE/"lock").open("w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        try:
            deploy()
        except Exception as exc:
            print("update failed:", type(exc).__name__, str(exc) if type(exc) is ValueError else "", flush=True)
            sys.exit(1)
