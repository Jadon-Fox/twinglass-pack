/**
 * Presuppositional Twin-Lattice RAG Research Engine
 * Grounded in Immutable Layer-A Presuppositions P1–P6 (`PROJECT_PRESUPPOSITIONAL_AXES.md`).
 * Invariant: Ontology generates the search space; reality determines what survives.
 */

import {
  computeTemplateSubtractedQuotient,
  type P6Regime,
} from "./fca-galois-lattice.ts";
import { judgeUse } from "./integrity-agent.ts";

export type PresuppositionId = "P1" | "P2" | "P3" | "P4" | "P5" | "P6";

export type Presupposition = {
  id: PresuppositionId;
  term: string;
  canonicalDefinition: string;
  utility: string;
};

export const PRESUPPOSITIONS: Record<PresuppositionId, Presupposition> = {
  P1: {
    id: "P1",
    term: "Antecedent Principles (Logos)",
    canonicalDefinition: "The existence of order entails principles antecedent to that order. (Logos)",
    utility: "Establishes ontological ground for investigating constraint, order, causality, and intelligence.",
  },
  P2: {
    id: "P2",
    term: "Hierarchical Differentiation (Telos)",
    canonicalDefinition:
      "Constraints differentiate possible outcomes, and those outcomes become hierarchically ordered relative to telos.",
    utility: "Provides basis for evaluating allocation, priority, viability, and path selection.",
  },
  P3: {
    id: "P3",
    term: "Pattern Recognition",
    canonicalDefinition:
      "Pattern recognition is a foundational process necessary for intelligence. Patterns are observable, recurring ordered relations that manifest within a possibility space due to underlying constraints.",
    utility: "Provides foundation for identifying regularity, invariance, anomaly, and cross-domain isomorphisms.",
  },
  P4: {
    id: "P4",
    term: "Causal Interaction",
    canonicalDefinition:
      "Intelligence requires the capacity for directed, precise interaction with environmental constraints.",
    utility: "Provides basis for experimentation, causal learning, error correction, and grounded understanding.",
  },
  P5: {
    id: "P5",
    term: "Instrumental Abstraction",
    canonicalDefinition:
      "Instrumental abstraction is the recognition of how tool utilization alters constraint, permitting the agent to project a transformed possibility space before acting within it.",
    utility: "Provides basis for planning, counterfactual reasoning, tool discovery, and generative agency.",
  },
  P6: {
    id: "P6",
    term: "The Referential Function of Definition",
    canonicalDefinition:
      "A word is a representation whose exact telos is to point at an objective reality, concept, or state. Compounding comparative pointers and eliminative constraints restricts possibility space until the target manifold is resolved.",
    utility:
      "Provides foundational epistemic and geometric ground for vocabulary grounding, conceptual subspace construction, definitional constraint propagation, archetype isolation, and elimination of semantic drift.",
  },
};

export const GOVERNING_RESEARCH_RELATION =
  "The presuppositional architecture constrains the search space; interaction with reality corrects its articulation and realizations.";

export const REFERENTIAL_CONSTRAINT_AXIOM = {
  symbol: "w != R; D_w != R; representation != R",
  mapping: "D_w: Omega_w -> Omega'_w subset Omega_w",
  referentPriority:
    "A word is a referential sign, not its referent; a definition compounds comparative pointers and eliminative constraints narrowing admissible interpretations toward the referent without constituting it.",
  relationalDependency:
    "The token is never the authority; the relational constraint configuration resolves the concept in representation. Dropping a required eliminative constraint while keeping the lexical token records a candidate semantic identity rupture.",
  epistemicIncompleteness:
    "current information != complete information; OPEN or missing evidence is an epistemic state, not a third logical truth value.",
  lineagePreservation:
    "Lock status prevents silent drift without claiming finality; revisions must preserve lineage and must not be back-written as though the prior articulation never existed.",
} as const;

export const RECIPROCAL_SEMANTIC_FORMAL_CONSTRAINT =
  "referent -> definition <-> formal relation <-> domain realization <-> observed consequence: neither semantic articulation nor formal elegance has unilateral authority over the referent; a formalism that changes the referent fails semantic identity, and a definition that cannot preserve a repeatedly demonstrated formal relation must be reopened rather than protected by wording alone.";

export const DOMAIN_REALIZATION_CONTRACT_RULES = [
  "MVE.<VARIABLE> -> REALIZES_AS -> DOMAIN.<VARIABLE_REALIZATION>",
  "Archetype before meter: never promote a measurable proxy into the parent archetype.",
  "Role before currency: isomorphism across LLMVE and HSVE is role, not currency or mechanism.",
] as const;

