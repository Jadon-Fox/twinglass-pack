---
name: diamond-mutex
description: Legacy 6-vertex Octahedron single-leg critique mutex API. `diamondId` is historical naming and is NOT the 2-Agent Action Diamond, the 4-vertex T1–T4 Tetrahedron, or the Alexandrov Causal Diamond.
---
# Legacy critique mutex (CLI — 6-Vertex Single-Leg Octahedron)
Engine compatibility API: `enterCritiqueDiamond` / `completeCritiqueDiamond` in `engine/main-lattice.ts` (`engine/diamond3d.ts`). Canonical research geometries are disambiguated in `RESEARCH_GEOMETRIES.md`:
- **6-Vertex Octahedron (`diamondId` mutex here):** one agent's internal 4-equator check (`define`, `redefine-watch`, `explore`, `adapt`).
- **4-Vertex `T1–T4` 3D Tetrahedron (`executeTetrahedralCritique`):** mandatory per-agent pre-comparison self-critique before every meet.
- **2-Agent Action Diamond (`DiamondCoordinator`):** repeatable two-agent split-and-return research action space.
- **Alexandrov Causal Diamond (`evaluateCausalDiamond`):** directed poset interval $I(p, q) = J^+(p) \cap J^-(q)$.

`diamondId` is the mutex. A second diamond throws `another leg is already in diamond`.
## Lock
- This legacy octahedral critique is **one agent’s internal critique**, not a spawn burst, not five children.
- Four equator paths (define / redefine-watch / explore / adapt), async to each other.
- **Other legs hibernate** until south mark / `completeCritiqueDiamond`.
- Then `diamondId` clears. Others resume walking.
## Do not
Treat diamond as `spawnLegsBurst`. Twin. Mint Ω.
