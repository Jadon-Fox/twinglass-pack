/**
 * Variable-centered research bus for the LLMVE Agent Research Kernel.
 *
 * Deterministic fixed-map router over declared/measured causal relationship signals:
 * - Does not decide truth and does not own `llmve-meaning` definitions.
 * - Sequences admission under outside `SI ∧ LCD` integrity planes.
 * - Supports custody-preserving `TOMBSTONE` retraction overlays (`KILL != delete`).
 * - Enforces mandatory per-agent `T1–T4` 3D Tetrahedral Self-Critique before any meet.
 */

export type EvidenceClass =
  | "MEASURED"
  | "PROXY"
  | "DEMO"
  | "INVALID"
  | "EMPIRICAL_OBSERVATION"
  | "INTERPRETATION"
  | "PROVISIONAL_SYNTHESIS";

export type IntegrityClearance = {
  semanticIntegrityClear: boolean;
  dataIntegrityClear: boolean;
  reasons?: string[];
};

export type ResearchContribution = {
  contributionId: string;
  taskId: string;
  workerId: string;
  variableTargets: string[];
  relationTargets?: string[];
  wordProblemIds?: string[];
  claimClass: EvidenceClass;
  observationIds?: string[];
  sourceAnchors?: string[];
  sourceDigests?: string[];
  literalObservations?: string[];
  interpretations?: string[];
  conditioningAssumptions?: string[];
  units?: string[];
  unresolvedQuestions?: string[];
  proposedNextActions?: string[];
  padDigest: string;
  authorityDigest: string;
};

export type TombstoneRetraction = {
  contributionId: string;
  retractedBy: string;
  reason: string;
  retractionSequence: number;
  replacementContributionId?: string;
};

export type AdmittedContribution = ResearchContribution & {
  admissionSequence: number;
  tombstoned?: boolean;
};

export type RelationshipClass =
  | "INDEPENDENT"
  | "SUPPORTING"
  | "COMPLEMENTARY"
  | "DUPLICATIVE"
  | "INCOMPARABLE"
  | "SEMANTIC_CONFLICT"
  | "DATA_CONFLICT"
  | "CAUSAL_CONFLICT"
  | "EXCLUSIVE";

export type RelationshipSignals = {
  sameTarget: boolean;
  duplicateSource?: boolean;
  referentConflict?: boolean;
  unitsComparable?: boolean;
  dataConflict?: boolean;
  causalConflict?: boolean;
  mutuallyExclusive?: boolean;
  complementary?: boolean;
  supporting?: boolean;
};

export const MEET_OUTCOMES = [
  "SYNTHESIS",
  "REPLACEMENT",
  "DEBATE",
  "UNRESOLVED",
] as const;

export type MeetOutcome = (typeof MEET_OUTCOMES)[number];

export type SelfCritiqueRef = {
  contributionId: string;
  passed: boolean;
  artifactPtr: string;
};

export type MeetPacket = {
  meetId: string;
  participants: string[];
  authorityDigest: string;
  relationship: RelationshipClass;
  contributionIds: string[];
  tetrahedralCritiques: SelfCritiqueRef[];
  semanticIntegrityHits: string[];
  dataIntegrityHits: string[];
  allowedOutcomes: readonly MeetOutcome[];
};

export type ExperimentDiscriminator = {
  discriminatingQuestion: string;
  variableTargets: string[];
  requiredMeasurements: string[];
  controls?: string[];
  resources: {
    cpuCores: number;
    ramGb: number;
    gpuCount: number;
    gpuVramMinGb: number;
    exclusiveGpu: boolean;
  };
};

export class ResearchBus {
  private sequence = 0;
  private retractionSequence = 0;
  private readonly admitted = new Map<string, AdmittedContribution>();
  private readonly tombstones = new Map<string, TombstoneRetraction>();

  admit(
    contribution: ResearchContribution,
    currentAuthorityDigest: string,
    integrity: IntegrityClearance,
  ): AdmittedContribution {
    if (contribution.authorityDigest !== currentAuthorityDigest) {
      throw new Error("authority snapshot stale: reread live llmve-meaning before admission");
    }
    if (!integrity.semanticIntegrityClear || !integrity.dataIntegrityClear) {
      const why = (integrity.reasons ?? []).join("; ") || "integrity clearance incomplete";
      throw new Error(`integrity gate blocked admission: ${why}`);
    }
    if (this.admitted.has(contribution.contributionId)) {
      throw new Error(`duplicate contribution id: ${contribution.contributionId}`);
    }

    const admitted: AdmittedContribution = {
      ...contribution,
      admissionSequence: ++this.sequence,
    };
    this.admitted.set(admitted.contributionId, admitted);
    return admitted;
  }