export const MEANING_AUTHORITIES = {
  mve: { repo: "Jadon-Fox/mve-meaning", versionPointer: "VERSION", role: "parent_archetypal_class_grammar" },
  llmve: { repo: "Jadon-Fox/llmve-meaning", versionPointer: "VERSION", role: "transformer_domain_realization" },
  hsve: { repo: "Fractal-Deployment/hsve-meaning", versionPointer: "VERSION", role: "hardware_substrate_domain_realization" },
} as const;

/**
 * Epistemic status taxonomy (`S46`: cross-domain mappings are evaluated strictly as
 * `ISOMORPHISM_CANDIDATE` with preserved relation + structural delta under `S38`).
 */
export type EpistemicStatus =
  | "PRESUPPOSITION"
  | "DEFINITION"
  | "LOGICAL_ENTAILMENT"
  | "HYPOTHESIS"
  | "CANDIDATE_MECHANISM"
  | "ISOMORPHISM_CANDIDATE"
  | "EMPIRICAL_OBSERVATION"
  | "MEASURED_RESULT"
  | "HISTORICAL_CLAIM"
  | "INTERPRETATION"
  | "CONTRADICTION"
  | "UNRESOLVED_ANOMALY"
  | "PROVISIONAL_SYNTHESIS";

export type GlossaryLock = {
  term: string;
  lockedDef: string;
  inferentialLoad: "Low" | "Medium" | "High";
  requiredAttributes?: readonly string[];
  excludedAttributes?: readonly string[];
};

export const PRESUPPOSITIONAL_GLOSSARY: GlossaryLock[] = [
  {
    term: "Logos",
    lockedDef: "Antecedent ordering principle from which constraint, intelligibility, and telic structure proceed.",
    inferentialLoad: "High",
    requiredAttributes: ["antecedent", "order", "ordering principle", "constraint", "intelligibility"],
    excludedAttributes: ["arbitrary noise", "social construct", "human convention"],
  },
  {
    term: "Telos",
    lockedDef: "Orientation relative to which differentiated outcomes acquire hierarchical significance.",
    inferentialLoad: "High",
    requiredAttributes: ["orientation", "differentiated outcomes", "hierarchical", "significance"],
    excludedAttributes: ["random drift", "empty artifact", "meaningless"],
  },
  {
    term: "Pattern",
    lockedDef: "Observable, recurring ordered relation manifesting within a possibility space due to underlying constraints.",
    inferentialLoad: "Medium",
    requiredAttributes: ["recurring", "ordered relation", "possibility space", "underlying constraints"],
    excludedAttributes: ["pure coincidence without constraint"],
  },
  {
    term: "Causal Interaction",
    lockedDef:
      "Directed interaction with environmental constraints revealing navigable conditions vs invariant boundaries.",
    inferentialLoad: "High",
    requiredAttributes: ["directed", "interaction", "environmental constraints", "friction", "invariant boundaries"],
    excludedAttributes: ["passive observation", "pure correlation", "no friction"],
  },
  {
    term: "Instrumental Abstraction",
    lockedDef: "Recognition of how tool utilization transforms possibility space prior to action.",
    inferentialLoad: "High",
    requiredAttributes: ["tool utilization", "possibility space", "prior to action"],
    excludedAttributes: ["blind trial without projection"],
  },
  {
    term: "Referential Definition",
    lockedDef:
      "Compounded comparative pointers and eliminative constraints isolating an objective target referent manifold.",
    inferentialLoad: "High",
    requiredAttributes: ["comparative pointers", "eliminative constraints", "referent", "manifold"],
    excludedAttributes: ["just power", "arbitrary label", "mutable opinion"],
  },
];

export type IntegrityHit = {
  object: "semantic-integrity" | "lcd";
  law: "identity" | "non-contradiction" | "excluded-middle";
  attack: "none" | "inversion" | "subversion" | "power-use";
  term: string;
  lockedDef: string;
  usedAs: string;
  deflection: "none" | "acute" | "obtuse";
  action: "hold" | "redirect";
  reroot: string;
  p6Regime?: P6Regime;
};

