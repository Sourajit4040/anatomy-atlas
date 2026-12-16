# Contributing to Anatomy Atlas

Thank you for your interest in improving this educational anatomy visualization. Before starting a substantial change, open an issue describing the problem and proposed approach. The application source currently has no separate license; discuss licensing and contribution terms with the maintainer before submitting code.

## Local setup

Follow [the setup instructions](instruction.md). Install dependencies with `npm install`, start the development server with `npm run dev`, and run `npm run build` before submitting a change.

## Useful contributions

- Report reproducible search, layer visibility, or quiz usability problems.
- Improve keyboard accessibility and clear study-note presentation.
- Identify anatomical labeling inaccuracies with a reliable reference and the affected structure.
- Document model coverage or registration limitations without implying clinical accuracy.

## Reporting and reviewing changes

Include reproduction steps, expected and actual behavior, browser details when relevant, and screenshots for visual changes. Keep pull requests focused and describe the checks actually performed. For UI changes, manually check structure search, layer controls, preset views and quiz behavior as applicable. Disclose AI assistance and verify any generated code or anatomical claims yourself.

## Anatomy and data provenance

Preserve model attribution in `public/anatomy/ATTRIBUTION.txt`. Consult the source references in [README.md](README.md) before modifying anatomical assets. Distinguish source coverage limitations from application bugs. Do not introduce patient data or make diagnostic or clinical claims. The existing registration is approximate and the atlas is for education only.
