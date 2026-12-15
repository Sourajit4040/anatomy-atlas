#!/usr/bin/env python3
"""Import a focused, attributed BodyParts3D v4 mesh set into the web app."""

from __future__ import annotations

import concurrent.futures
import csv
import json
import math
import re
import struct
import urllib.request
import zlib
from pathlib import Path

from gltf_builder import build_glb


ROOT = Path(__file__).resolve().parents[1]
BASE_URL = "https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST"
ARCHIVE_URL = f"{BASE_URL}/isa_BP3D_4.0_obj_99.zip"
PARTS_URL = f"{BASE_URL}/isa_parts_list_e.txt"
ELEMENTS_URL = f"{BASE_URL}/isa_element_parts.txt"
GLB_PATH = ROOT / "public" / "anatomy" / "bodyparts3d.glb"
MANIFEST_PATH = ROOT / "src" / "bodyparts3d-manifest.json"
ATTRIBUTION_PATH = ROOT / "public" / "anatomy" / "ATTRIBUTION.txt"

VESSEL_NAMES = {
    "ascending aorta", "arch of aorta", "descending aorta",
    "descending thoracic aorta", "abdominal aorta", "brachiocephalic artery",
    "common carotid artery", "internal carotid artery", "subclavian artery",
    "vertebral artery", "superior vena cava", "inferior vena cava",
    "internal jugular vein", "brachiocephalic vein", "subclavian vein",
    "axillary artery", "brachial artery", "radial artery", "ulnar artery",
    "axillary vein", "brachial vein", "common iliac artery",
    "external iliac artery", "internal iliac artery", "femoral artery",
    "deep femoral artery", "femoral vein", "popliteal artery",
    "anterior tibial artery", "posterior tibial artery",
    "great saphenous vein", "pulmonary artery", "right pulmonary artery",
    "left pulmonary artery", "renal artery", "hepatic portal vein",
}

ORGAN_NAMES = {
    "adrenal gland", "right adrenal gland", "left adrenal gland",
    "esophagus", "gallbladder", "kidney", "right kidney", "left kidney",
    "pancreas", "spleen", "stomach", "trachea", "tongue", "urinary bladder",
    "zone of small intestine", "segment of large intestine",
}

BRAIN_NAMES = {
    "segment of brain", "segment of forebrain", "midbrain",
    "region of ventricular system of brain", "nucleus of brain",
}

ALIASES = [
    ("skull", "Skeletal", r"skull|cranium|cranial bone"),
    ("cervical-spine", "Skeletal", r"cervical vertebra|atlas|axis"),
    ("thoracic-spine", "Skeletal", r"thoracic vertebra"),
    ("lumbar-spine", "Skeletal", r"lumbar vertebra"),
    ("ribs", "Skeletal", r"\brib\b|costal cartilage"),
    ("sternum", "Skeletal", r"sternum"),
    ("pelvis", "Skeletal", r"ilium|ischium|pubis|sacrum|hip bone|pelvis"),
    ("humerus", "Skeletal", r"humerus"),
    ("ulna", "Skeletal", r"\bulna\b"),
    ("radius", "Skeletal", r"\bradius\b"),
    ("femur", "Skeletal", r"\bfemur\b"),
    ("tibia", "Skeletal", r"\btibia\b"),
    ("pectoralis-major", "Muscular", r"pectoralis major"),
    ("deltoid", "Muscular", r"\bdeltoid\b"),
    ("biceps-brachii", "Muscular", r"biceps brachii"),
    ("rectus-abdominis", "Muscular", r"rectus abdominis"),
    ("quadriceps", "Muscular", r"quadriceps"),
    ("gastrocnemius", "Muscular", r"gastrocnemius"),
    ("aorta", "Vascular", r"\baorta\b"),
    ("pulmonary-artery", "Vascular", r"pulmonary artery"),
    ("portal-vein", "Vascular", r"hepatic portal vein|portal vein"),
    ("carotid-artery", "Vascular", r"carotid artery"),
    ("brachial-artery", "Vascular", r"brachial artery"),
    ("axillary-artery", "Vascular", r"axillary artery"),
    ("radial-artery", "Vascular", r"radial artery"),
    ("femoral-artery", "Vascular", r"femoral artery"),
    ("vena-cava", "Vascular", r"vena cava"),
    ("jugular-vein", "Vascular", r"jugular vein"),
    ("brachial-vein", "Vascular", r"brachial vein"),
    ("femoral-vein", "Vascular", r"femoral vein"),
    ("skin-shell", "Integumentary", r"\bskin\b"),
    ("superficial-fascia", "Fascial", r"superficial fascia"),
    ("brain", "Nervous", r"gyrus|midbrain|medulla|pons|fornix|cortex|cerebellum|nucleus|ventricle|insula|thalamus"),
    ("kidney", "Visceral", r"\bkidney\b"),
    ("adrenal-gland", "Visceral", r"adrenal gland"),
    ("stomach", "Visceral", r"\bstomach\b"),
    ("pancreas", "Visceral", r"\bpancreas\b"),
    ("spleen", "Visceral", r"\bspleen\b"),
    ("gallbladder", "Visceral", r"gallbladder"),
    ("urinary-bladder", "Visceral", r"urinary bladder"),
    ("esophagus", "Visceral", r"esophagus"),
    ("trachea", "Visceral", r"\btrachea\b"),
    ("tongue", "Visceral", r"\btongue\b"),
    ("small-intestine", "Visceral", r"small intestine|duodenum|jejunum|ileum"),
    ("large-intestine", "Visceral", r"large intestine|colon|cecum|rectum"),
]