export function checkSemanticIntegrity(lock: GlossaryLock, claim: string): IntegrityHit {
  const u = claim.toLowerCase().trim();
  const termLower = lock.term.toLowerCase();

  if (u.includes(termLower)) {
    const bipolarHit = judgeUse(
      {
        term: lock.term,
        def: lock.lockedDef,
        requiredAttributes: lock.requiredAttributes,
        excludedAttributes: lock.excludedAttributes,
      },
      claim,
    );
    if (bipolarHit.action === "redirect") {
      let reroot = bipolarHit.reroot;
      if (bipolarHit.attack === "inversion") {
        if (termLower === "logos") {
          reroot =
            "Inversion: Logos refers to antecedent ordering principles, not arbitrary social convention or noise. Reroot to respect antecedent constraint.";
        } else if (termLower === "telos") {
          reroot =
            "Inversion: Telos defines directional orientation for outcome hierarchy, not random drift. Restore telic orientation.";
        } else if (termLower === "causal interaction") {
          reroot =
            "Inversion: Causal interaction requires environmental friction and directed action, not passive correlation.";
        }
      }
      return {
        object: bipolarHit.object,
        law: bipolarHit.law,
        attack: bipolarHit.attack,
        term: lock.term,
        lockedDef: lock.lockedDef,
        usedAs: claim,
        deflection: bipolarHit.deflection,
        action: "redirect",
        reroot,
        p6Regime: bipolarHit.p6Regime,
      };
    }
  }

  return {
    object: "semantic-integrity",
    law: "identity",
    attack: "none",
    term: lock.term,
    lockedDef: lock.lockedDef,
    usedAs: claim,
    deflection: "none",
    action: "hold",
    reroot: "",
    p6Regime: "EXACT_LOCK",
  };
}

export type CausalMechanism = {
  id: string;
  name: string;
  description: string;
  generatingConstraint: string;
  testablePredictions: string[];
};

export function generateCompetingMechanisms(observation: string): CausalMechanism[] {
  const focus = observation.trim() || "observed relational structure";
  return [
    {
      id: "M1",
      name: "Common Generating Constraint",
      description:
        "Underlying structural or physical constraint forces shared organization across manifestations.",
      generatingConstraint: "Antecedent structural or conservation necessity",
      testablePredictions: [
        `Perturbing the governing boundary constraint directly alters ${focus}`,
        "Independent realizations under the same boundary reproduce the invariant order",
      ],
    },
    {
      id: "M2",
      name: "Independent Convergent Mechanisms",
      description:
        "Distinct operational pathways independently converge on comparable macroscopic relations.",
      generatingConstraint: "Multi-pathway adaptation under shared viability pressure",
      testablePredictions: [
        `Distinct internal mechanisms produce ${focus} through non-identical intermediate states`,
      ],
    },
    {
      id: "M3",
      name: "Generic Mathematical Attractor",
      description:
        "Combinatoric or algebraic universality class independent of domain-specific mechanism.",
      generatingConstraint: "Null-model combinatorial limit state",
      testablePredictions: [
        `Degree- or margin-preserving null ensembles reproduce ${focus} without domain coupling`,
      ],
    },
    {
      id: "M4",
      name: "Selection Effect / Sampling Bias",
      description: "Pattern arises from observation filtering, survivorship gating, or window truncation.",
      generatingConstraint: "Measurement or survivorship filter boundary",
      testablePredictions: [
        `Removing the survivorship or windowing filter eliminates ${focus}`,
      ],
    },
    {
      id: "M5",
      name: "Measurement Artifact / Pipeline Distortion",
      description: "Instrumentation or preprocessing transformation induces apparent regularity.",
      generatingConstraint: "Sensor or projection pipeline artifact",
      testablePredictions: [
        `Varying instrument discretization or representation gauge destroys ${focus}`,
      ],
    },
    {
      id: "M6",
      name: "Genuine Functional Isomorphism",
      description:
        "Functional isomorphism preserving relational roles across distinct scales or substrates (S38: isomorphism is never ontological identity; both preserved relations and structural deltas must be measured).",
      generatingConstraint: "Role-preserving algebraic morphism with explicit S38 domain delta",
      testablePredictions: [
        `Non-template relational operators transfer across substrates on ${focus} while domain-specific boundary invariants diverge as predicted`,
      ],
    },
    {
      id: "M7",
      name: "Unidentified Residual Mechanism",
      description: "Anomalous causal factor not yet classified by M1–M6.",
      generatingConstraint: "Unclassified residual causal variable",
      testablePredictions: [
        `Residual variance in ${focus} persists after controlling for M1–M6`,
      ],
    },
  ];
}

export type ProvenanceChain = {
  primaryDoc: string;
  literalQuote: string;
  empiricalContext: string;
  derivedInterpretation: string;
  locator?: string;
  sourceDigest?: string;
  exactSpanMatch?: boolean;
};

export type EmpiricalEvidence = {
  sourceId: string;
  provenance: ProvenanceChain;
  relevanceScore: number;
};

function stripOuterQuotesAndSentencePunct(s: string): string {
  return s
    .trim()
    .replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, "")
    .trim()
    .replace(/[.;:!?]+$/g, "")
    .trim()
    .replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, "")
    .trim();
}

