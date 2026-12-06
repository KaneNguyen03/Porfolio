# Source

- Repo: https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills
- Pinned commit: 9384ecd3073733427b21748eb07d10b288142392 (2026-12-04), path `skills/threejs-visual-validation/`
- Licence: MIT, Copyright (c) 2026 Scott Sun (`LICENSE` in this folder). The package declares "MIT AND GPL-3.0-only" because two other skills ship GPL-3.0 code and assets in their `examples/` and `assets/` folders (`threejs-precipitation-surfaces`, `threejs-procedural-materials`). This folder has no GPL files, no `examples/` and no `assets/`.
- Installed: 2026-12-05, copied after reading every file

## Kept / removed
- Kept `SKILL.md` (unchanged), `references/`, and `scripts/` where present.
- Removed `agents/openai.yaml`: Codex UI metadata that Claude does not use.
- `scripts/measure.py`: image metrics with NumPy and Pillow. It reads the two images given as arguments and writes only the `--sbs`/`--diff` paths you pass. No network or env access. On 2026-12-05 `python3 -B scripts/measure.py --self-test` passed offline with the system `python3` 3.14.5 (`/Library/Frameworks/...`, which has numpy 2.4.6 and Pillow 12.2.0). `/usr/bin/python3` has no NumPy.

## Notes
- Installed 7 of the pack's 28 skills: bloom, exposure-color-grading, camera-direction, procedural-animation, temporal-stability, visual-validation, reference-reading. The rest are photoreal environment systems (ocean, clouds, terrain, vegetation, architecture, and so on). Some of those ship GPL-3.0 assets or code adapted from unlicensed repos that the author treats as "MIT by project rule". `threejs-skill-router` was left out because it routes to skills that are not installed.
- `$threejs-*` mentions of skills that are not installed point nowhere. For lighting use `threejs-lighting`, and for post-processing or shaders use `threejs-postprocessing` / `threejs-shaders` (CloudAI-X pack).
- The pack puts WebGPU/TSL `RenderPipeline` first. The portfolio orrery uses `WebGLRenderer`, so apply the principles through WebGL equivalents (`EffectComposer` passes). Only `threejs-bloom` has a composer baseline, and its reference calls that baseline "a useful comparison, not the quality target" (`../threejs-bloom/references/hdr-bloom-system.md`).
