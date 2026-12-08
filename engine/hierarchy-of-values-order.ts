/**
 * Pillar III — Hard Boolean Feasibility Cone, Fail-Closed `dT/dR = null` Judgment,
 * Lexicographic Hierarchy-of-Values Ordering (`L0/HIERARCHY_OF_VALUES.md`),
 * and Exact-Rational Pareto Frontier (replacing additive preference-matrix weights).
 *
 * Zero external dependencies; compatible with `node --experimental-strip-types`.
 */

import {
  RAT_ZERO,
  rat,
  ratCmp,
  ratDiv,
  type ExactRational,
} from "./causal-diamond-poset.ts";

export type CoreFeasibilityFlags = {
  identity: boolean;
  nonContradiction: boolean;
  excludedMiddle: boolean;
  semanticIntegrity: boolean;
  lcdDataIntegrity: boolean;
  noSimulations: boolean;
  /** Optional named boolean gates (e.g. planner/council gates `C1..C10`). */
  gates?: Readonly<Record<string, boolean>>;
};

export type FeasibilityVerdict = {
  feasible: boolean;
  failedGates: string[];
};

export type ParetoAxisDirection = "max" | "min";

export type RationalCriterion = {
  axis: string;
  direction: ParetoAxisDirection;
  value: ExactRational | null;
};

export type HoVCandidateInput = {
  id: string;
  feasibility: CoreFeasibilityFlags;
  /** Telos numerator dT (null/omitted => fail-closed dT/dR = null). */
  dT?: ExactRational | bigint | number | null;
  /** Resource/trajectory denominator dR > 0 (null/omitted => fail-closed dT/dR = null). */
  dR?: ExactRational | bigint | number | null;
  /** Optional pre-computed exact rational dT/dR (overrides dT, dR if provided; null if unmeasured). */
  dTdR?: ExactRational | null;
  /** Reality-Testing Hierarchy dual legs: competence/prestige leg in Q. */
  rthCompetence?: ExactRational | bigint | number | null;
  /** Reality-Testing Hierarchy dual legs: dominance-wall survival leg in Q. */
  rthDominanceWall?: ExactRational | bigint | number | null;
  /** Capacity-leg movement (e.g., non-redundant P_L productive hierarchy gain) in Q. */
  capacityMovement?: ExactRational | bigint | number | null;
  /** Denominator burden/tax (C_d, tau, sigma_sub, M_ph) in Q_>=0 (minimized). */
  burdenPenalty?: ExactRational | bigint | number | null;
  /** Necessary operational overhead O in Q_>=0 (minimized). */
  operationalOverhead?: ExactRational | bigint | number | null;
  /** Optional extra multi-objective axes for Pareto / lexicographic tie-breaking. */
  extraCriteria?: readonly RationalCriterion[];
};

export type EvaluatedHoVCandidate = {
  id: string;
  feasible: boolean;
  failedGates: string[];
  /** Fail-closed: strictly `null` whenever unmeasured (never defaulted to `0.5`). */
  dTdR: ExactRational | null;
  rthDualFloor: ExactRational | null;
  capacityMovement: ExactRational | null;
  burdenPenalty: ExactRational | null;
  operationalOverhead: ExactRational | null;
  extraCriteria: readonly RationalCriterion[];
  /** True iff feasible AND dT/dR is measured strictly > 0. */
  eligibleForMeasuredPromotion: boolean;
};

function toOptionalRat(v: ExactRational | bigint | number | null | undefined): ExactRational | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "bigint" || typeof v === "number") return rat(v, 1n);
  return rat(v.num, v.den);
}

/**
 * Guard rejecting additive preference-matrix scalar weight vectors (e.g. `30/25/15/15/10/5`).
 */
export function assertNoPreferenceMatrixWeights(weights: unknown): void {
  if (weights !== undefined && weights !== null) {
    throw new Error(
      "Hierarchy of Values violation: additive preference-matrix weights are forbidden; use boolean feasibility + lexicographic ordering",
    );
  }
}

/**
 * Evaluates the hard boolean feasibility cone (`Logic ∧ SI ∧ LCD ∧ No-Simulations ∧ C1..C10`).
 */
