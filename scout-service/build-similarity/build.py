"""Rebuild SC29 from public company descriptions. Cache-only by default."""

import argparse
import hashlib
import http.client
import json
import math
import re
import struct
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[2]
BATCH = 24


def description(row, projects):
    key, _, slug, host = row
    p = projects[key]
    if p["slug"] != slug or urlsplit(p["website"]).hostname.removeprefix("www.") != host:
        raise ValueError(f"Project {key} has changed. Use the snapshot matching the index.")
    combined = " ".join(t or "" for t in [p["one_liner"], p["long_description"]])
    cleaned = re.sub(r"https?://\S+|\S+@\S+|\+?\d[\d ().-]{9,}\d", " ", combined)
    return re.sub(r"\s+", " ", cleaned).strip()[:620] or p["name"]


def quantize(values):
    if len(values) != 1024 or not all(math.isfinite(v) for v in values):
        raise ValueError("Invalid BGE-M3 response")
    rms = math.sqrt(sum(v * v for v in values) / len(values))
    if not 0 < rms < math.inf:
        raise ValueError("Invalid vector magnitude")
    q = [min(7, max(-7, round(v * 2.5 / rms))) + 8 for v in values]
    return bytes(a | (b << 4) for a, b in zip(q[::2], q[1::2]))


def embed(docs):
    # Use loopback directly. No redirects, external proxies or credentials.
    conn = http.client.HTTPConnection("127.0.0.1", 19429, timeout=35)
    try:
        conn.request("POST", "/", json.dumps({"text": docs}).encode(),
                     {"Content-Type": "application/json", "X-Local-Build": "1"})
        response = conn.getresponse()
        if response.status != 200:
            raise RuntimeError(f"Local Worker returned HTTP {response.status}")
        rows = json.loads(response.read(2_000_000))["data"]
        if len(rows) != len(docs):
            raise ValueError("Unexpected embedding count")
        return b"".join(quantize(v) for v in rows)
    finally:
        conn.close()


def write(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as fd:
        fd.write(data)
    Path(fd.name).replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("yc", type=Path, help="YC-OSS companies/all.json")
    parser.add_argument("--cache", type=Path, required=True, help="Local batch directory")
    parser.add_argument("--output", type=Path, default=ROOT / "scout-vectors.bin")
    parser.add_argument("--infer", action="store_true",
                        help="Ask the local Worker to run missing batches on Workers AI")
    args = parser.parse_args()
    rows = json.loads((ROOT / "scout-projects.json").read_bytes())["items"]
    projects = {p["id"]: p for p in json.loads(args.yc.read_bytes())}
    docs = [description(row, projects) for row in rows]
    if not rows or len({r[0] for r in rows}) != len(rows):
        raise ValueError("Empty or duplicate project index")
    if args.infer:
        args.cache.mkdir(parents=True, exist_ok=True)

    def batch(start):
        group = docs[start:start + BATCH]
        digest = hashlib.sha256(json.dumps(group).encode()).hexdigest()[:16]
        path = args.cache / f"batch-{start}-{digest}.bin"
        if not path.exists():
            if not args.infer:
                raise FileNotFoundError(f"Missing cached batch {path.name}")
            write(path, embed(group))
        block = path.read_bytes()
        if len(block) != len(group) * 512:
            raise ValueError(f"Truncated batch {path.name}")
        return block

    out = bytearray(b"SC29" + struct.pack("<I", len(rows)))
    with ThreadPoolExecutor(max_workers=3) as pool:
        for first in range(0, len(rows), BATCH * 6):
            starts = range(first, min(first + BATCH * 6, len(rows)), BATCH)
            for start, block in zip(starts, pool.map(batch, starts)):
                for offset in range(0, len(block), 512):
                    out += struct.pack("<I", rows[start + offset // 512][0])
                    out += block[offset:offset + 512]
    if len(out) != 8 + len(rows) * 516:
        raise ValueError("Incomplete index")
    write(args.output, out)
    print(len(rows), "projects,", len(out), "bytes, SHA-256", hashlib.sha256(out).hexdigest())


if __name__ == "__main__":
    main()
