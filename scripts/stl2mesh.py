#!/usr/bin/env python3
"""Convert a binary STL into a compact view-only mesh for assets/portfolio/stl-viewer.js.

Format (little-endian): b"RMQ1", uint32 triangle count, float32 min[3], float32 step[3],
then 9 uint16 per triangle (x, y, z of 3 vertices, quantized to 16 bits per axis).
About 1/3 the size of the STL, and not a file a slicer opens directly.

Usage: python3 scripts/stl2mesh.py input.stl output.mesh
"""
import struct
import sys


def read_binary_stl(path):
    data = open(path, "rb").read()
    count = struct.unpack_from("<I", data, 80)[0]
    if 84 + 50 * count != len(data):
        sys.exit(f"{path}: not a binary STL (ASCII STL is not supported)")
    verts = []
    for i in range(count):
        verts.extend(struct.unpack_from("<9f", data, 84 + 50 * i + 12))
    return count, verts


def main(src, dst):
    count, v = read_binary_stl(src)
    lo = [min(v[a::3]) for a in range(3)]
    hi = [max(v[a::3]) for a in range(3)]
    step = [(hi[a] - lo[a]) / 65535 or 1.0 for a in range(3)]
    q = [round((v[i] - lo[i % 3]) / step[i % 3]) for i in range(len(v))]
    with open(dst, "wb") as f:
        f.write(b"RMQ1" + struct.pack("<I6f", count, *lo, *step))
        f.write(struct.pack(f"<{len(q)}H", *q))
    size = [round(hi[a] - lo[a], 1) for a in range(3)]
    print(f"{dst}: {count} triangles, {size} mm")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
