"""Packs mark.bin into public/hero/core/mark.pack: the same numbers, about a third of the size. Run it after mark.py.
Every number is stored as the difference from the one before it, low bytes apart from high bytes, then gzip.
src/components/hero/mark.ts reads it."""
import gzip
import struct
from pathlib import Path

import numpy as np

DIR = Path(__file__).resolve().parents[2] / "public/hero/core"
data = Path(__file__).with_name("mark.bin").read_bytes()


def steps(numbers, kind):
    flat = np.diff(numbers.astype(np.int32), axis=0, prepend=0).T.ravel().astype(kind)
    return flat.view("u1").reshape(-1, flat.itemsize).T.tobytes()


out, at = b"", 0
for _ in range(2):
    points, faces = struct.unpack_from("<II", data, at)
    at += 8
    pos = np.frombuffer(data, "<i2", points * 4, at).reshape(points, 4)[:, :3]
    at += points * 8
    normal = np.frombuffer(data, "i1", points * 4, at).reshape(points, 4)[:, :3]
    at += points * 4
    index = np.frombuffer(data, "<u2", faces * 3, at)
    at += faces * 6
    at += -at % 4
    out += struct.pack("<II", points, faces) + steps(pos, "<i2") + steps(normal, "i1") + steps(index, "<i2")
packed = gzip.compress(out, 9, mtime=0)
(DIR / "mark.pack").write_bytes(packed)
print(len(data) // 1024, "KB ->", len(packed) // 1024, "KB")
