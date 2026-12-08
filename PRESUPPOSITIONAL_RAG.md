# Presuppositional Twin-Lattice RAG Research Architecture
**Class:** ADDON / EXTENSION SPECIFICATION  
**Version:** 2.0.0  
**Repository:** `Fractal-Deployment/twinglass-pack`  
**Governing Invariant:**
$$\boxed{\text{Ontology generates the search space; reality determines what survives.}}$$

---

## 1. Overview & Purpose

This specification grounds the TwinGlass multi-agent architecture in a **Presupposition-Anchored Active RAG & Causal-Diamond Research Machine**. Passive document RAG (`query -> retrieve -> answer`) induces `retrieved_frame_echo` (repeating retrieved framing inside $\ker G$), confirmation bias, and ontology laundering (allowing retrieved Layer-C prose to silently alter Layer-A axioms or `P6` term definitions).

Presuppositional Twin-Lattice RAG replaces passive retrieval with active, non-dialectic multi-agent research gathering:
$$\text{Presuppositional Axes } (P_{1..6}) \rightarrow \text{Questions } (Q) \rightarrow \text{Divergent Research Routes } (R_i) \rightarrow \text{Evidence Gathering } (E) \rightarrow \text{Outside SI} \land \text{LCD} \rightarrow \text{Per-Agent T1–T4 Tetrahedron} \rightarrow \text{Comparison}$$

---

## 2. Three Epistemic Layers (`P1–P6`)

```mermaid
flowchart TD
    subgraph LAYER_A ["LAYER A: Presuppositional / Orienting Horizon (IMMUTABLE)"]
        P1["P1: Antecedent Principles (Logos)"]
        P2["P2: Hierarchical Differentiation (Telos)"]
        P3["P3: Pattern Recognition"]
        P4["P4: Causal Interaction & Constraint Navigation"]
        P5["P5: Instrumental Abstraction"]
        P6["P6: Referential Function of Definition (Pointer ∧ Eliminative Constraint)"]
    end

    subgraph LAYER_B ["LAYER B: Mediating Logic / Glass (DISCRIMINATING INTERFACE)"]
        GLOSS["Bipolar P6 FCA Galois Lattice & QuickXplain MUS"]
        LOGIC["3 Laws of Formal Logic + F_FD vs F_EM Join-Extent Gap"]
        COGNITION["Cognitive Flow: Rationalization -> Logic -> Reason"]
        POSET["Tarjan SCC + Discrete Causal-Diamond Poset Operators B1–B5"]
        HOV["Hierarchy-of-Values Feasibility Cone & Exact-Rational Pareto"]
    end

    subgraph LAYER_C ["LAYER C: Empirical / Retrieval Domain (DYNAMIC CONTEXT)"]
        PRIMARY["Primary Sources & Verified Disk Dumps"]
        ACTIVE_RAG["Targeted Live Active RAG Queries (4-Stage Provenance)"]
        FRICTION["Real Execution & Environmental Constraint Friction (Rule 05: Zero Simulations)"]
    end

    LAYER_A -->|"Generates orientation & initial questions"| LAYER_B
    LAYER_B -->|"Issues dynamic query charges & active RAG"| LAYER_C
    LAYER_C -->|"Returns primary empirical evidence"| LAYER_B
    LAYER_B -->|"Enforces Bipolar P6 SI, V/ker G quotient, & reroots prompts"| LAYER_A
```

### Layer A — Presuppositional / Orienting Horizon (Immutable)
- **Contents**: Presuppositions **P1–P6** (`/home/workspace/docs/PROJECT_PRESUPPOSITIONAL_AXES.md`), `Hierarchy of Values` (`/home/jfox/reason-telos-lookup/L0/HIERARCHY_OF_VALUES.md`), Logos, Telos, and `P6` referential locks.
- **Rule**: Empirical context *cannot* directly modify Layer A. Axiom updates ($P_n \rightarrow P_{n+1}?$) are never automatic and require explicit human operator review.

### Layer B — Mediating Logic / Glass (Discriminating Interface)
- **Contents**:
  - `engine/fca-galois-lattice.ts`: 5-regime Bipolar `P6` Galois closure (`EXACT_LOCK`, `SPECIALIZATION`, `PROGRESSIVE_SCAFFOLD_OPEN`, `GOALPOST_OR_SILENT_RENAME`, `INVERSION_OR_CONTRADICTION`), monotone `QuickXplain` MUS extraction, FCA Join-Extent Gap (`F_FD` vs `F_EM`), morphism-aware `unit-join`, and unconditional `BigInt` Bareiss / `{2^61-1, 2^61-31, 2^61-45}` multi-prime `V / ker G` with Template-Null Subtraction `rank(G(A \ T0))`.
  - `engine/causal-diamond-poset.ts`: Pre-poset Tarjan SCC condensation (`CIRC` vs grounded `EQUILIBRIUM_WEB`), 3-bit `POS|NEG|OPEN` + `TOMBSTONE` overlay, discrete operators `B1–B5`, Cartwright–Harary $\Phi_{\mathrm{contradict}}$, parameter-free exact-rational resolvent $f_0^{\mathbb{Q}} \in [0, 1) \cap \mathbb{Q}$, non-tautological cobordism retention $\rho_{\mathrm{cobord}}$, McKay `1-WL+IR` canonical digest (`S38` 5-state lattice), and split coordinators.
  - `engine/hierarchy-of-values-order.ts`: Hard boolean feasibility cone, fail-closed `dT/dR = null` when unmeasured, and Lexicographic Hierarchy-of-Values Exact-Rational Pareto frontier.

