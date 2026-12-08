---
name: async-equator
description: Four 6-vertex Octahedron equator paths are async. pendingProjection is per-path, not global.
---
# Async equator paths (6-Vertex Single-Leg Octahedron)
Engine: `pendingProjection: Partial<Record<EquatorId, true>>` in `engine/diamond-engine.ts` (`engine/diamond3d.ts`).
*(Geometry note: this 6-vertex Octahedron single-leg 4-equator check is distinct from the 4-vertex `T1–T4` 3D Tetrahedral pre-comparison self-critique, the 2-Agent Action Diamond, and the Alexandrov Causal Diamond poset $I(p, q)$.)*
## Lock
- Four paths: define / redefine / explore / adapt. Async to each other.
- `pendingProjection[path]` — per-path. Not a global pending flag.
- South mark (`markSouth`) joins only when **all four pads are finished** and **no path still has pending projection**.
- A pending projection on `explore` does not freeze `adapt`.
## Do not
Treat one `project integrity first` as blocking every equator. Twin. Mint Ω.