  /**
   * Custody-preserving `TOMBSTONE` retraction overlay (`KILL != delete`):
   * retains the original provenance record in `getCustody` while removing the
   * contribution from active `list()` and blocking it from entering new `MeetPacket`s.
   */
  retract(
    contributionId: string,
    opts: {
      retractedBy: string;
      reason: string;
      replacementContributionId?: string;
    },
  ): TombstoneRetraction {
    const record = this.admitted.get(contributionId);
    if (!record) {
      throw new Error(`cannot tombstone unknown contribution id: ${contributionId}`);
    }
    if (this.tombstones.has(contributionId)) {
      throw new Error(`contribution already tombstoned: ${contributionId}`);
    }
    if (!opts.retractedBy.trim() || !opts.reason.trim()) {
      throw new Error("tombstone retraction requires non-empty retractedBy and reason");
    }
    if (
      opts.replacementContributionId !== undefined &&
      !this.admitted.has(opts.replacementContributionId)
    ) {
      throw new Error(
        `replacement contribution must be admitted first: ${opts.replacementContributionId}`,
      );
    }

    const tombstone: TombstoneRetraction = {
      contributionId,
      retractedBy: opts.retractedBy.trim(),
      reason: opts.reason.trim(),
      retractionSequence: ++this.retractionSequence,
      ...(opts.replacementContributionId
        ? { replacementContributionId: opts.replacementContributionId }
        : {}),
    };
    this.tombstones.set(contributionId, tombstone);
    this.admitted.set(contributionId, { ...record, tombstoned: true });
    return tombstone;
  }

  isTombstoned(contributionId: string): boolean {
    return this.tombstones.has(contributionId);
  }

  getTombstone(contributionId: string): TombstoneRetraction | undefined {
    return this.tombstones.get(contributionId);
  }

  listTombstones(): TombstoneRetraction[] {
    return [...this.tombstones.values()].sort(
      (a, b) => a.retractionSequence - b.retractionSequence,
    );
  }

  /** Returns active non-tombstoned contribution; use `getCustody` for retracted provenance. */
  get(contributionId: string): AdmittedContribution | undefined {
    const rec = this.admitted.get(contributionId);
    if (!rec || this.tombstones.has(contributionId)) return undefined;
    return rec;
  }

  /** Preserves full audit custody even after `TOMBSTONE` retraction (`ITEM_LOST = 0`). */
  getCustody(contributionId: string): AdmittedContribution | undefined {
    return this.admitted.get(contributionId);
  }

  list(opts?: { includeTombstoned?: boolean }): AdmittedContribution[] {
    const includeTombstoned = opts?.includeTombstoned ?? false;
    return [...this.admitted.values()]
      .filter((c) => includeTombstoned || !this.tombstones.has(c.contributionId))
      .sort((a, b) => a.admissionSequence - b.admissionSequence);
  }
}

/**
 * Deterministic fixed-map precedence classifier over declared/measured causal signals
 * (never an opaque heuristic score).
 */
export function classifyRelationship(s: RelationshipSignals): RelationshipClass {
  if (s.referentConflict) return "SEMANTIC_CONFLICT";
  if (s.duplicateSource) return "DUPLICATIVE";
  if (s.sameTarget && s.unitsComparable === false) return "INCOMPARABLE";
  if (s.dataConflict) return "DATA_CONFLICT";
  if (s.mutuallyExclusive) return "EXCLUSIVE";
  if (s.causalConflict) return "CAUSAL_CONFLICT";
  if (s.complementary) return "COMPLEMENTARY";
  if (s.supporting) return "SUPPORTING";
  return "INDEPENDENT";
}

/**
 * Open a TwinGlass meet only after every active (non-tombstoned) participant has
 * independently passed the 4-track `T1–T4` tetrahedral self-critique and the outside
 * `SI ∧ LCD` pair has re-cleared the material.
 */
export function buildMeetPacket(args: {
  meetId: string;
  contributions: AdmittedContribution[];
  relationship: RelationshipClass;
  critiques: SelfCritiqueRef[];
  integrity: IntegrityClearance;
  semanticIntegrityHits?: string[];
  dataIntegrityHits?: string[];
  bus?: ResearchBus;
}): MeetPacket {
  if (args.contributions.length < 2) {
    throw new Error("meet requires at least two admitted contributions");
  }
  for (const c of args.contributions) {
    if (c.tombstoned || args.bus?.isTombstoned(c.contributionId)) {
      throw new Error(
        `cannot include tombstoned contribution in meet packet: ${c.contributionId}`,
      );
    }
  }
  if (!args.integrity.semanticIntegrityClear || !args.integrity.dataIntegrityClear) {
    throw new Error("pre-comparison integrity clearance incomplete");
  }

  const participantIds = new Set(args.contributions.map((c) => c.contributionId));
  for (const id of participantIds) {
    const critique = args.critiques.find((c) => c.contributionId === id);
    if (!critique?.passed) {
      throw new Error(`mandatory tetrahedral self-critique incomplete for ${id}`);
    }
  }

  const authorityDigests = new Set(args.contributions.map((c) => c.authorityDigest));
  if (authorityDigests.size !== 1) {
    throw new Error("participants do not share the same authority snapshot");
  }

  return {
    meetId: args.meetId,
    participants: args.contributions.map((c) => c.workerId),
    authorityDigest: args.contributions[0].authorityDigest,
    relationship: args.relationship,
    contributionIds: args.contributions.map((c) => c.contributionId),
    tetrahedralCritiques: args.critiques,
    semanticIntegrityHits: args.semanticIntegrityHits ?? [],
    dataIntegrityHits: args.dataIntegrityHits ?? [],
    allowedOutcomes: MEET_OUTCOMES,
  };
}

export function unresolvedToExperiment(
  meet: MeetPacket,
  discriminator: ExperimentDiscriminator,
) {
  if (!meet.allowedOutcomes.includes("UNRESOLVED")) {
    throw new Error("meet does not permit unresolved outcome");
  }
  return {
    originatingMeetId: meet.meetId,
    outcome: "UNRESOLVED" as const,
    discriminator,
  };
}