export function evaluateFeasibilityCone(flags: CoreFeasibilityFlags): FeasibilityVerdict {
  const failedGates: string[] = [];
  if (!flags.identity) failedGates.push("logic.identity");
  if (!flags.nonContradiction) failedGates.push("logic.non_contradiction");
  if (!flags.excludedMiddle) failedGates.push("logic.excluded_middle");
  if (!flags.semanticIntegrity) failedGates.push("integrity.semantic_p6");
  if (!flags.lcdDataIntegrity) failedGates.push("integrity.lcd_data");
  if (!flags.noSimulations) failedGates.push("rule05.no_simulations");

  if (flags.gates) {
    const sortedNames = Object.keys(flags.gates).sort();
    for (const gateName of sortedNames) {
      if (!flags.gates[gateName]) {
        failedGates.push(`gate.${gateName}`);
      }
    }
  }

  return {
    feasible: failedGates.length === 0,
    failedGates,
  };
}

/**
 * Fail-closed `dT/dR` trajectory evaluator:
 * - Returns `null` whenever `dT` or `dR` is unmeasured (`null` / `undefined`).
 * - Rejects non-positive resource denominator `dR <= 0`.
 * - Never substitutes a fail-open scalar placeholder such as `0.5`.
 */
export function computeTelosTrajectory(
  dT: ExactRational | bigint | number | null | undefined,
  dR: ExactRational | bigint | number | null | undefined,
): ExactRational | null {
  const num = toOptionalRat(dT);
  const den = toOptionalRat(dR);
  if (num === null || den === null) {
    return null;
  }
  if (ratCmp(den, RAT_ZERO) <= 0) {
    throw new RangeError("Telos trajectory denominator dR must be strictly positive when measured");
  }
  return ratDiv(num, den);
}

export function evaluateHoVCandidate(input: HoVCandidateInput): EvaluatedHoVCandidate {
  const fv = evaluateFeasibilityCone(input.feasibility);
  const dTdR =
    input.dTdR !== undefined
      ? input.dTdR === null
        ? null
        : rat(input.dTdR.num, input.dTdR.den)
      : computeTelosTrajectory(input.dT, input.dR);

  const comp = toOptionalRat(input.rthCompetence);
  const dom = toOptionalRat(input.rthDominanceWall);
  // RTH requires BOTH dual legs; floor is min(competence, dominanceWall) when both measured
  const rthDualFloor =
    comp !== null && dom !== null ? (ratCmp(comp, dom) <= 0 ? comp : dom) : null;

  const capacityMovement = toOptionalRat(input.capacityMovement);
  const burdenPenalty = toOptionalRat(input.burdenPenalty);
  if (burdenPenalty !== null && ratCmp(burdenPenalty, RAT_ZERO) < 0) {
    throw new RangeError("Denominator burdenPenalty must be non-negative (in Q_>=0)");
  }
  const operationalOverhead = toOptionalRat(input.operationalOverhead);
  if (operationalOverhead !== null && ratCmp(operationalOverhead, RAT_ZERO) < 0) {
    throw new RangeError("Necessary operationalOverhead must be non-negative (in Q_>=0)");
  }
  const extraCriteria = (input.extraCriteria ?? []).map((c) => ({
    axis: c.axis,
    direction: c.direction,
    value: c.value === null ? null : rat(c.value.num, c.value.den),
  }));

  const eligibleForMeasuredPromotion =
    fv.feasible && dTdR !== null && ratCmp(dTdR, RAT_ZERO) > 0;

  return {
    id: input.id,
    feasible: fv.feasible,
    failedGates: fv.failedGates,
    dTdR,
    rthDualFloor,
    capacityMovement,
    burdenPenalty,
    operationalOverhead,
    extraCriteria,
    eligibleForMeasuredPromotion,
  };
}

/**
 * Fail-closed single-tier comparator returning:
 *  `< 0` if `a` strictly precedes (is preferred over) `b`,
 *  `> 0` if `b` strictly precedes `a`,
 *  `0` if tied on this tier.
 *
 * For `"max"` tiers:
 *   `measured > 0`  >  `measured == 0`  >  `null (unmeasured fail-closed)`  >  `measured < 0`
 * For `"min"` tiers (e.g. non-negative burdens where lower is better):
 *   `measured` (smaller preferred)  >  `null (unmeasured fail-closed)`
 */
function compareFailClosedTier(
  a: ExactRational | null,
  b: ExactRational | null,
  direction: ParetoAxisDirection,
): -1 | 0 | 1 {
  if (a === null && b === null) return 0;

  if (direction === "max") {
    if (a !== null && b !== null) {
      const c = ratCmp(a, b);
      return c > 0 ? -1 : c < 0 ? 1 : 0;
    }
    if (a !== null && b === null) {
      // Measured >= 0 beats unmeasured null; measured < 0 (proven harm) loses to OPEN hold
      return ratCmp(a, RAT_ZERO) >= 0 ? -1 : 1;
    }
    // a === null && b !== null
    return ratCmp(b!, RAT_ZERO) >= 0 ? 1 : -1;
  }

  // direction === "min"
  if (a !== null && b !== null) {
    const c = ratCmp(a, b);
    return c < 0 ? -1 : c > 0 ? 1 : 0;
  }
  return a !== null ? -1 : 1;
}