LAYER_ORDER = {
    "skin": 0, "fascia": 1, "muscle": 2, "organs": 3, "vascular": 4,
    "nervous": 5, "skeletal": 6,
}

SYSTEMS = {
    "skin": "Integumentary", "fascia": "Fascial", "muscle": "Muscular",
    "organs": "Visceral", "vascular": "Vascular", "nervous": "Nervous",
    "skeletal": "Skeletal",
}

COLORS = {
    "skin": "#b87868", "fascia": "#a995c6", "muscle": "#b45c55",
    "organs": "#bd806d", "vascular": "#cf5e5b", "nervous": "#e6c16f",
    "skeletal": "#d4cfbd",
}

ORGAN_COLORS = [
    (r"kidney", "#a65e61"),
    (r"adrenal", "#b77e58"),
    (r"stomach|esophagus", "#cc8068"),
    (r"pancreas", "#d4ad77"),
    (r"spleen", "#956079"),
    (r"gallbladder", "#81956a"),
    (r"urinary bladder", "#b58973"),
    (r"small intestine|duodenum|jejunum|ileum|large intestine|colon|cecum|rectum", "#bb785d"),
    (r"trachea", "#c5b99d"),
    (r"tongue", "#b86f69"),
]


def fetch(url: str, headers: dict[str, str] | None = None) -> bytes:
    request = urllib.request.Request(
        url, headers={"User-Agent": "AnatomyAtlas/1.0", **(headers or {})}
    )
    with urllib.request.urlopen(request, timeout=90) as response:
        return response.read()


def byte_range(url: str, start: int, end: int) -> tuple[bytes, int]:
    request = urllib.request.Request(
        url,
        headers={
            "Range": f"bytes={start}-{end}",
            "User-Agent": "AnatomyAtlas/1.0",
        },
    )
    with urllib.request.urlopen(request, timeout=90) as response:
        content_range = response.headers.get("Content-Range", "")
        match = re.fullmatch(r"bytes \d+-\d+/(\d+)", content_range)
        if response.status != 206 or not match:
            raise RuntimeError("The BodyParts3D archive did not honor a byte-range request.")
        return response.read(), int(match.group(1))


def archive_index() -> dict[str, tuple[int, int, int, int, int]]:
    tail, archive_size = byte_range(ARCHIVE_URL, 0, 0)
    del tail
    tail, _ = byte_range(ARCHIVE_URL, archive_size - 65557, archive_size - 1)
    eocd = tail.rfind(b"PK\x05\x06")
    if eocd < 0:
        raise RuntimeError("Could not locate the BodyParts3D ZIP directory.")
    record = struct.unpack_from("<4s4H2LH", tail, eocd)
    entry_count, directory_size, directory_offset = record[4], record[5], record[6]
    directory, _ = byte_range(
        ARCHIVE_URL, directory_offset, directory_offset + directory_size - 1
    )
    entries: dict[str, tuple[int, int, int, int, int]] = {}
    offset = 0
    for _ in range(entry_count):
        header = struct.unpack_from("<4s6H3I5H2I", directory, offset)
        name_length, extra_length, comment_length = header[10:13]
        name = directory[offset + 46:offset + 46 + name_length].decode("utf-8")
        if name.endswith(".obj"):
            entries[Path(name).name[:-4]] = (
                header[8], header[4], header[16], name_length, header[3]
            )
        offset += 46 + name_length + extra_length + comment_length
    return entries


