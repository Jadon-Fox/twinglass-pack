import assert from "node:assert/strict";
import test from "node:test";
import { rat, ratEq } from "./causal-diamond-poset.ts";
import {
  assertNoPreferenceMatrixWeights,
  computeHierarchyParetoFrontier,
  computeTelosTrajectory,
  evaluateHoVCandidate,
  rankByHierarchyOfValues,
  type CoreFeasibilityFlags,
} from "./hierarchy-of-values-order.ts";

const ALL_FEASIBLE: CoreFeasibilityFlags = {
  identity: true,
  nonContradiction: true,
  excludedMiddle: true,
  semanticIntegrity: true,
  lcdDataIntegrity: true,
  noSimulations: true,
  gates: { C1: true, C2: true, C10: true },
};

test("Fail-closed dT/dR = null when unmeasured, rejects dR <= 0, and bans preference-matrix weights", () => {
  assert.equal(computeTelosTrajectory(null, 10n), null);
  assert.equal(computeTelosTrajectory(5n, null), null);
  assert.equal(computeTelosTrajectory(undefined, undefined), null);
  assert.throws(() => computeTelosTrajectory(5n, 0n), /strictly positive/);
  assert.throws(() => computeTelosTrajectory(5n, -2n), /strictly positive/);
  assert.equal(ratEq(computeTelosTrajectory(6n, 8n)!, rat(3, 4)), true);
  assert.equal(ratEq(computeTelosTrajectory(1.5, 2)!, rat(3, 4)), true);
  assert.throws(
    () => evaluateHoVCandidate({ id: "neg-burden", feasibility: ALL_FEASIBLE, burdenPenalty: -1 }),
    /non-negative/,
  );
  assert.throws(
    () => evaluateHoVCandidate({ id: "neg-overhead", feasibility: ALL_FEASIBLE, operationalOverhead: -0.5 }),
    /non-negative/,
  );

  const unmeasured = evaluateHoVCandidate({
    id: "cand-open",
    feasibility: ALL_FEASIBLE,
  });
  assert.equal(unmeasured.dTdR, null);
  assert.equal(unmeasured.eligibleForMeasuredPromotion, false);

  assert.doesNotThrow(() => assertNoPreferenceMatrixWeights(undefined));
  assert.throws(
    () => assertNoPreferenceMatrixWeights([30, 25, 15, 15, 10, 5]),
    /preference-matrix weights are forbidden/,
  );
});

test("Hard boolean feasibility cone strictly precedes any secondary score and preserves exact failedGates residual", () => {
  const ranked = rankByHierarchyOfValues([
    {
      id: "infeasible-huge-score",
      feasibility: { ...ALL_FEASIBLE, noSimulations: false, gates: { C1: true, C4: false } },
      dT: 10000n,
      dR: 1n,
      capacityMovement: 9999n,
    },
    {
      id: "feasible-modest",
      feasibility: ALL_FEASIBLE,
      dT: 1n,
      dR: 10n,
      capacityMovement: 1n,
    },
  ]);

  assert.equal(ranked[0].id, "feasible-modest");
  assert.equal(ranked[1].id, "infeasible-huge-score");
  assert.equal(ranked[1].feasible, false);
  assert.deepEqual(ranked[1].failedGates, ["rule05.no_simulations", "gate.C4"]);
});

test("Lexicographic Hierarchy-of-Values ordering enforces dT/dR > OPEN(null) > negative harm and dual-leg RTH floor", () => {
  const ranked = rankByHierarchyOfValues([
    // Negative dT/dR (proven regression) ranks below OPEN hold
    {
      id: "harmful-regression",
      feasibility: ALL_FEASIBLE,
      dT: -1n,
      dR: 2n,
      rthCompetence: 10n,
      rthDominanceWall: 10n,
    },
    // Unmeasured dT/dR (null) fails closed below positive measured dT/dR, above negative regression
    {
      id: "unmeasured-open",
      feasibility: ALL_FEASIBLE,
      dT: null,
      dR: null,
      rthCompetence: 100n,
      rthDominanceWall: 100n,
    },
    // Same dT/dR = 1/2, unbalanced RTH legs (competence=9, dominanceWall=1 -> floor=1)
    {
      id: "single-leg-fragile",
      feasibility: ALL_FEASIBLE,
      dT: 1n,
      dR: 2n,
      rthCompetence: 9n,
      rthDominanceWall: 1n,
      burdenPenalty: 5n,
    },
    // Same dT/dR = 1/2, balanced dual-leg RTH (competence=4, dominanceWall=4 -> floor=4)
    {
      id: "dual-leg-rth",
      feasibility: ALL_FEASIBLE,
      dT: 1n,
      dR: 2n,
      rthCompetence: 4n,
      rthDominanceWall: 4n,
      burdenPenalty: 5n,
    },
  ]);

  assert.deepEqual(
    ranked.map((r) => r.id),
    ["dual-leg-rth", "single-leg-fragile", "unmeasured-open", "harmful-regression"],
  );
  assert.equal(ranked[0].eligibleForMeasuredPromotion, true);
  assert.equal(ranked[2].eligibleForMeasuredPromotion, false);
  assert.equal(ranked[3].eligibleForMeasuredPromotion, false);
});

