#!/usr/bin/env python3
"""Block reading an image taller or wider than 2000 px.

The model API rejects a request when any image exceeds 2000 px once several images are
in the conversation, and that kills the whole run. Full-page screenshots of a phone
layout easily reach 3000 px. Split or downscale them before reading.
"""
import json, sys

LIMIT = 2000

def paths(v):
    if isinstance(v, dict):
        for x in v.values(): yield from paths(x)
    elif isinstance(v, list):
        for x in v: yield from paths(x)
    elif isinstance(v, str) and v.lower().endswith(('.png', '.jpg', '.jpeg', '.webp', '.gif')):
        yield v

try:
    data = json.load(sys.stdin)
except Exception:
    sys.exit(0)

try:
    from PIL import Image
except ImportError:
    sys.exit(0)

for p in set(paths(data)):
    try:
        w, h = Image.open(p).size
    except Exception:
        continue
    if max(w, h) > LIMIT:
        print(f"{p} is {w}x{h}. Images over {LIMIT}px make the model request fail. "
              f"Crop it into pieces at most {LIMIT}px tall or downscale it with PIL, then read those.",
              file=sys.stderr)
        sys.exit(2)
