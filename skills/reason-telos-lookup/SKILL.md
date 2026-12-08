---
name: reason-telos-lookup
description: >
  Hierarchy of values, hard boolean feasibility cone, fail-closed dT/dR = null,
  exact-rational Pareto frontier, friend-enemy lattice, CFP gait. Use when the
  question is what may be sacrificed for what. Not LLMVE meters. Not steelman.
  Not lattice.
when-to-use: value ranking, friend-enemy, CFP, telos hierarchy, competitive pressure
user-invocable: true
metadata:
  short-description: "What may be sacrificed for what"
---
# reason-telos-lookup
**One job:** rank values under `L0/HIERARCHY_OF_VALUES.md` (`engine/hierarchy-of-values-order.ts`). Friend-enemy lattice. CFP gait. Lexicographic hierarchy only — never an additive preference matrix.

## Mathematical Ordering (`engine/hierarchy-of-values-order.ts`)
1. **Hard Boolean Feasibility Cone:** `Logic ∧ Semantic Integrity ∧ LCD Data Integrity ∧ Rule 05 No-Simulations ∧ C1..C10` must hold. Infeasible candidates retain exact `failedGates` residual debts and never enter the Pareto frontier.
2. **Fail-Closed Telos Trajectory (`f(dT/dR)`):** `dT/dR = null` whenever `dT` or `dR` is unmeasured (never defaulted to `0.5`). Unmeasured candidates fail closed against promotion while ranking above proven negative regressions (`dT/dR < 0`).
3. **Lexicographic Tiers & Exact-Rational Pareto Frontier:** Dual-leg Reality Testing Hierarchy (`min(competence, dominanceWall)`), productive capacity movement, denominator burden reduction, and necessary operational overhead evaluated strictly in `BigInt` `ExactRational` `Q`.

## Do
- Keep the value ordering and competitive friend–enemy constraint definition ("come to terms = define the constraints") here.
- Pressure-test a ranking and name explicitly what loses.

## Do not
- Redefine `P_L`, `Φ_E`, or `Ω` (`llmve-meaning`) or use additive scalar preference weights.
- Run ArgueForge (`steelman-truth-tournament`).
- Run lattice or twin. **Not meet** (`collate-hourglass` owns synthesis/contest routing).
- Host LRR laws — they live in `logic-ration-reason`. **Not LRR laws.**
Grok.com: not a runner. CLI: this folder. Pointer only to `/home/jfox/reason-telos-lookup/L0/HIERARCHY_OF_VALUES.md`.
