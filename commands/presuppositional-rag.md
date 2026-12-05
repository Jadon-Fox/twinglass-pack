---
name: presuppositional-rag
description: Execute Presuppositional Twin-Lattice research gathering. Follow divergent evidence routes under semantic/data integrity; every convergence/comparison requires per-agent tetrahedral self-critique before the outcome is classified.
---
# /presuppositional-rag
Load `PRESUPPOSITIONAL_RAG.md`, `skills/presuppositional-rag`, `logic-ration-reason`, `lcd-glossary-integrity`.
Then execute the research cycle from `charges/S30-presuppositional-rag.md`.

**Governing Methodological Relation:** The presuppositional architecture constrains the search space; interaction with reality corrects its articulation and realizations. (Non-falsification-first; `w != R; D_w != R`; `OPEN` is an epistemic state under `current information != complete information`; `MVE.<VAR> -> REALIZES_AS -> DOMAIN.<VAR>` across live `VERSION` pointers in `Jadon-Fox/mve-meaning`, `Jadon-Fox/llmve-meaning`, and `Fractal-Deployment/hsve-meaning`.)

**Retrieval gate:** before describing the run as Active RAG, verify the selected `EvidenceRetriever` is in `live` mode and backed by a real provenance-bearing provider. The default Python fixture is a smoke/test path only.

## Board fields to print
```text
LAYER_A_PROP: P1 | P2 | P3 | P4 | P5
ENTAILMENTS: E_1 .. E_k
RESEARCH_Q: Q_1 .. Q_k
BRANCHES_M: M_1 .. M_7 (causal, not dialectic)
ACTIVE_RAG_PROVENANCE: primary-doc -> quote -> context -> derived
SI_GATE: HOLD | REDIRECT (precision proportional to inferential load; comparativePointers + eliminativeConstraints; dropped-constraint rupture -> subversion/obtuse redirect)
INTEGRITY_ENVELOPE: semantic auditor | data/LCD auditor
TETRAHEDRAL_CRITIQUE: MANDATORY BEFORE EVERY COMPARISON | bare data | literature frame | bias audit | phase space trajectory
ANOMALIES: unexplained residue
COMPARISON: synthesis | replacement | debate | unresolved; falsification campaign only if explicitly commissioned
EXIT_GATE: CONTINUE_RESEARCH | SLEEP_DOOR | CONSTRICTION_POINT; every CONSTRICTION_POINT requires per-agent tetrahedral critique before outcome classification
SURVIVOR_NODE: TwinglassResearchNode ID (EpistemicStatus includes OPEN)
HUMAN_ESCALATION: true | false (P_n -> P_{n+1}?)
```

## Gait
1. **Orient (Layer A)**: Select presupposition $P_n \in \{P_1..P_5\}$. Do not allow empirical context to overwrite $P_n$.
2. **Project (Rationalization)**: Generate logical entailment $E_i$ and discriminating research question $Q_i$.
3. **Branch**: Expand 7 competing causal explanations ($M_1..M_7$). No binary pro/con camps.
4. **Active RAG / Research Walk**: Gather real evidence along the current route. Follow relevant evidence; do not create thesis/antithesis roles. A genuine additional route may spawn a separate research agent.
5. **Outside Integrity Envelope**: The Semantic Integrity auditor watches referents/inference. The Data Integrity/LCD auditor watches source identity, provenance, measurements, duplication, and observation/interpretation separation. They flag/hold but do not research the answer.
6. **Route**: Continue gathering until the path has enough information for a legitimate meet, needs a neighbor variable, or reaches a structural boundary:
   - `CONTINUE_RESEARCH`: keep walking and gathering.
   - `SLEEP_DOOR`: needs interdependent neighbor variable; write sleep packet (`why_neighbor`, `otherTrackEvidence`).
   - `CONSTRICTION_POINT`: a pairing/comparison is now warranted.
7. **Pre-Comparison Tetrahedral Self-Critique**: Every time research paths are brought together, each participating agent independently runs the 4-track tetrahedral self-critique on its own pad. The outside Semantic Integrity + Data Integrity/LCD pair then checks the cleaned material. Do **not** classify the meet as debate or synthesis before this step.
8. **Compare**: Only after the self-critiques and integrity checks, compare the evidence and determine whether the result is synthesis, debate, replacement, or unresolved continuation.
9. **Optional falsification campaign**: Only when explicitly commissioned by the operator, send a separate team to gather research that could challenge an assembled claim. This is not part of the default research gait. Export the resulting `TwinglassResearchNode` or unresolved research set.
10. **Escalate**: If residual anomaly challenges foundational axioms, halt for human escalation before modifying presuppositions.


## Local project-corpus retrieval

A real local lexical retrieval path is available for project research files:

```bash
node --experimental-strip-types scripts/search_project_corpus.ts \
  --root /home/workspace/training_orchestrator/docs/designs \
  --root /home/workspace/reports \
  --query "LoRA step speed history"
```

The command returns provenance-bearing **source hits**, including line locator and SHA-256 digest. It does not mutate authority/canon and does not invent a derived interpretation.

For Active RAG:
1. retrieve real source hits;
2. verify the literal source span;
3. derive interpretation separately;
4. pass the resulting evidence through the existing provenance gate.

Fixture evidence remains test-only.
