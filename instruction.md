# Instructions

## Run the application

Prerequisites: Node.js 18 or newer. From the project directory:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To verify a production build:

```sh
npm run build
npm run preview
```

## Use the atlas

- Drag on the model to orbit; scroll to zoom; right-drag to pan.
- Use the Anterior, Posterior, Lateral, and Cranial buttons for preset views.
- Search for a structure and choose a result to focus it and open its study notes.
- Use Anatomical Layers to show/hide layers and adjust opacity. Peel and X-ray controls help reveal deeper structures.
- Enable Trace Pathways in the inspector to emphasize the selected structure and its linked anatomy.
- Switch to Quiz mode for identification practice.

## Regenerate anatomical assets

Python 3.10 or newer and an internet connection are required to fetch source models. Run:

```sh
python scripts/import_bodyparts3d.py
python scripts/import_hra_organs.py
npm run build
```

The BodyParts3D importer creates `public/anatomy/bodyparts3d.glb` and `src/bodyparts3d-manifest.json`. The NIH HRA importer creates `public/anatomy/hra-organs.glb` and `src/hra-organs-manifest.json`. The HRA importer records its landmark-based translations in the manifest. Review `public/anatomy/ATTRIBUTION.txt` before redistributing model assets.

## Scope and safety

This is an educational visualization, not a clinically validated model. The NIH HRA lung asset does not include the larynx, trachea, or main bronchi. Source-model coverage and registration precision vary; do not use the atlas for diagnosis, treatment, or procedural planning.
