"""Put the private files back after a fresh clone, from the staff backup zip.

    python3 tools/restore_private.py path/to/jarvis-private-files.zip

private-files.json lists each file and its checksum. Match-stats files change every time
the stats are pulled, so a different checksum there is a note, not an error."""
import hashlib, json, pathlib, sys, zipfile

root = pathlib.Path(__file__).resolve().parent.parent
want = json.loads((root / "private-files.json").read_text())
if len(sys.argv) != 2:
    sys.exit(__doc__)
missing = 0
with zipfile.ZipFile(sys.argv[1]) as z:
    have = set(z.namelist())
    for name, sha in want.items():
        if name not in have:
            print("missing from the zip:", name); missing += 1; continue
        data = z.read(name)
        out = root / name
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(data)
        print("restored" if hashlib.sha256(data).hexdigest() == sha else "restored (newer or changed)", name)
sys.exit(1 if missing else 0)