def zip_object(mesh_id: str, entry: tuple[int, int, int, int, int]) -> bytes:
    compressed_size, method, local_offset, name_length, _flags = entry
    prefix_size = 30 + name_length + 1024
    chunk, _ = byte_range(
        ARCHIVE_URL, local_offset, local_offset + prefix_size + compressed_size - 1
    )
    local = struct.unpack_from("<4s5H3I2H", chunk, 0)
    local_name_length, extra_length = local[-2:]
    data_offset = 30 + local_name_length + extra_length
    compressed = chunk[data_offset:data_offset + compressed_size]
    if len(compressed) != compressed_size:
        end = local_offset + data_offset + compressed_size - 1
        chunk, _ = byte_range(ARCHIVE_URL, local_offset, end)
        local = struct.unpack_from("<4s5H3I2H", chunk, 0)
        data_offset = 30 + local[-2] + local[-1]
        compressed = chunk[data_offset:data_offset + compressed_size]
    if method == 8:
        return zlib.decompress(compressed, -15)
    if method == 0:
        return compressed
    raise RuntimeError(f"Unsupported ZIP compression method {method} for {mesh_id}.")


def parse_tables(parts_data: bytes, elements_data: bytes):
    parts = list(csv.DictReader(parts_data.decode("utf-8-sig").splitlines(), delimiter="\t"))
    elements = list(csv.DictReader(elements_data.decode("utf-8-sig").splitlines(), delimiter="\t"))
    elements_by_concept: dict[str, set[str]] = {}
    for row in elements:
        elements_by_concept.setdefault(row["concept id"], set()).add(row["element file id"])
    names = {row["concept id"]: row["en"] for row in parts}
    return elements_by_concept, names


def choose_meshes(elements_by_concept: dict[str, set[str]], names: dict[str, str]):
    selected: dict[str, str] = {}
    tags_by_mesh: dict[str, set[str]] = {}

    def add_concept(concept_id: str, layer: str, tags: tuple[str, ...] = ()) -> None:
        for mesh_id in elements_by_concept.get(concept_id, set()):
            current = selected.get(mesh_id)
            if current is None or LAYER_ORDER[layer] < LAYER_ORDER[current]:
                selected[mesh_id] = layer
            tags_by_mesh.setdefault(mesh_id, set()).update(tags)

    for concept_id, name in names.items():
        normalized = name.lower().strip()
        if normalized == "bone organ":
            add_concept(concept_id, "skeletal", ("bone",))
        elif normalized == "muscle organ":
            add_concept(concept_id, "muscle", ("muscle",))
        elif normalized == "skin":
            add_concept(concept_id, "skin", ("skin",))
        elif normalized in BRAIN_NAMES:
            add_concept(concept_id, "nervous", ("brain",))
        elif normalized in ORGAN_NAMES:
            add_concept(concept_id, "organs", ("organs", normalized))
        elif re.search(r"\bnerve\b|\bplexus\b", normalized) and "central canal" not in normalized:
            add_concept(concept_id, "nervous", ("nerves",))
        elif normalized in VESSEL_NAMES or (
            normalized.startswith(("right ", "left "))
            and normalized.split(" ", 1)[1] in VESSEL_NAMES
        ):
            add_concept(concept_id, "vascular", ("vessels",))
        elif "fascia" in normalized and "tensor fasciae latae" not in normalized:
            add_concept(concept_id, "fascia", ("fascia",))
    return selected, tags_by_mesh


