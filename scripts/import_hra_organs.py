#!/usr/bin/env python3
"""Import NIH 3D Human Reference Atlas heart, lung, and liver meshes."""

from __future__ import annotations

import json
import re
import struct
import urllib.request
from pathlib import Path

from gltf_builder import build_glb


ROOT = Path(__file__).resolve().parents[1]
GLB_PATH = ROOT / "public" / "anatomy" / "hra-organs.glb"
MANIFEST_PATH = ROOT / "src" / "hra-organs-manifest.json"

SOURCES = (
    {
        "organ": "heart",
        "entry": "3DPX-021000",
        "submission": "43511",
        "file": "2111053",
        "name": "Heart, Male",
        "color": "#a9585f",
        "offset_m": (0.0, -0.09, 0.09),
        "anchor": "aortic valve to ascending aorta",
    },
    {
        "organ": "lung",
        "entry": "3DPX-021008",
        "submission": "43519",
        "file": "2111105",
        "name": "Lung, Male",
        "color": "#c77e78",
        "offset_m": (0.0, -0.09, 0.17),
        "anchor": "lung hila to pulmonary arteries",
    },
    {
        "organ": "liver",
        "entry": "3DPX-021007",
        "submission": "43518",
        "file": "2111087",
        "name": "Liver, Male",
        "color": "#95664f",
        "offset_m": (0.0, -0.08, 0.11),
        "anchor": "porta hepatis to hepatic portal vein",
    },
)

SYSTEMS = {"organs": "Visceral"}
COLORS = {"organs": "#bd806d"}
COMPONENT_FORMATS = {
    5120: ("b", 1),
    5121: ("B", 1),
    5122: ("h", 2),
    5123: ("H", 2),
    5125: ("I", 4),
    5126: ("f", 4),
}
TYPE_COMPONENTS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def fetch_source(source: dict) -> bytes:
    url = (
        "https://3d.nih.gov/api/download"
        f"?submissionId={source['submission']}&fileIds={source['file']}"
    )
    request = urllib.request.Request(
        url, headers={"User-Agent": "AnatomyAtlas/1.0"}
    )
    with urllib.request.urlopen(request, timeout=90) as response:
        data = response.read()
    if data[:4] != b"glTF":
        raise RuntimeError(f"NIH 3D returned a non-GLB payload for {source['entry']}.")
    return data


def parse_glb(data: bytes, entry_id: str) -> tuple[dict, bytes]:
    if len(data) < 20:
        raise RuntimeError(f"NIH 3D model {entry_id} is shorter than a valid GLB header.")
    magic, version, declared_length = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF" or version != 2 or declared_length != len(data):
        raise RuntimeError(f"NIH 3D model {entry_id} has an invalid GLB header.")

    document = None
    binary = None
    offset = 12
    while offset < len(data):
        chunk_length, chunk_type = struct.unpack_from("<I4s", data, offset)
        offset += 8
        chunk = data[offset:offset + chunk_length]
        if len(chunk) != chunk_length:
            raise RuntimeError(f"NIH 3D model {entry_id} contains a truncated GLB chunk.")
        if chunk_type == b"JSON":
            document = json.loads(chunk.decode("utf-8").rstrip(" \t\r\n\x00"))
        elif chunk_type == b"BIN\x00":
            binary = chunk
        offset += chunk_length

    if document is None or binary is None:
        raise RuntimeError(f"NIH 3D model {entry_id} is missing JSON or binary data.")
    if document.get("extensionsRequired"):
        raise RuntimeError(f"NIH 3D model {entry_id} requires unsupported extensions.")
    return document, binary


def read_accessor(document: dict, binary: bytes, accessor_index: int) -> list:
    accessor = document["accessors"][accessor_index]
    if "sparse" in accessor:
        raise RuntimeError("Sparse accessors are not supported in NIH 3D organ models.")
    component_format, component_bytes = COMPONENT_FORMATS[accessor["componentType"]]
    component_count = TYPE_COMPONENTS[accessor["type"]]
    view = document["bufferViews"][accessor["bufferView"]]
    element_bytes = component_bytes * component_count
    stride = view.get("byteStride", element_bytes)
    start = view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
    values = []

    for index in range(accessor["count"]):
        offset = start + index * stride
        packed = struct.unpack_from(
            f"<{component_count}{component_format}", binary, offset
        )
        if accessor.get("normalized") and accessor["componentType"] != 5126:
            if accessor["componentType"] in (5120, 5122):
                maximum = (1 << (component_bytes * 8 - 1)) - 1
                packed = tuple(max(value / maximum, -1) for value in packed)
            else:
                maximum = (1 << (component_bytes * 8)) - 1
                packed = tuple(value / maximum for value in packed)
        values.append(packed)
    return values


def display_name(name: str, organ: str) -> str:
    label = re.sub(r"^VH_[A-Z]_", "", name)
    label = label.replace("segmennt", "segment")
    if organ == "heart":
        label = re.sub(r"^heart_", "", label, flags=re.IGNORECASE)
        label = label.replace("cardiac_atrium", "atrium")
    if organ == "lung":
        label = re.sub(r"^lung_", "", label, flags=re.IGNORECASE)
    if organ == "liver" and "liver" not in label.lower():
        label += "_of_liver" if label.endswith("_segment") else ""
    if organ == "lung" and label.lower().startswith("hilum_"):
        side = label[-1:].upper()
        label = f"{'Left' if side == 'L' else 'Right'}_lung_hilum"
    return label.replace("_", " ").title().replace(" Of ", " of ").replace(" And ", " and ")


