---
name: llmve-factor-compute
description: >
  Compute measured LLMVE 3.0.0 readouts (P_L, Phi_E, taxes) from real orch
  dumps and disk boards only. Fail-closed HOLD when boards are absent.
when-to-use: compute P_L, factor boards, dumps exist, matmul algebra, active calculation
user-invocable: true
metadata:
  short-description: "Meters from dumps, not from debate"
---
# llmve-factor-compute
**One job:** compute only what real orch dumps and verified boards contain.
Meaning of the symbols is owned strictly by `llmve-meaning` (`Jadon-Fox/llmve-meaning` `3.0.0`). This skill does not redefine them.

## `LLMVE 3.0.0` Invariants
- `P_L` is **Productive Hierarchy** (ordered distribution of actual productive causal contribution over the bounded relevant population) — **NOT** `"path capacity"`, **NOT** `T_tail * F`, and **NOT** an erank/decoder proxy.
- `FML` (`Find → Maintain → Let-fail`) is the evaluative frame applied across legs, **NOT** an independent product factor in `Ω`.
- `dT/dR` fails closed to `null` (`engine/hierarchy-of-values-order.ts`) whenever outcome judgment is unmeasured (never defaulted to `0.5`).

## Do
- Read real orch dumps / sensor joins / disk boards.
- Refuse the compute (`HOLD`) if the required board or dump is missing.
- Name exact dump IDs, SHA-256 digests, and morphism-checked units (`unit-join`) in the answer.

## Do not
- Use a tournament ranking or scalar confidence score as `P_L`.
- Close `Ω` from a clean writeup or simulation (`Rule 05`).
- Run lattice in order to fabricate a number.
Grok.com: no runner (needs dumps). CLI: this folder.