def obj_metadata_and_geometry(data: bytes, layer: str, names: dict[str, str], tags: set[str]):
    text = data.decode("utf-8", errors="replace")
    concept_match = re.search(r"^# Concept ID[ \t]*:[ \t]*(FMA\d+)", text, re.MULTILINE)
    name_match = re.search(r"^# English name[ \t]*:[ \t]*([^\r\n]*)", text, re.MULTILINE)
    concept_id = concept_match.group(1) if concept_match else "FMA-unknown"
    name = name_match.group(1).strip() if name_match else ""
    name = name or names.get(concept_id, concept_id)
    vertices: list[tuple[float, float, float]] = []
    normals: list[tuple[float, float, float]] = []
    faces: list[list[tuple[int, int]]] = []

    for line in text.splitlines():
        if line.startswith("v "):
            values = line.split()
            x, source_y, source_z = map(float, values[1:4])
            vertices.append((x / 1000, (source_z - 850) / 1000, -source_y / 1000))
        elif line.startswith("vn "):
            values = line.split()
            x, source_y, source_z = map(float, values[1:4])
            normals.append((x, source_z, -source_y))
        elif line.startswith("f "):
            face = []
            for item in line.split()[1:]:
                fields = item.split("/")
                vertex_index = int(fields[0])
                normal_index = int(fields[2]) if len(fields) > 2 and fields[2] else 0
                if vertex_index < 0:
                    vertex_index = len(vertices) + vertex_index + 1
                if normal_index < 0:
                    normal_index = len(normals) + normal_index + 1
                face.append((vertex_index - 1, normal_index - 1))
            if len(face) >= 3:
                faces.append(face)

    if not vertices or not faces:
        raise RuntimeError(f"{name} ({concept_id}) contains no usable mesh faces.")

    vertex_map: dict[tuple[int, int], int] = {}
    positions: list[tuple[float, float, float]] = []
    vertex_normals: list[tuple[float, float, float]] = []
    indices: list[int] = []
    for face in faces:
        for corner in range(1, len(face) - 1):
            for vertex_index, normal_index in (face[0], face[corner], face[corner + 1]):
                key = (vertex_index, normal_index if normal_index >= 0 else -1)
                if key not in vertex_map:
                    vertex_map[key] = len(positions)
                    positions.append(vertices[vertex_index])
                    vertex_normals.append(normals[normal_index] if normal_index >= 0 else (0, 0, 0))
                indices.append(vertex_map[key])

    if not normals:
        vertex_normals = calculate_normals(positions, indices)
    else:
        vertex_normals = [
            normalize(normal) if length(normal) > 1e-8 else (0, 1, 0)
            for normal in vertex_normals
        ]

    minimum = tuple(min(point[i] for point in vertices) for i in range(3))
    maximum = tuple(max(point[i] for point in vertices) for i in range(3))
    center = tuple((minimum[i] + maximum[i]) / 2 for i in range(3))
    color = COLORS[layer]
    if layer == "vascular":
        color = "#557f9b" if re.search(r"\bvein\b", name, re.IGNORECASE) else "#c65354"
    elif layer == "organs":
        color = next((value for pattern, value in ORGAN_COLORS if re.search(pattern, name, re.IGNORECASE)), color)
    elif layer == "nervous" and "brain" in tags:
        color = "#d4a998"
    return {
        "fmaId": concept_id,
        "name": name,
        "layer": layer,
        "system": SYSTEMS[layer],
        "color": color,
        "center": center,
        "bounds": [minimum, maximum],
        "positions": positions,
        "normals": vertex_normals,
        "indices": indices,
    }


def length(vector):
    return math.sqrt(sum(component * component for component in vector))


def normalize(vector):
    magnitude = length(vector)
    if magnitude <= 1e-12:
        return (0.0, 1.0, 0.0)
    return tuple(component / magnitude for component in vector)


def calculate_normals(positions, indices):
    accum = [[0.0, 0.0, 0.0] for _ in positions]
    for offset in range(0, len(indices), 3):
        a, b, c = (positions[indices[offset + i]] for i in range(3))
        ab = tuple(b[i] - a[i] for i in range(3))
        ac = tuple(c[i] - a[i] for i in range(3))
        normal = (
            ab[1] * ac[2] - ab[2] * ac[1],
            ab[2] * ac[0] - ab[0] * ac[2],
            ab[0] * ac[1] - ab[1] * ac[0],
        )
        for index in (indices[offset], indices[offset + 1], indices[offset + 2]):
            for axis in range(3):
                accum[index][axis] += normal[axis]
    return [normalize(tuple(normal)) for normal in accum]


def alias_for(name: str, system: str):
    for alias, alias_system, pattern in ALIASES:
        if system == alias_system and re.search(pattern, name, re.IGNORECASE):
            return alias
    return None


