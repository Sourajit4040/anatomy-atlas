"""Build compact GLB files from normalized anatomical mesh data."""

import json
import struct


def append_aligned(buffer: bytearray, data: bytes) -> int:
    while len(buffer) % 4:
        buffer.append(0)
    offset = len(buffer)
    buffer.extend(data)
    return offset


def build_glb(parts, systems, colors, generator: str) -> bytes:
    binary = bytearray()
    accessors = []
    views = []
    meshes = []
    nodes = []
    materials = []
    material_index = {}

    for layer in systems:
        color = colors[layer].lstrip("#")
        materials.append({
            "name": layer,
            "pbrMetallicRoughness": {
                "baseColorFactor": [int(color[i:i + 2], 16) / 255 for i in (0, 2, 4)] + [1],
                "metallicFactor": 0,
                "roughnessFactor": 0.82,
            },
            "doubleSided": True,
        })
        material_index[layer] = len(materials) - 1

    for part in parts:
        minimum, maximum = part["bounds"]
        extents = tuple(maximum[axis] - minimum[axis] for axis in range(3))
        vertex_bytes = bytearray(len(part["positions"]) * 12)
        for index, (position, normal) in enumerate(zip(part["positions"], part["normals"])):
            quantized_position = [
                round((position[axis] - minimum[axis]) / extents[axis] * 65535)
                if extents[axis] > 1e-12 else 0
                for axis in range(3)
            ]
            quantized_normal = [
                max(-127, min(127, round(component * 127)))
                for component in normal
            ]
            struct.pack_into(
                "<4H4b", vertex_bytes, index * 12,
                *quantized_position, 0, *quantized_normal, 0,
            )
        vertex_offset = append_aligned(binary, vertex_bytes)
        vertex_view = len(views)
        views.append({
            "buffer": 0, "byteOffset": vertex_offset, "byteLength": len(vertex_bytes),
            "byteStride": 12, "target": 34962,
        })
        pos_accessor = len(accessors)
        accessors.append({
            "bufferView": vertex_view, "byteOffset": 0,
            "componentType": 5123, "normalized": True, "count": len(part["positions"]),
            "type": "VEC3", "min": [0, 0, 0], "max": [65535, 65535, 65535],
        })
        norm_accessor = len(accessors)
        accessors.append({
            "bufferView": vertex_view, "byteOffset": 8,
            "componentType": 5120, "normalized": True,
            "count": len(part["normals"]), "type": "VEC3",
        })

        index_component_type = 5123 if len(part["positions"]) <= 65535 else 5125
        index_format = "H" if index_component_type == 5123 else "I"
        index_bytes = struct.pack(f"<{len(part['indices'])}{index_format}", *part["indices"])
        index_offset = append_aligned(binary, index_bytes)
        index_view = len(views)
        views.append({
            "buffer": 0, "byteOffset": index_offset,
            "byteLength": len(index_bytes), "target": 34963,
        })
        index_accessor = len(accessors)
        accessors.append({
            "bufferView": index_view, "componentType": index_component_type,
            "count": len(part["indices"]), "type": "SCALAR",
        })
        mesh_index = len(meshes)
        mesh_id = part["meshId"]
        meshes.append({
            "name": mesh_id,
            "primitives": [{
                "attributes": {"POSITION": pos_accessor, "NORMAL": norm_accessor},
                "indices": index_accessor,
                "material": material_index[part["layer"]],
            }],
        })
        nodes.append({
            "name": mesh_id,
            "mesh": mesh_index,
            "translation": list(minimum),
            "scale": [extent if extent > 1e-12 else 1 for extent in extents],
            "extras": {
                "fmaId": part.get("fmaId", ""),
                "name": part["name"],
                "layer": part["layer"],
            },
        })

    document = {
        "asset": {"version": "2.0", "generator": generator},
        "extensionsUsed": ["KHR_mesh_quantization"],
        "extensionsRequired": ["KHR_mesh_quantization"],
        "scene": 0,
        "scenes": [{"nodes": list(range(len(nodes)))}],
        "nodes": nodes,
        "meshes": meshes,
        "materials": materials,
        "accessors": accessors,
        "bufferViews": views,
        "buffers": [{"byteLength": len(binary)}],
    }
    json_chunk = json.dumps(document, separators=(",", ":"), ensure_ascii=True).encode("utf-8")
    while len(json_chunk) % 4:
        json_chunk += b" "
    while len(binary) % 4:
        binary.append(0)
    total_length = 12 + 8 + len(json_chunk) + 8 + len(binary)
    return (
        struct.pack("<4sII", b"glTF", 2, total_length)
        + struct.pack("<I4s", len(json_chunk), b"JSON")
        + json_chunk
        + struct.pack("<I4s", len(binary), b"BIN\x00")
        + binary
    )