/**
 * Lexicographic Hierarchy-of-Values comparator (`< 0` means `a` ranks higher than `b`).
 *
 * Canonical ladder (`L0/HIERARCHY_OF_VALUES.md`):
 * 1. Hard Boolean Feasibility Cone (`Logic ∧ SI ∧ LCD ∧ No-Simulations ∧ C1..C10`)
 * 2. Telos Trajectory `f(dT/dR)` (fail-closed `null`)
 * 3. Reality-Testing Hierarchy Dual-Leg Floor `min(competence, dominanceWall)`
 * 4. Productive Capacity-Leg Movement (`P_L` / non-redundant support gain)
 * 5. Denominator Burden / Tax Minimization (`C_d, tau, sigma_sub, M_ph`)
 * 6. Necessary Operational Overhead Minimization (`O`)
 * 7. Extra declared lexicographic tiers
 * 8. Deterministic candidate `id` tie-break
 */
export function compareHierarchyOfValues(
  a: EvaluatedHoVCandidate,
  b: EvaluatedHoVCandidate,
): number {
  if (a.feasible !== b.feasible) {
    return a.feasible ? -1 : 1;
  }
  if (!a.feasible && !b.feasible) {
    if (a.failedGates.length !== b.failedGates.length) {
      return a.failedGates.length - b.failedGates.length;
    }
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  }

  const tiers: [ExactRational | null, ExactRational | null, ParetoAxisDirection][] = [
    [a.dTdR, b.dTdR, "max"],
    [a.rthDualFloor, b.rthDualFloor, "max"],
    [a.capacityMovement, b.capacityMovement, "max"],
    [a.burdenPenalty, b.burdenPenalty, "min"],
    [a.operationalOverhead, b.operationalOverhead, "min"],
  ];

  for (const [va, vb, dir] of tiers) {
    const c = compareFailClosedTier(va, vb, dir);
    if (c !== 0) return c;
  }

  const extraLen = Math.min(a.extraCriteria.length, b.extraCriteria.length);
  for (let i = 0; i < extraLen; i += 1) {
    const ca = a.extraCriteria[i];
    const cb = b.extraCriteria[i];
    if (ca.axis === cb.axis && ca.direction === cb.direction) {
      const c = compareFailClosedTier(ca.value, cb.value, ca.direction);
      if (c !== 0) return c;
    }
  }

  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

export function rankByHierarchyOfValues(
  inputs: readonly HoVCandidateInput[],
): EvaluatedHoVCandidate[] {
  return inputs.map(evaluateHoVCandidate).sort(compareHierarchyOfValues);
}

function paretoVector(c: EvaluatedHoVCandidate): RationalCriterion[] {
  return [
    { axis: "dTdR", direction: "max", value: c.dTdR },
    { axis: "rthDualFloor", direction: "max", value: c.rthDualFloor },
    { axis: "capacityMovement", direction: "max", value: c.capacityMovement },
    { axis: "burdenPenalty", direction: "min", value: c.burdenPenalty },
    { axis: "operationalOverhead", direction: "min", value: c.operationalOverhead },
    ...c.extraCriteria,
  ];
}

/**
 * Exact-Rational fail-closed Pareto dominance check (`a` strictly dominates `b`):
 * - Both `a` and `b` must be feasible.
 * - On every shared axis where either candidate has an observation (or unmeasured null):
 *   - An unmeasured `null` on `a` NEVER dominates a measured non-harmful value on `b`!
 *   - If `a` is `null` and `b` is measured, `a` cannot dominate `b` (unless `b` is proven `< 0` on a max axis,
 *     and even then fail-closed requires `a` to have at least one strictly better measured axis and zero unmeasured gaps where `b` is measured `>= 0`).
 * - `a` must be at least as good as `b` on EVERY axis and strictly better on AT LEAST ONE measured axis.
 */
export function strictlyDominatesExactRational(
  a: EvaluatedHoVCandidate,
  b: EvaluatedHoVCandidate,
): boolean {
  if (!a.feasible || !b.feasible) return false;
  const va = paretoVector(a);
  const vb = paretoVector(b);
  const aMap = new Map<string, RationalCriterion>();
  const bMap = new Map<string, RationalCriterion>();
  const axisDirections = new Map<string, ParetoAxisDirection>();
  const orderedAxes: string[] = [];

  for (const item of va) {
    aMap.set(item.axis, item);
    if (!axisDirections.has(item.axis)) {
      axisDirections.set(item.axis, item.direction);
      orderedAxes.push(item.axis);
    }
  }
  for (const item of vb) {
    const existingDir = axisDirections.get(item.axis);
    if (existingDir !== undefined && existingDir !== item.direction) {
      throw new Error(
        `Conflicting Pareto direction for axis "${item.axis}": ${existingDir} vs ${item.direction}`,
      );
    }
    bMap.set(item.axis, item);
    if (existingDir === undefined) {
      axisDirections.set(item.axis, item.direction);
      orderedAxes.push(item.axis);
    }
  }

  let strictlyBetterOnMeasuredAxis = false;

  for (const axisName of orderedAxes) {
    const direction = axisDirections.get(axisName)!;
    const axVal = aMap.get(axisName)?.value ?? null;
    const bxVal = bMap.get(axisName)?.value ?? null;

    if (axVal === null && bxVal === null) {
      continue;
    }
    if (axVal === null && bxVal !== null) {
      // Fail-closed: an unmeasured (or omitted) coordinate on `a` never dominates a measured coordinate on `b`
      return false;
    }
    if (axVal !== null && bxVal === null) {
      if (direction === "max") {
        if (ratCmp(axVal, RAT_ZERO) > 0) {
          strictlyBetterOnMeasuredAxis = true;
        } else if (ratCmp(axVal, RAT_ZERO) < 0) {
          return false;
        }
      } else {
        // For "min" burdens, a measured finite burden >= 0 beats unmeasured null
        if (ratCmp(axVal, RAT_ZERO) >= 0) {
          strictlyBetterOnMeasuredAxis = true;
        } else {
          return false;
        }
      }
      continue;
    }

    // Both measured in ExactRational
    const cmp = ratCmp(axVal!, bxVal!);
    if (direction === "max") {
      if (cmp < 0) return false;
      if (cmp > 0) strictlyBetterOnMeasuredAxis = true;
    } else {
      if (cmp > 0) return false;
      if (cmp < 0) strictlyBetterOnMeasuredAxis = true;
    }
  }

  return strictlyBetterOnMeasuredAxis;
}

export type DominatedHoVCandidate = {
  candidate: EvaluatedHoVCandidate;
  dominatedBy: string[];
};

export type HierarchyParetoResult = {
  /** Feasible non-dominated Pareto frontier, ordered lexicographically by Hierarchy of Values. */
  frontier: EvaluatedHoVCandidate[];
  /** Feasible candidates strictly dominated in Q^d by one or more frontier candidates. */
  dominated: DominatedHoVCandidate[];
  /** Candidates rejected by the hard boolean feasibility cone, carrying residual failedGates. */
  infeasible: EvaluatedHoVCandidate[];
  /** Feasible candidate IDs with fail-closed `dTdR === null` (require measurement before promotion). */
  unmeasuredTelosIds: string[];
};

/**
 * Computes the Hard Boolean Feasibility Cone + Exact-Rational Pareto Frontier +
 * Lexicographic Hierarchy-of-Values ordering.
 */
export function computeHierarchyParetoFrontier(
  inputs: readonly HoVCandidateInput[],
): HierarchyParetoResult {
  const evaluated = inputs.map(evaluateHoVCandidate);
  const feasibleList = evaluated.filter((c) => c.feasible);
  const infeasible = evaluated
    .filter((c) => !c.feasible)
    .sort(compareHierarchyOfValues);

  const frontier: EvaluatedHoVCandidate[] = [];
  const dominated: DominatedHoVCandidate[] = [];

  for (let i = 0; i < feasibleList.length; i += 1) {
    const cand = feasibleList[i];
    const dominators: string[] = [];
    for (let j = 0; j < feasibleList.length; j += 1) {
      if (i === j) continue;
      if (strictlyDominatesExactRational(feasibleList[j], cand)) {
        dominators.push(feasibleList[j].id);
      }
    }
    if (dominators.length === 0) {
      frontier.push(cand);
    } else {
      dominators.sort();
      dominated.push({ candidate: cand, dominatedBy: dominators });
    }
  }

  frontier.sort(compareHierarchyOfValues);
  dominated.sort((a, b) => compareHierarchyOfValues(a.candidate, b.candidate));

  const unmeasuredTelosIds = feasibleList
    .filter((c) => c.dTdR === null)
    .map((c) => c.id)
    .sort();

  return {
    frontier,
    dominated,
    infeasible,
    unmeasuredTelosIds,
  };
}
