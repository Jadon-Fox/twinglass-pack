---
name: presuppositional-rag
description: Execute Presuppositional Twin-Lattice research gathering under P1–P6. Follow divergent evidence routes under Bipolar P6 semantic/data integrity; every convergence/comparison requires per-agent 4-vertex T1–T4 tetrahedral self-critique (with Template-Subtracted V / ker G echo auditing) before the outcome is classified.
---
# /presuppositional-rag
Load `PRESUPPOSITIONAL_RAG.md`, `skills/presuppositional-rag`, `logic-ration-reason`, `lcd-glossary-integrity`.
Then execute the research cycle from `charges/S30-presuppositional-rag.md`.

**Retrieval gate:** before describing the run as Active RAG, verify the selected `EvidenceRetriever` is in `live` mode (`assertLiveRetriever`) and backed by a real provenance-bearing provider. `FixtureEvidenceRetriever` in TypeScript is a unit-test harness only (legacy Python simulation scripts are retired per `Rule 05`).

**Geometry disambiguation:** the **4-vertex `T1–T4` 3D Tetrahedron** (mandatory pre-comparison self-critique) is distinct from the **6-vertex Octahedron** (single-leg 4-equator check), the **2-Agent Action Diamond** (`DiamondCoordinator`), and the **Alexandrov Causal Diamond** $I(p,q) = J^+(p) \cap J^-(q)$ (`engine/causal-diamond-poset.ts`).

## Board fields to print
```text
LAYER_A_PROP: P1 | P2 | P3 | P4 | P5 | P6
ENTAILMENTS: E_1 .. E_k
RESEARCH_Q: Q_1 .. Q_k
BRANCHES_M: M_1 .. M_7 (causal, not dialectic; M6 S38 functional isomorphism != identity)
ACTIVE_RAG_PROVENANCE: primary-doc -> quote -> context -> derived (exactSpanMatch + SHA-256)
SI_GATE: HOLD | REDIRECT (Bipolar P6 5-regime closure + QuickXplain MUS)
INTEGRITY_ENVELOPE: semantic auditor (lcd-glossary-integrity) | data/LCD auditor (lcd-lens cl(collection) cap cl(demand))
TETRAHEDRAL_CRITIQUE: MANDATORY BEFORE EVERY COMPARISON | T1 bare data | T2 literature frame | T3 retrieved_frame_echo (V / ker G) | T4 causal trajectory
ANOMALIES: unexplained residue
COMPARISON: synthesis | replacement | debate | unresolved; falsification campaign only if explicitly commissioned
EXIT_GATE: CONTINUE_RESEARCH | SLEEP_DOOR (Lambda_in > 0) | CONSTRICTION_POINT
SURVIVOR_NODE: TwinglassResearchNode ID (provenance_verified + template_subtracted_rank; zero scalar confidence score)
HUMAN_ESCALATION: true | false (P_n -> P_{n+1}?)
```

## Gait
1. **Orient (Layer A)**: Select presupposition $P_n \in \{P_1..P_6\}$. Do not allow empirical context to overwrite $P_n$.
2. **Project (Rationalization)**: Generate logical entailment $E_i$ and discriminating research question $Q_i$.
3. **Branch**: Expand 7 competing causal explanations ($M_1..M_7$). No binary pro/con camps.
4. **Active RAG / Research Walk**: Gather real evidence along the current route. Spawn a separate research leg only when both `improperEvidence` and `otherTrackEvidence` are quoted.
5. **Outside Integrity Envelope**: Semantic Integrity (`lcd-glossary-integrity`) watches `P6` referents/inference; Data Integrity (`lcd-lens`) watches `cl(collection) ∩ cl(demand)`, provenance, and duplication.
6. **Route**: Evaluate `CONTINUE_RESEARCH`, `SLEEP_DOOR`, or `CONSTRICTION_POINT`.
7. **Pre-Comparison `T1–T4` Tetrahedral Self-Critique**: Every participating agent independently runs the 4-track tetrahedral self-critique (`retrieved_frame_echo` checked via Template-Subtracted `V / ker G`), followed by outside `SI ∧ LCD` clearance.
8. **Compare**: Only after self-critiques and integrity clearance, determine synthesis, debate, replacement, or unresolved continuation.
9. **Optional falsification campaign**: Only when explicitly commissioned by the operator as a separate research team.
10. **Escalate**: Halt for human escalation before modifying Layer-A presuppositions.

## Local project-corpus retrieval

A real local lexical retrieval path is available for project research files:

```bash
node --experimental-strip-types scripts/search_project_corpus.ts \
  --root /home/workspace/fractal-deployment/training_orchestrator/docs/designs \
  --root /home/workspace/reports \
  --query "LoRA step speed history"
```

The command returns provenance-bearing **source hits**, including line locator and SHA-256 digest. It does not mutate authority/canon and does not invent a derived interpretation.

For Active RAG:
1. retrieve real source hits;
2. verify the literal source span;
3. derive interpretation separately;
4. pass the resulting evidence through `validateProvenanceChain`.

Fixture evidence remains test-only.