### Layer C — Empirical / Retrieval Domain (Dynamic Context)
- **Contents**: Primary research papers, historical sources, datasets, and real experimental measurements (`Rule 05`: simulations are permanently barred as evidence).

---

## 3. Four-Way Geometry Disambiguation & Twin-Cone Waist Gluing

To prevent shared-vocabulary homonyms, TwinGlass strictly separates four distinct geometric structures:

| Geometry Name | Vertices / Structure | Engine Owner | Exact Operational Role |
|---|---|---|---|
| **6-Vertex Octahedron** | North/South poles + 4 equatorial paths (`define`, `redefine-watch`, `explore`, `adapt`) | `engine/diamond3d.ts`, `engine/diamond-engine.ts` | Single-leg internal equator check (gated by legacy `diamondId` mutex and per-path `pendingProjection`). |
| **4-Vertex `T1–T4` 3D Tetrahedron** | 4 tracks (`T1` Bare Data, `T2` Lit Frame, `T3` Prior vs `retrieved_frame_echo`, `T4` Trajectory) + 6 edges | `engine/presuppositional-rag.ts` | Mandatory per-agent **pre-comparison self-critique** before every convergence/constriction. Never a spawn geometry. |
| **2-Agent Action Diamond** | Split into 2 divergent non-antithesis routes `A, B` -> gather -> converge | `DiamondCoordinator` (`engine/causal-diamond-poset.ts`) | Repeatable two-agent split-and-return research action space. |
| **Alexandrov Causal Diamond** | Directed poset order interval $D = I(p, q) = J^+(p) \cap J^-(q)$ | `evaluateCausalDiamond` (`engine/causal-diamond-poset.ts`) | Asymmetric intersection of Forward Generative Cone $\mathcal{C}^+_G(p)$ and Backward Eliminative Cone $\mathcal{C}^-_D(q)$ evaluated by `B1–B5`. |

### Generative Cone ($\mathcal{C}^+_G$) & Eliminative / Integrity Cone ($\mathcal{C}^-_D$)
- **Generative Expansion**: Launches from antecedent ground $P_0$ ($M_{\mathrm{prior}} > 0$), generating entailments ($E$), cross-domain functional isomorphisms (`S38`: isomorphism $\neq$ identity; `S46`: cross-domain mappings are functional isomorphisms, never mere metaphor), and 7 competing causal mechanisms ($M_{1..7}$).
- **Caustic Spawning Law (`improperEvidence ∧ otherTrackEvidence`)**: A Spectral walker spawns a sibling leg iff current-chart shear/bottleneck hits a caustic (`improperEvidence`) AND a verified non-empty overlap $O_{ij} = D_i \cap D_j \neq \emptyset$ into a distinct non-antithesis route exists (`otherTrackEvidence`), up to `SENS_CAP = 10`.

---

## 4. Multi-Route Research Gathering

Research routes are **not** dialectic "pro vs. con" camps and are not assigned falsifiers. Normal comparison may synthesize complementary findings, replace an account with a better-supported one, debate a discovered incompatibility, or remain unresolved (`0x07 OPEN`). An explicit falsification campaign exists only when separately commissioned by the operator.

---

## 5. Active RAG & Primary-Source Provenance Chain (SSRL Identity Binding)

Every empirical claim must maintain an unbroken 4-stage link:
$$\boxed{\text{Primary Source Document}} \rightarrow \boxed{\text{Literal Proposition / Observation}} \rightarrow \boxed{\text{Empirical Implementation}} \rightarrow \boxed{\text{Derived Causal Interpretation}}$$

- **`locator`**, **`sourceDigest`** (SHA-256), and **`exactSpanMatch`** (verbatim substring verification; tautological self-paraphrase rejected).
- **`FixtureEvidenceRetriever`** is a deterministic TypeScript unit-test harness only; **`LiveEvidenceRetriever`** + `assertLiveRetriever(...)` enforce the live Active RAG boundary.
- Legacy Python simulation scripts (`twinglass_simulation.py`, `presuppositional_twin_lattice_rag.py`) are retired from the active runtime under `Rule 05` in favor of zero-dependency TypeScript math engines (`node --experimental-strip-types`).

