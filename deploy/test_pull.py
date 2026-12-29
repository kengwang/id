"""Offline checks. No access to a live site or the GitHub API."""
import io
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import pull


class PullTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        self.root = root
        self.pack = Path(".output/release/site.pack").read_bytes()
        self.manifest = Path(".output/release/manifest.json").read_bytes()
        self.info = json.loads(self.manifest)
        self.tag = "site-10-1"
        self.assets = {
            name: dict(id=i, name=name, size=len(content), digest="sha256:"+pull.digest(content))
            for i, (name,content) in enumerate([("site.pack",self.pack), ("manifest.json",self.manifest)])
        }
        overrides = patch.multiple(pull, ROOT=root, STATE=root)
        overrides.start()
        self.addCleanup(overrides.stop)
        (root/"initial").mkdir()

    @unittest.skipUnless(os.name == "posix", "Atomic directory symlink replacement requires POSIX")
    def test_incremental_and_rollback(self):
        pull.switch("initial")
        def local_fetch(asset, start, end, expected):
            src = self.pack if asset["name"] == "site.pack" else self.manifest
            self.assertEqual(asset["digest"], "sha256:"+pull.digest(src))
            return src[start:end]

        old = self.root/"initial"
        image = "images/avatar.png"
        (old/"images").mkdir()
        (old/image).write_bytes(Path(".output/public",image).read_bytes())
        version = (self.tag, self.info["commit"], self.assets)
        with patch.object(pull,"latest",return_value=version), patch.object(pull,"fetch",side_effect=local_fetch):
            with patch.object(pull,"check",side_effect=ValueError("bad HTTP response")):
                with self.assertRaises(ValueError):
                    pull.deploy()
            self.assertEqual(os.readlink(self.root/"current"), "initial")
            with patch.object(pull,"check"):
                pull.deploy()
            self.assertEqual(os.readlink(self.root/"current"), self.tag)
            self.assertTrue((old/image).samefile(self.root/"current"/image))
            self.assertFalse((self.root/"pending").exists())

    def test_resume_range(self):
        class Partial(io.BytesIO):
            status = 206
            headers = {"Content-Range": f"bytes 16-47/{len(self.pack)}"}
        (self.root/"0-10-48.part").write_bytes(self.pack[10:16])
        with patch.object(pull,"open_asset",return_value=Partial(self.pack[16:48])) as fetch:
            self.assertEqual(pull.fetch(self.assets["site.pack"],10,48,None),self.pack[10:48])
            self.assertEqual(fetch.call_args.args[2:],(16,48))

    def test_bad_payload_never_switched(self):
        with patch.object(pull,"fetch",return_value=b"truncated"):
            with self.assertRaises(OSError):
                pull.build(self.root/"candidate",self.root/"initial",self.info,self.assets["site.pack"])
        self.assertFalse((self.root/"current").is_symlink())


if __name__ == "__main__":
    unittest.main()
