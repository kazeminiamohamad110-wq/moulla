#!/usr/bin/env python3
"""Verify the active owner source selected by the approval manifest."""
from pathlib import Path
import json, subprocess, sys
root=Path(__file__).resolve().parents[1]
p=json.loads((root/"design/owner-active-version.json").read_text(encoding="utf-8"))
assert p.get("active_branch")=="main"
assert p.get("cleanup_authorized") is False
assert p.get("external_recoverable_backup_confirmed") is False
v=p.get("active_version")
if v=="v150":
    assert p.get("active_lock")=="design/owner-v150-full-source-lock.json"
    assert (p.get("active_app_files"),p.get("active_tracked_source_files"),p.get("active_runtime_assets"),p.get("active_posters"))==(412,420,395,201)
    checks=["scripts/verify_owner_v150_full_source_lock.py","scripts/verify_owner_v150_assets.py"]
elif v=="v153":
    assert p.get("active_lock")=="design/owner-v153-candidate-lock.json"
    assert (p.get("active_app_files"),p.get("active_tracked_source_files"),p.get("active_runtime_assets"),p.get("active_posters"))==(1212,1220,1195,201)
    checks=["scripts/verify_owner_v153_candidate.py"]
else:
    raise SystemExit(f"Unsupported active owner version: {v!r}")
for check in checks:
    subprocess.run([sys.executable,str(root/check)],cwd=root,check=True)
print(f"PASS: active owner source {v}; no cleanup or deletion authorized.")