function iterativeDecodeSpan(raw: string, maxPasses = 5): string {
  let cur = raw;
  for (let i = 0; i < maxPasses && /%[0-9A-Fa-f]{2}/.test(cur); i += 1) {
    try {
      const next = decodeURIComponent(cur);
      if (next === cur) break;
      cur = next;
    } catch {
      break;
    }
  }
  return cur;
}

function normalizeProvenanceSpan(raw: string): string {
  let text = stripOuterQuotesAndSentencePunct(raw.normalize("NFKC"));
  if (/%[0-9A-Fa-f]{2}/.test(text)) {
    text = stripOuterQuotesAndSentencePunct(iterativeDecodeSpan(text).normalize("NFKC"));
  }
  const collapsed = text.replace(/\s+/g, " ").trim().toLowerCase();
  return /[\p{L}\p{N}]/u.test(collapsed) ? collapsed : "";
}

export function validateProvenanceChain(
  evidence: EmpiricalEvidence,
  sourceArtifactText?: string,
): boolean {
  const p = evidence.provenance;
  const hasFields =
    p.primaryDoc.trim().length > 0 &&
    p.literalQuote.trim().length > 0 &&
    p.empiricalContext.trim().length > 0 &&
    p.derivedInterpretation.trim().length > 0;

  if (!hasFields) return false;

  const qNorm = normalizeProvenanceSpan(p.literalQuote);
  const dNorm = normalizeProvenanceSpan(p.derivedInterpretation);
  if (!qNorm || !dNorm) return false;

  // Prohibit tautological self-paraphrase (normalized NFKC, quotes, URL-encoding, whitespace, case)
  if (qNorm === dNorm) {
    return false;
  }

  // Exact span validation when primary source artifact is supplied (SSRL EvidenceAnchor)
  if (sourceArtifactText !== undefined) {
    if (!sourceArtifactText.includes(p.literalQuote.trim())) {
      p.exactSpanMatch = false;
      return false;
    }
    p.exactSpanMatch = true;
  }

  return true;
}

export type RetrievalMode = "fixture" | "live";

export interface EvidenceRetriever {
  readonly mode: RetrievalMode;
  fetchPrimaryEvidence(queryCharge: string): Promise<EmpiricalEvidence[]> | EmpiricalEvidence[];
}

export type LiveEvidenceFetch = (
  queryCharge: string,
) => Promise<EmpiricalEvidence[]> | EmpiricalEvidence[];

/**
 * LIVE boundary: delegates retrieval to an explicitly supplied external backend.
 */
export class LiveEvidenceRetriever implements EvidenceRetriever {
  readonly mode: RetrievalMode = "live";
  private readonly fetcher: LiveEvidenceFetch;

  constructor(fetcher: LiveEvidenceFetch) {
    if (typeof fetcher !== "function") {
      throw new TypeError("LiveEvidenceRetriever requires an explicit live evidence provider");
    }
    this.fetcher = fetcher;
  }

  async fetchPrimaryEvidence(queryCharge: string): Promise<EmpiricalEvidence[]> {
    const evidence = await this.fetcher(queryCharge);
    if (!Array.isArray(evidence)) {
      throw new TypeError("Live evidence provider must return an array");
    }
    return evidence.filter((item) => validateProvenanceChain(item));
  }
}

export function assertLiveRetriever(retriever: EvidenceRetriever): void {
  if (retriever.mode !== "live") {
    throw new Error(
      "Active RAG requires a live EvidenceRetriever; FixtureEvidenceRetriever is test-only",
    );
  }
}

/**
 * FIXTURE: Local deterministic test harness for unit tests only (never promoted to Active RAG).
 */
export class FixtureEvidenceRetriever implements EvidenceRetriever {
  readonly mode: RetrievalMode = "fixture";
  private readonly corpus = [
    {
      sourceId: "DOC-FCA-GANTER-WILLE-1999",
      primaryDoc: "Ganter & Wille, Formal Concept Analysis: Mathematical Foundations (Springer 1999)",
      literalQuote:
        "A formal concept of the context (G, M, I) is a pair (A, B) with A' = B and B' = A ordered by extent inclusion.",
      empiricalContext: "Exact algebraic lattice construction over finite binary incidence relations.",
      derivedInterpretation:
        "Galois concept closures deterministically expose join-extent gaps without heuristic clustering.",
      locator: "Chapter 1, Definition 18",
    },
    {
      sourceId: "DOC-POSET-ROTA-1964",
      primaryDoc: "G.-C. Rota, On the Foundations of Combinatorial Theory I: Theory of Mobius Functions (1964)",
      literalQuote:
        "The Mobius function mu(x, y) is the unique inverse of the zeta function in the incidence algebra of a locally finite partially ordered set.",
      empiricalContext: "Exact integer combinatorial inversion over finite order intervals.",
      derivedInterpretation:
        "Rota-Hall poset Mobius curvature cancels redundant transitive chains to exact zero.",
      locator: "Section 3, Proposition 1",
    },
    {
      sourceId: "DOC-HYPERBOLIC-KRIOUKOV-2010",
      primaryDoc: "Krioukov et al., Hyperbolic Geometry of Complex Networks (Physical Review E 2010)",
      literalQuote:
        "Hierarchical heterogeneous networks exhibit exponential expansion naturally represented in negative-curvature geometry.",
      empiricalContext: "Analytic and empirical degree-hierarchy measurements on routed networks.",
      derivedInterpretation:
        "Hierarchical branching requires non-Euclidean or causal-interval representations rather than flat uniform grids.",
      locator: "Section III, p. 5",
    },
  ];