def main():
    print("Downloading official BodyParts3D index tables...")
    parts_data = fetch(PARTS_URL)
    elements_data = fetch(ELEMENTS_URL)
    elements_by_concept, names = parse_tables(parts_data, elements_data)
    selected, tags_by_mesh = choose_meshes(elements_by_concept, names)
    archive = archive_index()
    missing = sorted(set(selected) - set(archive))
    if missing:
        raise RuntimeError(f"Meshes missing from official archive: {', '.join(missing[:8])}")

    mesh_ids = sorted(selected)
    print(f"Fetching {len(mesh_ids)} selected anatomical meshes with HTTP range requests...")
    parts = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futures = {
            pool.submit(zip_object, mesh_id, archive[mesh_id]): mesh_id
            for mesh_id in mesh_ids
        }
        for index, future in enumerate(concurrent.futures.as_completed(futures), start=1):
            mesh_id = futures[future]
            tags = tags_by_mesh.get(mesh_id, set())
            parsed = obj_metadata_and_geometry(future.result(), selected[mesh_id], names, tags)
            if parsed["fmaId"] == "FMA-unknown":
                parsed["name"] = f"Unlabeled {parsed['layer']} mesh ({mesh_id})"
                parsed["fmaId"] = ""
            parsed["meshId"] = mesh_id
            parsed["tags"] = sorted(tags)
            parsed["alias"] = "brain" if "brain" in tags else alias_for(parsed["name"], parsed["system"])
            parts.append(parsed)
            if index % 50 == 0 or index == len(mesh_ids):
                print(f"  processed {index}/{len(mesh_ids)}")
    parts.sort(key=lambda part: part["meshId"])

    GLB_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    attribution = (
        "BodyParts3D v4.0\n"
        "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.\n"
        "Source: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/\n"
        "License: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html\n\n"
        "This focused export uses the BodyParts3D adult male model. It includes the source dataset's "
        "available kidney, stomach, pancreas, spleen, gallbladder, adrenal, bladder, esophagus, "
        "trachea, tongue and intestine meshes, plus selected brain regions. Spinal and peripheral "
        "nerve pathways and fascia are not comprehensively represented.\n\n"
        "Additional organs are provided by the NIH 3D Human Reference Atlas (HRA), based on Visible "
        "Human reference data and licensed under CC BY 4.0 "
        "(https://creativecommons.org/licenses/by/4.0/):\n"
        "- Heart, Male, NIH 3D accession 3DPX-021000: https://3d.nih.gov/entries/3DPX-021000\n"
        "- Lung, Male, NIH 3D accession 3DPX-021008: https://3d.nih.gov/entries/3DPX-021008\n"
        "- Liver, Male, NIH 3D accession 3DPX-021007: https://3d.nih.gov/entries/3DPX-021007\n"
        "The HRA lung model excludes the larynx, trachea and main bronchi. Model scope varies by "
        "source. HRA meshes are translated into the BodyParts3D scene using matching aortic valve/"
        "ascending aorta, lung hilum/pulmonary artery and porta hepatis/portal vein landmarks; "
        "no rotation or scale change is applied. Educational reference only; not validated for "
        "clinical diagnosis, treatment, or "
        "procedural planning.\n"
    )
    GLB_PATH.write_bytes(build_glb(
        parts, SYSTEMS, COLORS,
        generator="Anatomy Atlas BodyParts3D importer",
    ))
    MANIFEST_PATH.write_text(
        json.dumps(
            {
                "source": "BodyParts3D v4.0",
                "license": "CC BY 4.0",
                "parts": [
                    {
                        "id": part["meshId"],
                        "fmaId": part["fmaId"],
                        "name": part["name"],
                        "layer": part["layer"],
                        "system": part["system"],
                        "color": part["color"],
                        "center": part["center"],
                        "bounds": part["bounds"],
                        "alias": part["alias"],
                        "tags": part["tags"],
                    }
                    for part in parts
                ],
            },
            ensure_ascii=False,
            indent=2,
        ) + "\n",
        encoding="utf-8",
    )
    ATTRIBUTION_PATH.write_text(attribution, encoding="utf-8")
    print(f"Created {GLB_PATH.relative_to(ROOT)} ({GLB_PATH.stat().st_size:,} bytes)")
    print(f"Created {MANIFEST_PATH.relative_to(ROOT)} ({len(parts)} searchable meshes)")


if __name__ == "__main__":
    main()
