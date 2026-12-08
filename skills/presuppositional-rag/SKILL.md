---
name: presuppositional-rag
description: >
  Multi-agent presuppositional research under TwinGlass geometry constraints.
  Generates entailments from P1–P6, gathers evidence along divergent non-dialectic
  routes, enforces Bipolar P6 semantic/data integrity, and runs 4-vertex T1–T4
  tetrahedral self-critique with Template-Subtracted V / ker G echo auditing
  before every convergence/comparison.
when-to-use: presuppositional research, P1-P6 entailment, causal multi-branching, primary source provenance, active RAG, anomaly-driven research
user-invocable: true
metadata:
  short-description: "Presuppositional Twin-Lattice Active RAG (P1–P6)"
---
# presuppositional-rag

**Core Invariant:**
$$\boxed{\text{Ontology generates the search space; reality determines what survives.}}$$

Load `../../PRESUPPOSITIONAL_RAG.md`, `../logic-ration-reason`, `../lcd-glossary-integrity`.

## Geometry Disambiguation (Four Distinct Structures)
1. **4-Vertex `T1–T4` 3D Tetrahedron (`executeTetrahedralCritique`):** Mandatory per-agent pre-comparison self-critique (`T1` Bare Data, `T2` Literature Frame, `T3` Prior vs `retrieved_frame_echo` via Template-Subtracted `rank(G(A \ T0))`, `T4` Causal Trajectory).
2. **6-Vertex Octahedron (`engine/diamond3d.ts`):** Single-leg internal 4-equator check (`define`, `redefine-watch`, `explore`, `adapt`) between north/south poles.
3. **2-Agent Action Diamond (`DiamondCoordinator`):** Repeatable two-agent split-and-return research action space.
4. **Alexandrov Causal Diamond (`engine/causal-diamond-poset.ts`):** Directed order interval $I(p, q) = J^+(p) \cap J^-(q)$ with discrete operators `B1–B5`.

## Occupants & Roles
| Occupant | Role | Job |
|---|---|---|
| **Axis Agent** | Layer A Guardian | Derives logical entailments ($E$) from **P1–P6** without empirical noise. |
| **Question Generator** | Problem Formulator | Formulates discriminating research questions ($Q$) on reality gaps. |
| **Mechanism Brancher** | Causal Expander | Generates 7 competing causal explanations ($M_{1..7}$); `M6` enforces `S38` functional isomorphism $\neq$ identity (`S46`: zero `"ANALOGY"`). |
| **Retrieval Planner** | Active RAG Strategist | Plans evidence-gathering queries for the live research route. |
| **Primary Retriever** | Provenance Enforcer | Fetches Layer C primary sources; enforces 4-stage provenance chain + exact span binding. |
| **Semantic Integrity Auditor** | Outside Meaning Gate | Watches `P6` referents, Bipolar 5-regime closure, scope, and inference across pads; does not research the answer. |
| **Data Integrity / LCD Auditor** | Outside Evidence Gate | Watches source identity, `cl(collection) ∩ cl(demand)`, measurement context, duplication, and data/interpretation separation. |
| **Tetrahedral Critic** | Mandatory Pre-Comparison Self-Critique | Every participating agent independently decomposes its own pad into `T1–T4` and verifies `retrieved_frame_echo` independence (`V / ker G`) before any cross-pad comparison. |
| **Anomaly Agent** | Residue Handler | Isolates unexplained evidence and formulates legitimate new research vectors. |
| **Synthesis / Adjudication Agent** | Comparison | Compares gathered research for synthesis, replacement, debate, or unresolved continuation. |

## 4-Stage Provenance Chain
$$\boxed{\text{Primary Source Document}} \rightarrow \boxed{\text{Literal Proposition / Observation}} \rightarrow \boxed{\text{Empirical Implementation}} \rightarrow \boxed{\text{Derived Causal Interpretation}}$$

## Gait
1. **Lock**: Ingest presupposition $P_n \in \{P_1..P_6\}$ and `P6` referential term locks (`engine/presuppositional-rag.ts`).
2. **Entail**: Generate entailments ($E$) and discriminating research questions ($Q$).
3. **Branch**: Expand 7 competing causal mechanisms ($M_{1..7}$).
4. **Retrieve / Walk**: Gather primary evidence along the live route. **Require a `live` `EvidenceRetriever` (`assertLiveRetriever`) before calling this Active RAG.** `FixtureEvidenceRetriever` is unit-test-only.
5. **Outside Audit**: Semantic Integrity and Data Integrity/LCD auditors continuously inspect the pad.
6. **Diverge When Earned**: Spawn another researcher only when `improperEvidence` (caustic $\Theta \to 0$) AND `otherTrackEvidence` (sibling overlap $O_{ij} \neq \emptyset$) are both quoted. Never assign an antithesis. Parent keeps walking.
7. **Route**: Evaluate `evaluateTriStateExitGate`:
   - `CONTINUE_RESEARCH`: active evidence paths remain.
   - `SLEEP_DOOR`: needs an interdependent neighbor variable (`Λ_in > 0`); write sleep packet.
   - `CONSTRICTION_POINT`: a legitimate comparison/pairing has been reached.
8. **Pre-Comparison Self-Critique**: Run `T1–T4` 3D Tetrahedral Self-Critique on every participating pad + outside `SI ∧ LCD` clearance before classifying synthesis vs debate.
9. **Compare**: Determine synthesis, debate, replacement, or unresolved continuation.
10. **Optional falsification campaign**: Only if explicitly commissioned by the operator as a separate research team.
11. **Export / Escalate**: Emit machine-readable `TwinglassResearchNode` (`provenance_verified`, `template_subtracted_rank`; zero fabricated scalar confidence scores, zero Python simulations per `Rule 05`). Request operator review for axiom promotions ($P_n \rightarrow P_{n+1}?$).

## Do not
- Allow empirical context to silently rewrite Layer A presuppositions (`P1–P6`).
- Collapse causal multi-branching into binary pro/con dialectic or conflate isomorphism with identity (`S38`).
- Fabricate scalar confidence scores (`0.92`) or claim simulations as empirical evidence (`Rule 05`).
- Call fixture-generated evidence "live", "retrieved", or "Active RAG" evidence.
- Accept secondary-source paraphrases without primary source verification.