  fetchPrimaryEvidence(queryCharge: string): EmpiricalEvidence[] {
    const qLower = queryCharge.toLowerCase();
    const results: EmpiricalEvidence[] = [];
    for (const doc of this.corpus) {
      if (
        ["lattice", "concept", "galois", "poset", "mobius", "hyperbolic", "hierarchy", "topology"].some(
          (k) => qLower.includes(k),
        )
      ) {
        results.push({
          sourceId: doc.sourceId,
          provenance: {
            primaryDoc: doc.primaryDoc,
            literalQuote: doc.literalQuote,
            empiricalContext: doc.empiricalContext,
            derivedInterpretation: doc.derivedInterpretation,
            locator: doc.locator,
          },
          relevanceScore: 1,
        });
      }
    }
    return results;
  }
}

export type TwinglassResearchNode = {
  node_id: string;
  parent_node_id: string | null;
  originating_proposition: PresuppositionId;
  claim_statement: string;
  epistemic_status: EpistemicStatus;
  causal_mechanism: CausalMechanism;
  expected_observations: string[];
  contrasting_observations: string[];
  retrieved_evidence: {
    source_id: string;
    provenance_chain: ProvenanceChain;
  }[];
  semantic_locks: { term: string; locked_def: string }[];
  competing_branch_ids: string[];
  contradictions: string[];
  unresolved_anomalies: string[];
  provenance_verified: boolean;
  template_subtracted_rank: number;
  next_research_action: string;
};

export type CrossTrackRelations = {
  t1_t2_inferential_gap: {
    load: "low" | "moderate" | "high" | "unwarranted_leap";
    explanation: string;
  };
  t1_t3_prior_divergence: {
    divergence: "aligned" | "orthogonal" | "conflicting";
    explanation: string;
  };
  t2_t3_retrieved_frame_echo: {
    isRetrievedFrameEcho: boolean;
    templateSubtractedRank: number;
    nullityInTemplateKernel: number;
    explanation: string;
  };
  t1_t4_trajectory_fit: {
    fit: "predictive" | "partially_consistent" | "unsupported";
    explanation: string;
  };
  t2_t4_mechanism_parsimony: {
    narrativeSurvives: boolean;
    parsimonyDelta: "more_parsimonious" | "equal" | "superfluous_assumptions";
    explanation: string;
  };
  t3_t4_causal_friction: {
    deflected: boolean;
    templateSubtractedTrajectoryRank: number;
    explanation: string;
  };
};

export type TetrahedralCritique = {
  track1_bare_data: string;
  track2_literature_frame: string;
  track3_prior_bias_audit: string;
  track4_phase_space_trajectory: string;
  relations: CrossTrackRelations;
  structural_critique_report: string;
  isSelfCritiquePassed: boolean;
};

export type TriStateExitDecision = "CONTINUE_RESEARCH" | "SLEEP_DOOR" | "CONSTRICTION_POINT";

export type IntegrityClearance = {
  semanticIntegrityClear: boolean;
  dataIntegrityClear: boolean;
  reasons?: string[];
};

export type TriStateGateResult = {
  decision: TriStateExitDecision;
  reason: string;
  sleepPacket?: {
    whyNeighbor: string;
    otherTrackEvidence: string;
  };
  constrictionMode?: "debate" | "synthesis";
};

function extractStructuralTokens(text: string): string[] {
  return (
    text
      .normalize("NFKC")
      .toLowerCase()
      .match(/[a-z0-9]+(?:[-_][a-z0-9]+)*/g) ?? []
  ).filter((tok) => tok.length >= 4);
}

/**
 * Mandatory 4-vertex `T1–T4` 3D Tetrahedral Pre-Comparison Self-Critique
 * (distinct from the 6-vertex single-leg Octahedron and the 2-Agent Action Diamond).
 *
 * Uses Template-Subtracted Boundary Gram Null-State Quotienting `rank(G(A \ T0))`
 * (`V / ker G`) to detect `retrieved_frame_echo` without magic float thresholds.
 */
