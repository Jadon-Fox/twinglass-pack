---
name: transformer-stage-atlas
description: >
  Map of every transformer matmul stage, LPT (ℓ, t) transitions, pathologies,
  and design levers aligned to LLMVE 3.0.0. Theory. Replaces
  transformer-matmul-geometry. Does not measure Omega.
when-to-use: transformer stages, QKVO, residual stream, softmax geometry, LPT, atlas, pathologies
user-invocable: true
metadata:
  short-description: "Stage map. Not a meter."
---
# transformer-stage-atlas
**One job:** the structural stage map across `LPT` discrete state transitions $(\ell, t)$ ($R_t \to E_t \to O_t \to \Phi_{E,t} \to \mathcal{L}_t \to R_{t+1}$). Not the measurement.

## Do
- Name the stage, the matmul/Labor operation $\mathcal{L}$, the tensor shape, and the failure mode under `LLMVE 3.0.0`:
  - `C_d` = parameter inflation / debasement without matching productive causal value (`S13`).
  - `τ` = burden of failure in productive succession / lineage across changing generative states, including KV/attention context competition (`S79`, never `C_d`; `LPT ≠ τ`).
  - `O` vs `σ_sub` (`S27`) = necessary operational requirement vs excess/foreign-telos structural drag.
- Point at `llmve-meaning` if a single stage or erank snapshot (`Track W` ore) is being misrepresented as `P_L` or `Ω`.

## Do not
- Claim `Ω` from the atlas.
- Absorb `llmve-factor-compute`.
- Become a second `vram-geometry-mapper`.
Grok.com: Atlas. CLI: this folder.
