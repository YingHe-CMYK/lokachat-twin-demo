"""Build the original chat face as a Rive v7 artboard with float timelines.

This small writer uses the public rive-runtime object and property IDs. It only
emits the geometry and animation records the face needs, with no script assets.
"""
from math import atan2, hypot, pi
from pathlib import Path
from struct import pack


def uint(value):
    result = bytearray()
    while value >= 128:
        result.append((value & 127) | 128)
        value >>= 7
    return bytes(result) + bytes([value])


def record(kind, *properties):
    return uint(kind) + b"".join(uint(key) + value for key, value in properties) + b"\0"


def number(key, value):
    return key, pack("<f", value)


def integer(key, value):
    return key, uint(value)


def text(key, value):
    data = value.encode()
    return key, uint(len(data)) + data


def build():
    # RuntimeHeader: major, minor, file ID and an empty extra property table.
    records = [b"RIVE\x07\x00\x00\x00", record(23),
               record(1, text(4, "Twin chat face"), number(7, 166), number(8, 166))]
    object_id = 0

    def component(kind, parent, *props):
        nonlocal object_id
        object_id += 1
        records.append(record(kind, integer(5, parent), *props))
        return object_id

    def group(parent, name, x=0, y=0, opacity=1):
        return component(2, parent, text(4, name), number(13, x),
                         number(14, y), number(18, opacity))

    def paint(shape, color, thickness=None):
        layer = (component(20, shape) if thickness is None else
                 component(24, shape, number(47, thickness), integer(48, 1), integer(49, 1)))
        component(18, layer, (37, pack("<I", color)))

    ink = 0xFF352861
    accent = 0xFF6150A2
    eyes = group(0, "Gaze", 76, 82)
    neutral = group(eyes, "Open eyes")
    smile = group(eyes, "Smile", opacity=0)
    sleep = group(eyes, "Sleep", opacity=0)
    focus = group(eyes, "Focus", opacity=0)
    dream = group(0, "Dream marks", 112, 66, 0)

    def ellipse(parent, x, y, width, height, angle=0):
        shape = component(3, parent, number(13, x), number(14, y), number(15, angle))
        component(4, shape, number(20, width), number(21, height))
        paint(shape, ink)

    def line(parent, points, width, color=ink):
        shape = component(3, parent)
        path = component(16, shape)
        for x, y, *handles in points:
            props = [number(24, x), number(25, y)]
            if handles:
                ix, iy, ox, oy = handles
                props += [number(84, atan2(iy, ix)), number(85, hypot(ix, iy)),
                          number(86, atan2(oy, ox)), number(87, hypot(ox, oy))]
            component(6 if handles else 5, path, *props)
        paint(shape, color, width)

    for side in (-1, 1):
        x = side * 11.1
        pill = [(side * 12.1, -3.4), (side * 12.1, 3.4)]
        line(neutral, pill, 7.45, 0xFFFFFBFF)
        line(neutral, pill, 8.6, 0xFF927B9E)
        line(smile, [(x - 5.4, 1, 0, 0, 0, -3.2),
                     (x, -4.3, -3.0, 0, 3.0, 0),
                     (x + 5.4, 1, 0, -3.2, 0, 0)], 3.0)
        line(sleep, [(x - 4.7, 1), (x + 4.7, 1)], 2.85)
        # The upper edge slopes inward so the expression reads as focused.
        ellipse(focus, x, 0.8, 11.4, 4.7, side * -pi / 6)
    line(smile, [(-4.6, 8.2, 0, 0, 2, 3.1), (4.6, 8.2, -2, 3.1, 0, 0)], 2.55)
    line(sleep, [(-2.0, 9), (2.0, 9)], 1.65)
    line(dream, [(0, 1), (5.5, 1), (0, 7), (5.5, 7)], 1.55, accent)
    line(dream, [(8, -5), (15.7, -5), (8, 3), (15.7, 3)], 1.85, accent)

    def animation(name, duration, poses=(1, 0, 0, 0, 0), tracks=None):
        keyed = {
            (group_id, 18): value
            for group_id, value in zip((neutral, smile, sleep, focus, dream), poses)
        }
        keyed[(neutral, 17)] = 1
        keyed[(dream, 14)] = 66
        keyed.update(tracks or {})
        records.append(record(31, text(55, name), integer(56, 60), integer(57, duration)))
        for (target, prop), keys in sorted(keyed.items()):
            records.append(record(25, integer(51, target)))
            records.append(record(26, integer(53, prop)))
            if isinstance(keys, (int, float)):
                keys = [(0, keys)]
            for frame, value in keys:
                records.append(record(30, integer(67, frame), integer(68, 1), number(70, value)))

    animation("Rest", 237, tracks={
        (neutral, 17): [(0, 1), (97, 1), (101, .10), (106, 1.02), (114, 1), (237, 1)],
    })
    animation("Smile", 74, poses=(0, 1, 0, 0, 0), tracks={
        (neutral, 18): [(0, 1), (12, 0), (56, 0), (74, 1)],
        (neutral, 17): [(0, 1), (10, .30), (57, .30), (74, 1)],
        (smile, 18): [(0, 0), (7, .24), (15, 1), (54, 1), (71, 0)],
    })
    animation("Fall asleep", 35, poses=(0, 0, 1, 0, 1), tracks={
        (neutral, 18): [(0, 1), (12, 1), (23, 0)],
        (neutral, 17): [(0, 1), (9, .72), (17, .64), (23, .11)],
        (sleep, 18): [(0, 0), (13, 0), (23, 1)],
        (dream, 18): [(0, 0), (8, .4), (24, .85), (35, .75)],
        (dream, 14): [(0, 69), (35, 66)],
    })
    animation("Sleeping", 132, poses=(0, 0, 1, 0, 1), tracks={
        (dream, 18): [(0, .75), (25, .96), (93, .35), (132, .75)],
        (dream, 14): [(0, 66), (36, 62), (90, 52), (91, 69), (132, 66)],
    })
    animation("Wake", 24, tracks={
        (sleep, 18): [(0, 1), (7, 0)],
        (dream, 18): [(0, .78), (12, 0)],
        (neutral, 18): [(0, 0), (8, 1)],
        (neutral, 17): [(0, .16), (9, 1.19), (21, 1)],
    })
    animation("Focus", 67, poses=(0, 0, 0, 1, 0), tracks={
        (neutral, 18): [(0, 1), (10, 0), (44, 0), (67, 1)],
        (neutral, 17): [(0, 1), (8, .32), (46, .32), (67, 1)],
        (focus, 18): [(0, 0), (8, .66), (13, 1), (44, 1), (62, 0)],
        (focus, 16): [(0, .80), (12, 1.10), (25, 1), (67, 1)],
    })
    return b"".join(records)


if __name__ == "__main__":
    Path(__file__).with_name("chat-face.riv").write_bytes(build())