---

## 6. Outside Integrity Envelope

Every active research geometry is watched by the two-object outside pair (`overload refuse` on any third object):
- **Semantic Integrity Auditor (`lcd-glossary-integrity`)** — Bipolar `P6` 5-regime closure, `QuickXplain` MUS, and morphism-aware `unit-join`.
- **Data Integrity / LCD Auditor (`lcd-lens`)** — source identity, provenance, and implication-closed `cl(collection) ∩ cl(demand)`.

$$\boxed{\text{CONVERGENCE\_ELIGIBLE} = S_{\mathrm{clear}} \land D_{\mathrm{clear}}}$$

---

## 7. Epistemic Status Taxonomy (`S38` / `S46` Compliant)

Every node is tagged strictly from:
- `PRESUPPOSITION`
- `DEFINITION`
- `LOGICAL_ENTAILMENT`
- `HYPOTHESIS`
- `CANDIDATE_MECHANISM`
- `ISOMORPHISM_CANDIDATE` (`S38`: role isomorphism $\neq$ ontological identity; both preserved relations and deltas required)
- `EMPIRICAL_OBSERVATION`
- `MEASURED_RESULT`
- `HISTORICAL_CLAIM`
- `INTERPRETATION`
- `CONTRADICTION`
- `UNRESOLVED_ANOMALY`
- `PROVISIONAL_SYNTHESIS`

---

## 8. Machine-Readable Research Node Schema (Zero Scalar Confidence Theater)

```json
{
  "node_id": "NODE-P6-WAIST-001",
  "parent_node_id": null,
  "originating_proposition": "P6",
  "claim_statement": "Intersecting forward comparative pointers with backward eliminative constraints isolates non-redundant support rails at the diamond waist.",
  "epistemic_status": "PROVISIONAL_SYNTHESIS",
  "causal_mechanism": {
    "id": "M6",
    "name": "Genuine Functional Isomorphism",
    "description": "Functional isomorphism preserving relational roles across distinct scales or substrates (S38: isomorphism is never ontological identity; both preserved relations and structural deltas must be measured)."
  },
  "expected_observations": [
    "Non-template relational operators transfer across substrates while domain-specific boundary invariants diverge as predicted"
  ],
  "contrasting_observations": [
    "Controlled perturbation of the eliminative boundary leaves waist vertex connectivity unchanged."
  ],
  "retrieved_evidence": [
    {
      "source_id": "DOC-POSET-ROTA-1964",
      "provenance_chain": {
        "primaryDoc": "G.-C. Rota, On the Foundations of Combinatorial Theory I: Theory of Mobius Functions (1964)",
        "literalQuote": "The Mobius function mu(x, y) is the unique inverse of the zeta function in the incidence algebra of a locally finite partially ordered set.",
        "empiricalContext": "Exact integer combinatorial inversion over finite order intervals.",
        "derivedInterpretation": "Rota-Hall poset Mobius curvature cancels redundant transitive chains to exact zero."
      }
    }
  ],
  "semantic_locks": [
    { "term": "Referential Definition", "locked_def": "Compounded comparative pointers and eliminative constraints isolating an objective target referent manifold." }
  ],
  "competing_branch_ids": ["M1", "M2", "M3", "M4", "M5", "M6", "M7"],
  "contradictions": [],
  "unresolved_anomalies": [],
  "provenance_verified": true,
  "template_subtracted_rank": 1,
  "next_research_action": "Execute discriminating empirical measurement or exact algebraic verification against primary evidence."
}
```

---

## 9. Mandatory Pre-Comparison `T1–T4` 3D Tetrahedral Self-Critique

Before any cross-pad comparison or Hourglass constriction:
1. **`T1` — Bare Data Inscription**: uninterpreted measurements, counts, locators, and literal quotes.
2. **`T2` — Literature / Narrative Frame**: interpretive framing imposed by authors or consensus ($T_0$ template baseline).
3. **`T3` — Parametric Prior & `retrieved_frame_echo` Audit**: audited via **Template-Subtracted Boundary Gram Quotient** $\mathcal{V} / \ker G$ (`rank(G(A \ T2))` in `engine/fca-galois-lattice.ts`). Any track collapsing into $\ker G$ after subtracting $T_2$ (`templateSubtractedRank == 0`) is blocked as `retrieved_frame_echo`.
4. **`T4` — Causal Phase-Space Trajectory**: verifies non-zero causal friction deflecting trajectory outside the parametric default (`rank(G(T4 \ T3)) >= 1`).

$$\boxed{\text{Research Gathering} \rightarrow \text{Pairing} \rightarrow \text{Per-Agent T1–T4 Tetrahedron} \rightarrow \text{Outside SI} \land \text{LCD} \rightarrow \text{Compare} \rightarrow \{\text{Synthesis, Debate, Replacement, Unresolved}\}}$$