test("Exact-Rational Pareto frontier preserves trade-offs, resolves sub-float64 differences, and fails closed on null", () => {
  const hugeDenA = 10n ** 30n;
  const hugeDenB = 10n ** 30n + 1n;
  // In IEEE-754 float64, 1/10^30 === 1/(10^30 + 1), but in ExactRational hugeDenA < hugeDenB => 1/hugeDenA > 1/hugeDenB!

  const res = computeHierarchyParetoFrontier([
    // A: strictly dominates A_sub at 10^-30 precision
    {
      id: "A",
      feasibility: ALL_FEASIBLE,
      dTdR: rat(1n, hugeDenA),
      capacityMovement: rat(5, 1),
      burdenPenalty: rat(2, 1),
    },
    {
      id: "A_sub",
      feasibility: ALL_FEASIBLE,
      dTdR: rat(1n, hugeDenB),
      capacityMovement: rat(5, 1),
      burdenPenalty: rat(2, 1),
    },
    // B: lower dT/dR than A, but strictly lower burdenPenalty (1 < 2) -> non-dominated trade-off on Pareto frontier!
    {
      id: "B_low_burden",
      feasibility: ALL_FEASIBLE,
      dTdR: rat(1n, hugeDenB * 2n),
      capacityMovement: rat(5, 1),
      burdenPenalty: rat(1, 1),
    },
    // C_open: higher capacityMovement (10 > 5), lower burden (1), BUT unmeasured dT/dR = null ->
    // cannot dominate A or B_low_burden (because dT/dR is null!) and is not dominated by them (since capacityMovement 10 > 5)
    {
      id: "C_open",
      feasibility: ALL_FEASIBLE,
      dTdR: null,
      capacityMovement: rat(10, 1),
      burdenPenalty: rat(1, 1),
    },
    // D_infeasible: excluded by identity violation
    {
      id: "D_infeasible",
      feasibility: { ...ALL_FEASIBLE, identity: false },
      dTdR: rat(100, 1),
      capacityMovement: rat(100, 1),
      burdenPenalty: rat(0, 1),
    },
  ]);

  assert.deepEqual(
    res.frontier.map((c) => c.id),
    ["A", "B_low_burden", "C_open"],
  );
  assert.equal(res.dominated.length, 1);
  assert.equal(res.dominated[0].candidate.id, "A_sub");
  assert.deepEqual(res.dominated[0].dominatedBy, ["A"]);
  assert.deepEqual(
    res.infeasible.map((c) => c.id),
    ["D_infeasible"],
  );
  assert.deepEqual(res.unmeasuredTelosIds, ["C_open"]);

  // Asymmetric extraCriteria fail-closed check: candidate omitting an extra axis measured on B cannot dominate B
  const asym = computeHierarchyParetoFrontier([
    {
      id: "A_omits_vram",
      feasibility: ALL_FEASIBLE,
      dT: 2n,
      dR: 1n,
      extraCriteria: [],
    },
    {
      id: "B_measures_vram",
      feasibility: ALL_FEASIBLE,
      dT: 1n,
      dR: 1n,
      extraCriteria: [{ axis: "vram_gib", direction: "min", value: rat(4, 1) }],
    },
  ]);
  assert.deepEqual(
    asym.frontier.map((c) => c.id),
    ["A_omits_vram", "B_measures_vram"],
  );
  assert.equal(asym.dominated.length, 0);
});
