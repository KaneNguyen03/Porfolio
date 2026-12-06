# Source

- Repo: https://github.com/CloudAI-X/threejs-skills
- Pinned commit: 0e181866f095b5f06d005133876e926515390d95 (2026-10-19), path `skills/threejs-postprocessing/SKILL.md`
- Licence: MIT, Copyright (c) 2026 CloudAI-X (`LICENSE` in this folder)
- Installed: 2026-12-05, copied after reading it

## Kept / removed
`SKILL.md` unchanged. Nothing removed: the pack is markdown only, with no scripts, hooks or installers. Code blocks are examples for the reader and nothing runs automatically.

## Notes
- Targets three.js r186. The portfolio redesign (PR #5) uses three ^0.187 with `WebGLRenderer`.
- Installed 10 of the pack's 13 skills. `threejs-loaders`, `threejs-asset-pipeline` and `threejs-react-three-fiber` were left out because the portfolio uses vanilla three.js with no glTF and no React Three Fiber. Mentions of those three skills point nowhere: the "See Also" lists and in-body notes such as "See threejs-loaders" in `threejs-fundamentals`. No included skill replaces them; use the three.js docs for loaders, the asset pipeline and React Three Fiber.