export function executeTetrahedralCritique(opts: {
  bareData: string;
  literatureFrame: string;
  pretrainingBiasCheck: string;
  phaseSpaceAnalysis: string;
  customRelations?: Partial<CrossTrackRelations>;
}): TetrahedralCritique {
  const dLower = opts.bareData.toLowerCase();
  const fLower = opts.literatureFrame.toLowerCase();
  const bLower = opts.pretrainingBiasCheck.toLowerCase();
  const pLower = opts.phaseSpaceAnalysis.toLowerCase();

  // 1. T1 <-> T2: Inferential Load Added
  const hasExoticClaims =
    fLower.includes("quantum") ||
    fLower.includes("consciousness") ||
    fLower.includes("hologram") ||
    fLower.includes("proves");
  const dataIsModest =
    dLower.includes("cluster") ||
    dLower.includes("connectivity") ||
    dLower.includes("clique") ||
    dLower.includes("all-to-all") ||
    dLower.includes("observed") ||
    dLower.includes("measured");
  const inferentialLoad: "low" | "moderate" | "high" | "unwarranted_leap" =
    hasExoticClaims && dataIsModest
      ? "unwarranted_leap"
      : fLower.length > dLower.length * 1.5
        ? "high"
        : "moderate";

  const t1_t2 = opts.customRelations?.t1_t2_inferential_gap ?? {
    load: inferentialLoad,
    explanation:
      inferentialLoad === "unwarranted_leap"
        ? "Author literature frame introduces ungrounded claims not warranted by bare measurements alone."
        : "Inferential load between bare data and interpretive frame is proportionate.",
  };

  // 2. T1 <-> T3: Parametric Prior Divergence
  const t1_t3 = opts.customRelations?.t1_t3_prior_divergence ?? {
    divergence: bLower.includes("synaptic") || bLower.includes("default") ? "conflicting" : "orthogonal",
    explanation:
      "Parametric prior baseline separated from bare empirical measurement to audit prior attractor pull.",
  };

  // 3. T2 <-> T3: Retrieved-Frame Echo Audit via Template-Subtracted `V / ker G` (`rank(G(T3 \ T2))`)
  const t2TemplateTokens = extractStructuralTokens(opts.literatureFrame);
  const t3Tokens = extractStructuralTokens(opts.pretrainingBiasCheck);
  const t4Tokens = extractStructuralTokens(opts.phaseSpaceAnalysis);

  const echoQuotient = computeTemplateSubtractedQuotient(
    [
      { id: "T3_prior_disentanglement", features: t3Tokens },
      { id: "T4_causal_trajectory", features: t4Tokens },
    ],
    t2TemplateTokens,
  );

  const explicitEchoFlag =
    (bLower.includes("biased towards") &&
      bLower.includes("narrative") &&
      !bLower.includes("disentangle") &&
      !bLower.includes("isolated")) ||
    (bLower.includes("prompt") && bLower.includes("echo")) ||
    bLower.includes("retrieved_frame_echo");

  const t3CollapsedIntoTemplateKernel =
    echoQuotient.templateEchoStateIds.includes("T3_prior_disentanglement") ||
    echoQuotient.templateSubtractedRank === 0;

  const isRetrievedFrameEcho = explicitEchoFlag || t3CollapsedIntoTemplateKernel;

  const t2_t3 = opts.customRelations?.t2_t3_retrieved_frame_echo ?? {
    isRetrievedFrameEcho,
    templateSubtractedRank: echoQuotient.templateSubtractedRank,
    nullityInTemplateKernel: echoQuotient.nullity,
    explanation: isRetrievedFrameEcho
      ? `Audit detected retrieved_frame_echo: prior track collapsed into retrieved literature template kernel ker G (rank(G(A \\ T2)) = ${echoQuotient.templateSubtractedRank}).`
      : `Template-Subtracted Gram quotient V / ker G confirmed independent non-template basis (rank(G(A \\ T2)) = ${echoQuotient.templateSubtractedRank}).`,
  };

  // 4. T1 <-> T4: Causal Explanatory Fit
  const t1_t4 = opts.customRelations?.t1_t4_trajectory_fit ?? {
    fit: pLower.includes("accounts for") || pLower.includes("attractor") ? "predictive" : "partially_consistent",
    explanation: "Candidate geometric phase space trajectory evaluated against bare empirical inscriptions.",
  };

  // 5. T2 <-> T4: Narrative Mechanism vs Causal Parsimony
  const moreParsimonious =
    pLower.includes("classical") || pLower.includes("ephaptic") || pLower.includes("packing");
  const t2_t4 = opts.customRelations?.t2_t4_mechanism_parsimony ?? {
    narrativeSurvives: !moreParsimonious,
    parsimonyDelta: moreParsimonious ? "more_parsimonious" : "equal",
    explanation: moreParsimonious
      ? "Dynamical phase space accounts for observations via parsimonious structural coupling, rendering superfluous narrative assumptions unnecessary."
      : "Literature mechanism remains parsimoniously aligned with dynamical phase space trajectory.",
  };

  // 6. T3 <-> T4: Causal Friction Test
  const deflected =
    (pLower.includes("beyond flat") ||
      pLower.includes("accounts for") ||
      pLower.includes("attractor") ||
      pLower.includes("phase space reveals")) &&
    !pLower.includes("without deflection");

  const t3PriorTemplate = extractStructuralTokens(opts.pretrainingBiasCheck);
  const t4VsT3Quotient = computeTemplateSubtractedQuotient(
    [{ id: "T4_deflected_trajectory", features: t4Tokens }],
    t3PriorTemplate,
  );

  const t3_t4 = opts.customRelations?.t3_t4_causal_friction ?? {
    deflected,
    templateSubtractedTrajectoryRank: t4VsT3Quotient.templateSubtractedRank,
    explanation: deflected
      ? `Empirical data exerted causal friction, deflecting trajectory outside default parametric prior kernel (rank(G(T4 \\ T3)) = ${t4VsT3Quotient.templateSubtractedRank}).`
      : "Zero causal friction: trajectory remained trapped in default parametric prior attractor.",
  };

  const relations: CrossTrackRelations = {
    t1_t2_inferential_gap: t1_t2,
    t1_t3_prior_divergence: t1_t3,
    t2_t3_retrieved_frame_echo: t2_t3,
    t1_t4_trajectory_fit: t1_t4,
    t2_t4_mechanism_parsimony: t2_t4,
    t3_t4_causal_friction: t3_t4,
  };

  const isSelfCritiquePassed =
    !relations.t2_t3_retrieved_frame_echo.isRetrievedFrameEcho &&
    relations.t3_t4_causal_friction.deflected &&
    relations.t3_t4_causal_friction.templateSubtractedTrajectoryRank >= 1;

  const report = [
    "[STRUCTURAL SELF-CRITIQUE REPORT: 4-TRACK TETRAHEDRAL GEOMETRY]",
    `1. Bare Data (Zero Interpretation): ${opts.bareData}`,
    `2. Literature Frame (Author Narrative): ${opts.literatureFrame}`,
    `3. Bias Audit (Parametric Prior vs retrieved_frame_echo): ${opts.pretrainingBiasCheck}`,
    `4. Geometric Phase Space Trajectory: ${opts.phaseSpaceAnalysis}`,
    "--- Cross-Track Relational Discrimination ---",
    `* T1 ↔ T2 (Inferential Load): [${relations.t1_t2_inferential_gap.load.toUpperCase()}] ${relations.t1_t2_inferential_gap.explanation}`,
    `* T1 ↔ T3 (Prior Divergence): [${relations.t1_t3_prior_divergence.divergence.toUpperCase()}] ${relations.t1_t3_prior_divergence.explanation}`,
    `* T2 ↔ T3 (retrieved_frame_echo / ker G): [${relations.t2_t3_retrieved_frame_echo.isRetrievedFrameEcho ? "RETRIEVED_FRAME_ECHO" : "INDEPENDENT_BASIS"}] ${relations.t2_t3_retrieved_frame_echo.explanation}`,
    `* T1 ↔ T4 (Trajectory Fit): [${relations.t1_t4_trajectory_fit.fit.toUpperCase()}] ${relations.t1_t4_trajectory_fit.explanation}`,
    `* T2 ↔ T4 (Parsimony Delta): [${relations.t2_t4_mechanism_parsimony.parsimonyDelta.toUpperCase()}] ${relations.t2_t4_mechanism_parsimony.explanation}`,
    `* T3 ↔ T4 (Causal Friction): [${relations.t3_t4_causal_friction.deflected ? "DEFLECTED" : "STALLED"}] ${relations.t3_t4_causal_friction.explanation}`,
    `Self-Critique Verification: ${isSelfCritiquePassed ? "PASSED (Causal Friction Confirmed, Zero retrieved_frame_echo)" : "FAILED (Insufficient Friction or retrieved_frame_echo in ker G)"}`,
  ].join("\n");

  return {
    track1_bare_data: opts.bareData,
    track2_literature_frame: opts.literatureFrame,
    track3_prior_bias_audit: opts.pretrainingBiasCheck,
    track4_phase_space_trajectory: opts.phaseSpaceAnalysis,
    relations,
    structural_critique_report: report,
    isSelfCritiquePassed,
  };
}

