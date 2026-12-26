"""The logo's B and star as solid shapes for the opening scene (components/hero/core).

    python scripts/art/mark.py

Each shape is blown up from its outline in the logo, so its edge is exactly the logo's. Needs numpy, scipy and Pillow.
Writes public/hero/core/mark.bin: for each shape, the two counts, then positions, normals and triangles."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

ROOT = Path(__file__).resolve().parents[2] / "public"
logo = Image.open(ROOT / "brand/logo-b.webp").convert("RGBA")
W = 450
alpha = np.asarray(logo.resize((W, round(W * logo.height / logo.width)), Image.LANCZOS))[:, :, 3] / 255.0
labels, count = nd.label(alpha > 0.5)
sizes = nd.sum(alpha > 0.5, labels, range(1, count + 1))
big = sorted(np.argsort(sizes)[-2:] + 1, key=lambda k: nd.center_of_mass(labels == k)[1])


def swell(mask):
    """Half the thickness squared at each point: round like a tube, whatever the width of the stroke."""
    h, w = mask.shape
    at = -np.ones(mask.shape, int)
    at[mask] = np.arange(mask.sum())
    ys, xs = np.nonzero(mask)
    rows, cols, vals = [at[ys, xs]], [at[ys, xs]], [np.full(len(ys), 4.0)]
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        other = at[np.clip(ys + dy, 0, h - 1), np.clip(xs + dx, 0, w - 1)]
        ok = other >= 0
        rows.append(at[ys, xs][ok]); cols.append(other[ok]); vals.append(-np.ones(ok.sum()))
    m = coo_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols)))).tocsr()
    u = np.zeros(mask.shape)
    u[mask] = 2 * spsolve(m, np.ones(len(ys)))
    away = nd.distance_transform_edt(~mask)
    return nd.gaussian_filter(np.where(mask, u, -9.0 * away), 1.3)


def solid(mask, cell, flat):
    """The surface where the swell equals z squared (naive surface nets). In logo pixels, y up, centred."""
    pad = 12
    mask = np.pad(mask, pad)
    u = swell(mask) * flat * flat
    top = np.sqrt(u.max())
    h, w = mask.shape
    xs, ys = np.arange(0, w - 1, cell), np.arange(0, h - 1, cell)
    n = int(np.ceil(top / cell)) + 2
    zs = (np.arange(-n, n) + 0.5) * cell
    gy, gx = np.meshgrid(ys, xs, indexing="ij")
    flat_u = nd.map_coordinates(u, [gy, gx], order=1)
    F = flat_u[:, :, None] - (zs ** 2)[None, None, :]
    inside = F > 0
    A, B, C = (s - 1 for s in F.shape)
    total = np.zeros((A, B, C, 3)); hits = np.zeros((A, B, C))
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    cut = lambda c: (slice(c[0], A + c[0]), slice(c[1], B + c[1]), slice(c[2], C + c[2]))
    for a in corners:
        for axis in range(3):
            if a[axis]:
                continue
            b = tuple(v + (i == axis) for i, v in enumerate(a))
            fa, fb = F[cut(a)], F[cut(b)]
            cross = (fa > 0) != (fb > 0)
            t = np.where(cross, fa / np.where(cross, fa - fb, 1), 0)
            for i in range(3):
                total[..., i] += np.where(cross, a[i] + (t if i == axis else 0), 0)
            hits += cross
    used = hits > 0
    ids = -np.ones(used.shape, int); ids[used] = np.arange(used.sum())
    at = np.argwhere(used) + total[used] / hits[used][:, None]
    faces = []
    for axis in range(3):
        o1, o2 = [i for i in range(3) if i != axis]
        low = inside.take(range(inside.shape[axis] - 1), axis); high = inside.take(range(1, inside.shape[axis]), axis)
        for flip in (False, True):
            p = np.argwhere((low & ~high) if not flip else (~low & high))
            p = p[(p[:, o1] > 0) & (p[:, o2] > 0) & (p[:, o1] < used.shape[o1]) & (p[:, o2] < used.shape[o2]) & (p[:, axis] < used.shape[axis])]
            quad = []
            for d1, d2 in ((0, 0), (-1, 0), (-1, -1), (0, -1)):
                q = p.copy(); q[:, o1] += d1; q[:, o2] += d2
                quad.append(ids[q[:, 0], q[:, 1], q[:, 2]])
            a, b, c, d = quad
            faces += [np.stack(t, 1) for t in ((a, b, c), (a, c, d))]
    faces = np.concatenate(faces)
    px, py, pz = at[:, 1] * cell, at[:, 0] * cell, zs[0] + at[:, 2] * cell
    # on to the surface itself, and its slope straight from the swell
    for _ in range(2):
        here = nd.map_coordinates(u, [py, px], order=1)
        pz = np.where(here > 6, np.sign(pz) * np.sqrt(np.maximum(here, 0)), pz)
    soft = nd.gaussian_filter(u, 1.0)
    dy, dx = np.gradient(soft)
    normal = np.stack([-nd.map_coordinates(dx, [py, px], order=1), nd.map_coordinates(dy, [py, px], order=1), 2 * pz], 1)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-9
    pos = np.stack([px - pad, -(py - pad), pz], 1)
    a, b, c = (pos[faces[:, i]] for i in range(3))
    turn = np.einsum("ij,ij->i", np.cross(b - a, c - a), normal[faces].sum(1)) < 0
    faces[turn] = faces[turn][:, ::-1]
    return pos, normal, faces


out = b""
for part, cell, flat in ((labels == big[0], 3.7, 0.85), (labels == big[1], 3.3, 0.9)):
    pos, normal, faces = solid(part, cell, flat)
    assert len(pos) < 65536
    pos = (pos - [W / 2, -alpha.shape[0] / 2, 0]) * (32000 / W)  # 32000 is the logo's width
    print(len(pos), "points", len(faces), "triangles", pos.min(0).round(), pos.max(0).round())
    pad = b"\0" * ((-len(faces) * 6) % 4)
    out += np.array([len(pos), len(faces)], np.uint32).tobytes() + np.pad(pos.round().astype(np.int16), ((0, 0), (0, 1))).tobytes() + np.pad((normal * 127).round().astype(np.int8), ((0, 0), (0, 1))).tobytes() + faces.astype(np.uint16).tobytes() + pad
Path(__file__).with_name("mark.bin").write_bytes(out)  # then run pack-mark.py
print(len(out) // 1024, "KB")
