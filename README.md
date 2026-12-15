# Form & Function — Anatomy Atlas

An interactive React, TypeScript, and Three.js anatomy atlas for exploring layered reference anatomy. It provides orbitable 3D meshes, preset views, anatomical search, layer visibility and opacity controls, X-ray mode, pathway tracing, structure study notes, and a quiz mode.

## Anatomical sources

The core reference meshes come from **BodyParts3D v4.0**. Heart, lung, and liver meshes come from the **NIH 3D Human Reference Atlas (HRA)**, based on Visible Human reference data:

- [Heart, Male — 3DPX-021000](https://3d.nih.gov/entries/3DPX-021000)
- [Lung, Male — 3DPX-021008](https://3d.nih.gov/entries/3DPX-021008)
- [Liver, Male — 3DPX-021007](https://3d.nih.gov/entries/3DPX-021007)

The HRA additions contain 96 searchable mesh parts: 14 heart, 56 lung, and 26 liver meshes. The source lung model excludes the larynx, trachea, and main bronchi.

### Coordinate registration

The source HRA organ meshes use offsets different from the BodyParts3D scene. The importer applies translation-only, landmark-based registration (meters; no rotation or scale change):

| Model | Translation (x, y, z) | Registration landmark |
| --- | --- | --- |
| Heart | `(0.00, -0.09, +0.09)` | Aortic valve to ascending aorta |
| Lungs | `(0.00, -0.09, +0.17)` | Lung hila to pulmonary arteries |
| Liver | `(0.00, -0.08, +0.11)` | Porta hepatis to hepatic portal vein |

These are approximate scene-alignment offsets, not a full anatomical registration or clinical validation. The values are recorded in `src/hra-organs-manifest.json`.

## Quick start

See [`instruction.md`](./instruction.md) for setup, use, build, and model-regeneration steps.

## Attribution and limitations

The BodyParts3D and NIH HRA model assets are attributed and licensed under CC BY 4.0; complete source citations and the lung coverage caveat are in [`public/anatomy/ATTRIBUTION.txt`](./public/anatomy/ATTRIBUTION.txt). Model coverage varies by source. This is an educational reference only, not a clinical tool.

No separate license is assigned to the application source code in this repository.