/**
 * Research routing boundary.
 */
export function evaluateTriStateExitGate(opts: {
  critique?: TetrahedralCritique;
  integrity?: IntegrityClearance;
  hasUnresolvedAnomalies: boolean;
  needsNeighborVariable: boolean;
  neighborName?: string;
  isEndpointReached: boolean;
  isMutuallyExclusive: boolean;
}): TriStateGateResult {
  if (opts.needsNeighborVariable && opts.neighborName) {
    return {
      decision: "SLEEP_DOOR",
      reason: `Pad reached structural boundary requiring interdependent variable: ${opts.neighborName}`,
      sleepPacket: {
        whyNeighbor: `Cannot continue this route cleanly without ${opts.neighborName}`,
        otherTrackEvidence: opts.neighborName,
      },
    };
  }

  if (!opts.isEndpointReached) {
    return {
      decision: "CONTINUE_RESEARCH",
      reason: "Research pad still has live evidence-gathering paths. Keep gathering research.",
    };
  }

  if (opts.hasUnresolvedAnomalies) {
    return {
      decision: "CONTINUE_RESEARCH",
      reason: "Unresolved evidence remains that warrants more research before this meet.",
    };
  }

  if (!opts.critique) {
    return {
      decision: "CONTINUE_RESEARCH",
      reason:
        "Comparison identified, but the participating agent has not completed the mandatory tetrahedral self-critique.",
    };
  }

  if (!opts.critique.isSelfCritiquePassed) {
    return {
      decision: "CONTINUE_RESEARCH",
      reason: "Mandatory pre-comparison tetrahedral self-critique did not clear the pad.",
    };
  }

  if (!opts.integrity?.semanticIntegrityClear || !opts.integrity?.dataIntegrityClear) {
    const reasons = opts.integrity?.reasons?.filter(Boolean) ?? [];
    return {
      decision: "CONTINUE_RESEARCH",
      reason: `Pre-comparison integrity clearance incomplete: semantic=${opts.integrity?.semanticIntegrityClear ?? false}, data=${opts.integrity?.dataIntegrityClear ?? false}${reasons.length ? `; ${reasons.join("; ")}` : ""}.`,
    };
  }

  return {
    decision: "CONSTRICTION_POINT",
    reason:
      "Mandatory tetrahedral self-critique and both outside integrity checks are complete. Ready to compare the cleaned research packets.",
    constrictionMode: opts.isMutuallyExclusive ? "debate" : "synthesis",
  };
}

