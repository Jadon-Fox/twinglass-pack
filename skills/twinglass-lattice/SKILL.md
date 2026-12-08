---
name: twinglass-lattice
description: >
  Parallel research tracks under P1–P6. Walk each to a logical endpoint. Spawn
  when a walker quotes improperEvidence and otherTrackEvidence. Hand the join
  to collate-hourglass. Not twin. Not MCTS.
when-to-use: lattice, parallel tracks, other-track evidence, reconverge
user-invocable: true
metadata:
  short-description: "Parallel tracks to endpoint; collate meets"
---
# twinglass-lattice
**One job:** keep parallel tracks going until they hit an endpoint. Hand the join to `collate-hourglass`. **Battle is not this job.**
Load `../../APPARATUS.md` and `../../RESEARCH_GEOMETRIES.md`. LRR on the research agent. Monitor = SI + `lcd-lens`. After endpoints, load `collate-hourglass` (that skill owns debate or synthesis).

## Geometry Disambiguation (Do Not Conflate)
- **Spectral Main Lattice (`engine/main-lattice.ts` / `SpectralCoordinator`):** Clone **legs**. Hard note → spawn new leg when **both** `improperEvidence` (caustic $\Theta \to 0$) and `otherTrackEvidence` (overlapping healthy diamond $O_{ij} = D_i \cap D_j \neq \emptyset$) are quoted. Parent keeps walking. Burst of five is five **research** clones, not five critique octahedra.
- **2-Agent Action Diamond (`DiamondCoordinator`):** Repeatable two-agent split-and-return research action space.
- **6-Vertex Octahedron (`engine/diamond3d.ts` / `enterCritiqueDiamond`):** Single-leg internal 4-equator check (`define`, `redefine-watch`, `explore`, `adapt`, SI+LCD) under legacy `diamondId` mutex while other legs hibernate.
- **4-Vertex `T1–T4` 3D Tetrahedron (`executeTetrahedralCritique`):** Mandatory per-agent pre-comparison self-critique executed before every cross-pad comparison (`collate-hourglass`), never as a spawn structure.
- **Alexandrov Causal Diamond (`engine/causal-diamond-poset.ts`):** Directed poset interval $I(p, q) = J^+(p) \cap J^-(q)$ evaluated by `B1–B5`.

## Gait
1. **Lock** — `P6` referential terms.
2. **Scout** — find **parallel** function-sets (not “spawn an antithesis”, not “please diverge”).
3. **Clone** — spawn + parent notes (`context_source = "new"`). Each track: LRR **to logical endpoint**. Same conclusion as a sibling is allowed. `SENS` +1; stop > 10.
4. **Continue** — if a leaf finds **evidence this track is not the proper track** and **evidence for a different track**, clone the other track; parent stays (depth wall 3, lane wall 4). Gates: improper evidence, other-track evidence, marker, `necessary_because`, not a synonym of a live lane.
5. **Hand off** — when ≥1 other endpoint-complete leg exists (after per-agent `T1–T4` tetrahedral self-critique + `SI ∧ LCD` clearance), load `collate-hourglass`. Do not run debate/synthesis in this folder.
6. **Resume** — after collate, the survivor may continue researching. Exclusive leftover is `steelman-truth-tournament`’s job.
Logic-fail means the three laws broke on **this** track’s argument. It does **not** mean “you agreed” or “you synthesized” or “the assigned persona was false.” A false assigned account is improper-track evidence, not a lattice defect.

## Do not
- Load `twinglass-twin` (`Lattice XOR Twin` strict mutual exclusion).
- Kill a lane because it is “the opposite.”
- Inverse CoT. Invent dump meters.
Grok.com: /lattice. CLI: this folder.

## Workflow host
Clone is **spawn + parent notes**, not a transcript fork. A legal hard note is a **CLI notification**: load `twinglass-dispatch` (persona, priors, vector map, isolated charge → `workflow.agent()`). Isolation = new-context. Parent keeps walking. Width counts walkers only.
Tracker (`twinglass-tracker`) may **stagger** the hand-off to `collate-hourglass` until all 7 axes are named. Stagger is not a reset. This skill still does not own debate or synthesis.
