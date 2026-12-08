---
name: twinglass-tracker
description: >
  Semantic integrity as a monotonic 7-axis gather ledger (TrackerLedger +
  DEAD_COORDINATE). Close debts when the pad fills them. Stagger meet until
  axes are named. Do not wipe the pad. Do not send the walker back.
when-to-use: SI ledger, gather, stagger meet, coordinate map, open debts, DEAD_COORDINATE
user-invocable: true
metadata:
  short-description: "7-axis SI gather ledger; stagger until named"
---
# twinglass-tracker
**One job:** keep SI developing across the 7-axis `TrackerLedger` (`engine/causal-diamond-poset.ts`). Gather monotonically. Do not smack the walker back to a previous point.

Load `lcd-glossary-integrity` (terms) and `lcd-lens` (functions). Dual cap unchanged. This skill is the **ledger**, not a third watch object.

## 7 Canonical Debts (close monotonically; retire disproven axes as `DEAD_COORDINATE`)
| Axis | Needed |
|---|---|
| `event-plane` | Name the plane this pad operates on (`transformer-residual`, `hardware-substrate`, etc.). |
| `g-definition` | What `G` names here (e.g., Boundary Waist Gram matrix `G_ij` over non-template support). |
| `energy` | Vector, scalar, or a `DEAD_COORDINATE` (with quoted evidence). Keep the vector until a coordinate dies; never silently reopen a dead coordinate. |
| `path` | `FML` (`Find → Maintain → Let-fail`) evaluative frame across legs. Not hold a token. Not `"path capacity"`. |
| `units` | Countable morphism-checked units (`unit-join`) for a later join. |
| `locks` | `P6` referential locks — one name, one referent manifold. |
| `residue` | Verbatim quote (`0x07 OPEN` / anomaly). Do not narrate away. |

Merge pads (`TrackerLedger.mergeFrom`): union locks, markers, claims, units, tags, and `DEAD_COORDINATE` proofs. Newer named axis wins. Empty never overwrites full.

## Stagger
If any of the 7 required axes is still `OPEN`: **stagger** (`shouldStagger() === true`). Keep pads. Keep walking. Do not contract.
If both planes are **named** on different `event-plane` values (`pairGutter: true`): protocol synthesis — hand to `collate-hourglass`. Not a reset.
If units join: collate may debate or synthesize. Exclusive leftover after collate → `steelman-truth-tournament`. This skill does not run that meet.

## Do not
- Wipe the pad to “go back” or resurrect a `DEAD_COORDINATE` without new evidence.
- Own DEBATE or SYNTHESIS.
- Watch a third monitor object (overload refuse stays on SI + LCD).
- Compute `P_L` or `Φ_E` (`llmve-factor-compute` HOLD).
Grok.com: SI panel. CLI: this folder.