export function buildResearchNode(opts: {
  nodeId: string;
  propositionId: PresuppositionId;
  claim: string;
  mechanism: CausalMechanism;
  evidence: EmpiricalEvidence[];
  competingBranchIds: string[];
  anomalies: string[];
  expectedObservations?: string[];
  contrastingObservations?: string[];
  templateTokens?: string[];
  nextResearchAction?: string;
}): TwinglassResearchNode {
  const provenanceVerified =
    opts.evidence.length > 0 && opts.evidence.every((e) => validateProvenanceChain(e));

  const evidenceStates = opts.evidence.map((e, idx) => ({
    id: `${e.sourceId}:${idx}`,
    features: extractStructuralTokens(
      `${e.provenance.literalQuote} ${e.provenance.derivedInterpretation}`,
    ),
  }));
  const quotient = computeTemplateSubtractedQuotient(
    evidenceStates,
    opts.templateTokens ?? [],
  );

  return {
    node_id: opts.nodeId,
    parent_node_id: null,
    originating_proposition: opts.propositionId,
    claim_statement: opts.claim,
    epistemic_status: "PROVISIONAL_SYNTHESIS",
    causal_mechanism: opts.mechanism,
    expected_observations: opts.expectedObservations ?? [...opts.mechanism.testablePredictions],
    contrasting_observations: opts.contrastingObservations ?? [
      `Controlled perturbation of ${opts.mechanism.generatingConstraint} leaves the measured relation unchanged.`,
      `Null-model permutation reproduces the claim without ${opts.mechanism.name}.`,
    ],
    retrieved_evidence: opts.evidence.map((e) => ({
      source_id: e.sourceId,
      provenance_chain: e.provenance,
    })),
    semantic_locks: PRESUPPOSITIONAL_GLOSSARY.map((g) => ({
      term: g.term,
      locked_def: g.lockedDef,
    })),
    competing_branch_ids: opts.competingBranchIds,
    contradictions: [],
    unresolved_anomalies: opts.anomalies,
    provenance_verified: provenanceVerified,
    template_subtracted_rank: quotient.templateSubtractedRank,
    next_research_action:
      opts.nextResearchAction ??
      "Execute discriminating empirical measurement or exact algebraic verification against primary evidence.",
  };
}