def extract_parts(data: bytes, source: dict) -> list[dict]:
    document, binary = parse_glb(data, source["entry"])
    nodes_by_mesh = {}
    for node in document.get("nodes", []):
        if "mesh" not in node:
            continue
        if any(key in node for key in ("matrix", "translation", "rotation", "scale")):
            raise RuntimeError(
                f"NIH 3D model {source['entry']} has an unexpected node transform."
            )
        nodes_by_mesh[node["mesh"]] = node.get("name", "")

    parts = []
    for mesh_index, mesh in enumerate(document.get("meshes", [])):
        mesh_name = mesh.get("name") or nodes_by_mesh.get(mesh_index) or f"mesh-{mesh_index}"
        primitives = mesh.get("primitives", [])
        for primitive_index, primitive in enumerate(primitives):
            if primitive.get("mode", 4) != 4:
                raise RuntimeError(
                    f"NIH 3D mesh {mesh_name} uses a non-triangle primitive."
                )
            attributes = primitive["attributes"]
            if "POSITION" not in attributes or "NORMAL" not in attributes:
                raise RuntimeError(f"NIH 3D mesh {mesh_name} is missing positions or normals.")
            positions = [
                tuple(row[axis] + source["offset_m"][axis] for axis in range(3))
                for row in read_accessor(document, binary, attributes["POSITION"])
            ]
            normals = [tuple(row[:3]) for row in read_accessor(
                document, binary, attributes["NORMAL"]
            )]
            if primitive.get("indices") is not None:
                indices = [row[0] for row in read_accessor(
                    document, binary, primitive["indices"]
                )]
            else:
                indices = list(range(len(positions)))
            if not positions or len(positions) != len(normals):
                raise RuntimeError(f"NIH 3D mesh {mesh_name} has invalid vertex data.")
            if len(indices) % 3 or max(indices, default=-1) >= len(positions):
                raise RuntimeError(f"NIH 3D mesh {mesh_name} has invalid triangle indices.")

            bounds = [
                tuple(min(point[axis] for point in positions) for axis in range(3)),
                tuple(max(point[axis] for point in positions) for axis in range(3)),
            ]
            unique_name = mesh_name if len(primitives) == 1 else f"{mesh_name}-{primitive_index}"
            mesh_id = re.sub(
                r"[^a-z0-9-]+", "-", f"hra-{source['organ']}-{unique_name.lower()}"
            ).strip("-")
            parts.append({
                "meshId": mesh_id,
                "fmaId": "",
                "sourceId": source["entry"],
                "source": "NIH 3D HRA",
                "name": display_name(unique_name, source["organ"]),
                "layer": "organs",
                "system": "Visceral",
                "color": source["color"],
                "registrationOffsetMeters": source["offset_m"],
                "registrationAnchor": source["anchor"],
                "center": tuple((bounds[0][axis] + bounds[1][axis]) / 2 for axis in range(3)),
                "bounds": bounds,
                "positions": positions,
                "normals": normals,
                "indices": indices,
                "alias": source["organ"],
                "tags": ["organs", source["organ"]]
                + (["lungs"] if source["organ"] == "lung" else []),
            })
    return parts


def main() -> None:
    parts = []
    for source in SOURCES:
        print(f"Downloading NIH 3D {source['name']} ({source['entry']})...")
        model_parts = extract_parts(fetch_source(source), source)
        parts.extend(model_parts)
        print(f"  extracted {len(model_parts)} anatomical meshes")

    GLB_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    GLB_PATH.write_bytes(build_glb(
        parts, SYSTEMS, COLORS,
        generator="Anatomy Atlas NIH 3D HRA importer",
    ))
    manifest = {
        "source": "NIH 3D Human Reference Atlas",
        "license": "CC BY 4.0",
        "registration": {
            source["organ"]: {
                "translationMeters": source["offset_m"],
                "anchor": source["anchor"],
                "rotationDegrees": [0, 0, 0],
                "scale": 1,
            }
            for source in SOURCES
        },
        "parts": [
            {
                "id": part["meshId"],
                "fmaId": part["fmaId"],
                "sourceId": part["sourceId"],
                "source": part["source"],
                "name": part["name"],
                "layer": part["layer"],
                "system": part["system"],
                "color": part["color"],
                "registrationOffsetMeters": part["registrationOffsetMeters"],
                "registrationAnchor": part["registrationAnchor"],
                "center": part["center"],
                "bounds": part["bounds"],
                "alias": part["alias"],
                "tags": part["tags"],
            }
            for part in parts
        ],
    }
    MANIFEST_PATH.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Created {GLB_PATH.relative_to(ROOT)} ({GLB_PATH.stat().st_size:,} bytes)")
    print(f"Created {MANIFEST_PATH.relative_to(ROOT)} ({len(parts)} meshes)")


if __name__ == "__main__":
    main()
