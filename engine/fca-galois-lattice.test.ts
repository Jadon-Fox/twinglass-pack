import assert from "node:assert/strict";
import test from "node:test";
import {
  FORBIDDEN_COMPOSITE_61BIT,
  FormalContext,
  P6_REGIMES,
  VERIFIED_61BIT_PRIMES,
  applyDimensionMorphism,
  assertVerifiedPrimes,
  bareissRankAndKernel,
  bipolarClosure,
  classifyBipolarP6,
  computeTemplateSubtractedQuotient,
  dimFromUnit,
  extractBipolarMus,
  isDeterministicPrime64,
  maskFromIndices,
  psdHadamardMultiPrimeRank,
  quickXplain,
  unconditionalQRankAndNullspace,
  unitJoin,
  verifyIntegerNullspaceBasis,
  type BipolarTheory,
  type TaggedBipolarAssertion,
} from "./fca-galois-lattice.ts";

// Attribute indices for geometric P6 tests:
// 0: figure, 1: polygon, 2: four_sides, 3: right_angles, 4: equal_sides,
// 5: unit_side_length, 6: curved_boundary, 7: three_sides
const GEOM_THEORY: BipolarTheory = {
  hornRules: [
    // polygon => figure
    { antecedentMask: maskFromIndices([1]), consequentBit: 0 },
    // four_sides => polygon
    { antecedentMask: maskFromIndices([2]), consequentBit: 1 },
    // three_sides => polygon
    { antecedentMask: maskFromIndices([7]), consequentBit: 1 },
  ],
  exclusions: [
    // polygon _|_ curved_boundary
    { conflictMask: maskFromIndices([1, 6]) },
    // four_sides _|_ three_sides
    { conflictMask: maskFromIndices([2, 7]) },
  ],
};

test("Bipolar Horn + Contrapositive closure propagates positive entailments, unit contrapositives, and 0x07 OPEN zero-force quarantine", () => {
  // Affirming four_sides (2) entails polygon (1) -> figure (0), and excludes curved_boundary (6) + three_sides (7)
  const closed = bipolarClosure(
    { posMask: maskFromIndices([2]), negMask: 0n, openMask: maskFromIndices([4]) },
    GEOM_THEORY,
  );
  assert.equal(closed.isConsistent, true);
  assert.equal(closed.posMask, maskFromIndices([0, 1, 2]));
  assert.equal(closed.negMask, maskFromIndices([6, 7]));
  // Bit 4 (equal_sides) remains strictly OPEN and does not trigger any positive or negative force
  assert.equal(closed.effectiveOpenMask, maskFromIndices([4]));

  // Contrapositive: negating figure (0) forces negating polygon (1), four_sides (2), and three_sides (7)
  const contra = bipolarClosure(
    { posMask: 0n, negMask: maskFromIndices([0]), openMask: maskFromIndices([2]) },
    GEOM_THEORY,
  );
  assert.equal(contra.isConsistent, true);
  assert.equal(contra.negMask, maskFromIndices([0, 1, 2, 7]));
  // Once bit 2 is deductively negated, it is removed from effectiveOpenMask while preserved in declaredOpenMask
  assert.equal(contra.declaredOpenMask, maskFromIndices([2]));
  assert.equal(contra.effectiveOpenMask, 0n);

  // Pure OPEN bit exerts zero force (neither affirms polygon nor negates curved_boundary)
  const openOnly = bipolarClosure(
    { posMask: 0n, negMask: 0n, openMask: maskFromIndices([2, 6]) },
    GEOM_THEORY,
  );
  assert.equal(openOnly.isConsistent, true);
  assert.equal(openOnly.posMask, 0n);
  assert.equal(openOnly.negMask, 0n);
  assert.equal(openOnly.effectiveOpenMask, maskFromIndices([2, 6]));
});

test("Bipolar P6 classifies all 5 regimes exhaustively and protects Progressive Partial Definitions", () => {
  assert.equal(P6_REGIMES.length, 5);

  // Locked `square`: four_sides (2), right_angles (3), equal_sides (4)
  // Closure automatically adds figure (0), polygon (1) and negates curved_boundary (6), three_sides (7)
  const lockedSquare = {
    posMask: maskFromIndices([2, 3, 4]),
    negMask: 0n,
    openMask: 0n,
  };

  // 1. EXACT_LOCK: logically equivalent presentation (figure + four_sides + right_angles + equal_sides)
  const exact = classifyBipolarP6(
    lockedSquare,
    { posMask: maskFromIndices([0, 2, 3, 4]), negMask: 0n, openMask: 0n },
    GEOM_THEORY,
  );
  assert.equal(exact.regime, "EXACT_LOCK");

  // 2. SPECIALIZATION: unit square adds unit_side_length (5) while keeping all square constraints
  const spec = classifyBipolarP6(
    lockedSquare,
    { posMask: maskFromIndices([2, 3, 4, 5]), negMask: 0n, openMask: 0n },
    GEOM_THEORY,
  );
  assert.equal(spec.regime, "SPECIALIZATION");

  // 3. PROGRESSIVE_SCAFFOLD_OPEN: Jadon's Wave-3.2 partial definition ("a figure with right angles")
  const scaffold = classifyBipolarP6(
    lockedSquare,
    { posMask: maskFromIndices([0, 3]), negMask: 0n, openMask: maskFromIndices([2, 4]) },
    GEOM_THEORY,
  );
  assert.equal(scaffold.regime, "PROGRESSIVE_SCAFFOLD_OPEN");

  // 4. GOALPOST_OR_SILENT_RENAME: drops equal_sides (4) while adding foreign unit_side_length (5), or vacuous empty drop
  const goalpost = classifyBipolarP6(
    lockedSquare,
    { posMask: maskFromIndices([2, 3, 5]), negMask: 0n, openMask: 0n },
    GEOM_THEORY,
  );
  assert.equal(goalpost.regime, "GOALPOST_OR_SILENT_RENAME");

  const vacuousErase = classifyBipolarP6(
    lockedSquare,
    { posMask: 0n, negMask: 0n, openMask: 0n },
    GEOM_THEORY,
  );
  assert.equal(vacuousErase.regime, "GOALPOST_OR_SILENT_RENAME");

  // Closed-world silent drop of required positive attributes without OPEN guard -> GOALPOST_OR_SILENT_RENAME
  const closedWorldDrop = classifyBipolarP6(
    lockedSquare,
    { posMask: maskFromIndices([0, 3]), negMask: 0n, openMask: 0n },
    GEOM_THEORY,
  );
  assert.equal(closedWorldDrop.regime, "GOALPOST_OR_SILENT_RENAME");

  // Ungrounded pure-OPEN state with zero locked positive/negative anchors -> GOALPOST_OR_SILENT_RENAME
  const ungroundedOpen = classifyBipolarP6(
    lockedSquare,
    { posMask: 0n, negMask: 0n, openMask: maskFromIndices([2, 3, 4]) },
    GEOM_THEORY,
  );
  assert.equal(ungroundedOpen.regime, "GOALPOST_OR_SILENT_RENAME");

  // 5. INVERSION_OR_CONTRADICTION: affirms curved_boundary (6) or three_sides (7) or negates right_angles (3)
  const invCircle = classifyBipolarP6(
    lockedSquare,
    { posMask: maskFromIndices([0, 6]), negMask: 0n, openMask: 0n },
    GEOM_THEORY,
  );
  assert.equal(invCircle.regime, "INVERSION_OR_CONTRADICTION");

  const invNeg = classifyBipolarP6(
    lockedSquare,
    { posMask: maskFromIndices([2, 4]), negMask: maskFromIndices([3]), openMask: 0n },
    GEOM_THEORY,
  );
  assert.equal(invNeg.regime, "INVERSION_OR_CONTRADICTION");
});

test("FCA Join-Extent Gap detects False Dichotomy (F_FD) while protecting proper bivalent Excluded Middle (F_EM)", () => {
  // Objects: 0:square, 1:rectangle, 2:triangle, 3:pentagon
  // Attributes: 0:polygon, 1:four_sides, 2:equal_sides, 3:three_sides, 4:not_four_sides
  const ctx = new FormalContext({
    objects: ["square", "rectangle", "triangle", "pentagon"],
    attributes: ["polygon", "four_sides", "equal_sides", "three_sides", "not_four_sides"],
    incidence: [
      [0, 1, 2], // square
      [0, 1], // rectangle
      [0, 3, 4], // triangle
      [0, 4], // pentagon
    ],
  });

  // Contraries presented as exhaustive: "every polygon is either a square or a triangle"
  const cSquare = ctx.conceptFromAttributes(maskFromIndices([0, 1, 2]));
  const cTriangle = ctx.conceptFromAttributes(maskFromIndices([0, 3]));
  const fd = ctx.analyzeJoinExtentGap(cSquare, cTriangle);
  assert.equal(fd.isFalseDichotomy, true);
  assert.equal(fd.isProperExcludedMiddle, false);
  assert.deepEqual(fd.gapObjects, ["rectangle", "pentagon"]);

  // Proper bivalent Excluded Middle: "every polygon has four_sides or not_four_sides"
  const cFour = ctx.conceptFromAttributes(maskFromIndices([0, 1]));
  const cNotFour = ctx.conceptFromAttributes(maskFromIndices([0, 4]));
  const em = ctx.analyzeJoinExtentGap(cFour, cNotFour);
  assert.equal(em.isFalseDichotomy, false);
  assert.equal(em.isProperExcludedMiddle, true);
  assert.deepEqual(em.gapObjects, []);

  // Degenerate empty-branch split [A(P), empty] must NOT be marked proper bivalent Excluded Middle
  const cAllPolygons = ctx.conceptFromAttributes(maskFromIndices([0]));
  const cImpossible = ctx.conceptFromAttributes(maskFromIndices([1, 3]));
  const degenerate = ctx.analyzeJoinExtentGap(cAllPolygons, cImpossible, cAllPolygons);
  assert.equal(degenerate.isFalseDichotomy, false);
  assert.equal(degenerate.isProperExcludedMiddle, false);
});

test("QuickXplain extracts exact Minimal Unsatisfiable Subsets (MUS) and returns null when satisfiable", () => {
  // Satisfiable set -> null
  const sat = quickXplain([1, 2], [3, 4], (s) => s.includes(99));
  assert.equal(sat, null);

  // Background already unsatisfiable -> throws
  assert.throws(
    () => quickXplain([99], [1, 2], (s) => s.includes(99)),
    /background constraints are already unsatisfiable/,
  );

  // Bipolar MUS extraction over GEOM_THEORY:
  // Background locks polygon (1). Candidates assert right_angles (3), equal_sides (4), four_sides (2), curved_boundary (6), three_sides (7).
  // Under background={polygon}, {curved_boundary} alone clashes with polygon!
  // If background={}, minimal clash in priority order is {four_sides, three_sides} or {four_sides, curved_boundary}.
  const candidates = [
    { id: "c_right", posMask: maskFromIndices([3]) },
    { id: "c_four", posMask: maskFromIndices([2]) },
    { id: "c_equal", posMask: maskFromIndices([4]) },
    { id: "c_curved", posMask: maskFromIndices([6]) },
    { id: "c_three", posMask: maskFromIndices([7]) },
  ];

  const mus = extractBipolarMus([], candidates, GEOM_THEORY);
  assert.ok(mus !== null);
  assert.deepEqual(
    mus.map((x) => x.id),
    ["c_four", "c_curved"],
  );

  // Verify minimality: dropping either element restores consistency
  for (let i = 0; i < mus.length; i += 1) {
    const sub: TaggedBipolarAssertion[] = mus.filter((_, idx) => idx !== i);
    assert.equal(extractBipolarMus([], sub, GEOM_THEORY), null);
  }
});

test("Morphism-aware unit-join enforces dim(f(a)) = dim(a) + deltaDim(f) and rejects incompatible raw joins", () => {
  const pl = { name: "P_L", dim: dimFromUnit("productive-hierarchy") };
  const tTail = { name: "T_tail", dim: dimFromUnit("tail-mass") };

  // Raw join fails
  const raw = unitJoin(pl, tTail);
  assert.equal(raw.comparable, false);
  assert.equal(raw.joinedDim, null);

  // Lawful morphism f mapping tail-mass -> dimensionless concentration ratio, paired with another ratio
  const normalizeMorphism = {
    id: "norm_ratio",
    requiredSourceDim: dimFromUnit("tail-mass"),
    deltaDim: { "tail-mass": -1n, "concentration-ratio": 1n },
  };
  const ratioRef = { name: "F_ratio", dim: dimFromUnit("concentration-ratio") };
  const morphed = unitJoin(tTail, ratioRef, { morphismA: normalizeMorphism });
  assert.equal(morphed.comparable, true);
  assert.deepEqual(morphed.joinedDim, { "concentration-ratio": 1n });

  // Domain mismatch throws fail-closed
  assert.throws(() => applyDimensionMorphism(pl, normalizeMorphism), /domain mismatch/);
});

test("Verified 61-bit primes pass Miller-Rabin and composite 2^61 - 21 is explicitly rejected", () => {
  assert.equal(VERIFIED_61BIT_PRIMES.length, 3);
  for (const p of VERIFIED_61BIT_PRIMES) {
    assert.equal(isDeterministicPrime64(p), true, `Expected ${p} to be prime`);
  }
  assert.equal(isDeterministicPrime64(FORBIDDEN_COMPOSITE_61BIT), false);
  assert.throws(
    () => assertVerifiedPrimes([VERIFIED_61BIT_PRIMES[0], FORBIDDEN_COMPOSITE_61BIT]),
    /Composite or unverified modulus rejected/,
  );
  assert.throws(
    () => psdHadamardMultiPrimeRank([[1n, 0n], [0n, 1n]], { primes: [FORBIDDEN_COMPOSITE_61BIT] }),
    /Composite or unverified modulus rejected/,
  );
});

test("BigInt Bareiss (m <= 64) and PSD-Hadamard multi-prime (m > 64) certify exact Q-rank and integer ker G basis", () => {
  // Small rank-deficient matrix with nontrivial rational dependencies (m = 5 <= 64)
  const M = [
    [2n, 4n, 1n, 5n, 3n],
    [1n, 2n, 3n, 4n, 4n],
    [3n, 6n, 4n, 9n, 7n], // row0 + row1
    [5n, 10n, 5n, 14n, 10n], // 2*row0 + row1
  ];
  const small = unconditionalQRankAndNullspace(M);
  assert.equal(small.method, "BAREISS_EXACT_BIGINT");
  assert.equal(small.rank, 2);
  assert.equal(small.nullity, 3);
  assert.equal(small.kernelBasis.length, 3);
  assert.equal(verifyIntegerNullspaceBasis(M, small.kernelBasis), true);

  // Large PSD Gram matrix with m = 72 > 64 generated from 20 independent columns + 52 integer combinations
  const d = 24;
  const indep = 20;
  const m = 72;
  const B: bigint[][] = Array.from({ length: d }, () => new Array<bigint>(m).fill(0n));
  for (let j = 0; j < indep; j += 1) {
    B[j][j] = 1n;
    B[(j + 3) % d][j] += 1n;
  }
  for (let j = indep; j < m; j += 1) {
    const a = j % indep;
    const b = (j * 7 + 3) % indep;
    for (let i = 0; i < d; i += 1) {
      B[i][j] = 2n * B[i][a] - B[i][b];
    }
  }
  const G: bigint[][] = Array.from({ length: m }, (_, i) =>
    Array.from({ length: m }, (__, j) => {
      let s = 0n;
      for (let r = 0; r < d; r += 1) s += B[r][i] * B[r][j];
      return s;
    }),
  );

  const large = unconditionalQRankAndNullspace(G, { isPsdGram: true, bareissMaxCols: 64 });
  const exactRef = bareissRankAndKernel(G);
  assert.equal(large.method, "MULTI_PRIME_TWO_SIDED_CERTIFIED");
  assert.equal(large.hadamardCertified, true);
  assert.equal(large.nullVectorCertified, true);
  assert.equal(large.rank, indep);
  assert.equal(large.rank, exactRef.rank);
  assert.equal(large.nullity, m - indep);
  assert.equal(verifyIntegerNullspaceBasis(G, large.kernelBasis), true);

  // >183-bit rational nullvector at m = 65 > 64 triggers automatic BAREISS_FALLBACK_EXACT certification
  const illCond: bigint[][] = [];
  for (let i = 0; i < 64; i += 1) {
    const row = new Array<bigint>(65).fill(0n);
    row[i] = 1n;
    row[i + 1] = -7n;
    illCond.push(row);
  }
  const fallback = unconditionalQRankAndNullspace(illCond, { bareissMaxCols: 64 });
  assert.equal(fallback.method, "BAREISS_FALLBACK_EXACT");
  assert.equal(fallback.rank, 64);
  assert.equal(fallback.nullity, 1);
  assert.equal(fallback.nullVectorCertified, true);
  assert.equal(verifyIntegerNullspaceBasis(illCond, fallback.kernelBasis), true);

  // Anomalous dividing first prime selects majority maximum-prime-product pivot group and jagged rows throw
  const MAnom = [
    [101n, 1n, 500n],
    [0n, 1n, 7n],
  ];
  const mpAnom = psdHadamardMultiPrimeRank(MAnom, { primes: [101n, 1000003n, 1000033n] });
  assert.equal(mpAnom.nullVectorCertified, true);
  assert.deepEqual(mpAnom.pivotCols, [0, 1]);
  assert.equal(verifyIntegerNullspaceBasis(MAnom, mpAnom.kernelBasis), true);
  assert.throws(
    () => psdHadamardMultiPrimeRank([[1n, 2n], [3n]]),
    /uniform column length/,
  );
});

test("Template-Null Subtraction rank(G(A \\ T0)) isolates retrieved-frame echo and preserves 0x07 OPEN guards", () => {
  const template = ["mve:omega_skeleton", "mve:energy_slot", "mve:judgment_slot"];
  const states = [
    // Pure template echo: collapses to 0 after subtracting T0
    { id: "echo_1", features: ["mve:omega_skeleton", "mve:energy_slot"] },
    // Two distinct genuine non-template states
    { id: "llmve_tau", features: ["mve:omega_skeleton", "s79:kv_in_tau", "s27:overhead_ne_friction"] },
    { id: "llmve_tau_dup", features: ["mve:energy_slot", "s79:kv_in_tau", "s27:overhead_ne_friction"] },
    // Same resolved features as llmve_tau, PLUS an unresolved 0x07 OPEN slot -> must NOT collapse!
    {
      id: "llmve_tau_with_open",
      features: ["mve:omega_skeleton", "s79:kv_in_tau", "s27:overhead_ne_friction"],
      openSlots: ["open:layer_decomposition"],
    },
  ];

  const q = computeTemplateSubtractedQuotient(states, template);
  assert.equal(q.rawRank, 4);
  // After subtracting T0:
  // - echo_1 -> zero vector (rank 0, flagged as template echo)
  // - llmve_tau and llmve_tau_dup -> identical non-template row (contribute 1 rank, 1 nullity)
  // - llmve_tau_with_open -> protected by private OPEN proof-guard column (contributes +1 rank!)
  assert.equal(q.templateSubtractedRank, 2);
  assert.equal(q.nullity, 2);
  assert.deepEqual(q.templateEchoStateIds, ["echo_1"]);
  assert.equal(q.independentStateIds.includes("llmve_tau_with_open"), true);
  assert.equal(verifyIntegerNullspaceBasis(q.gramMatrix, q.kernelBasis), true);
});

test("Upgraded integrity-agent and lcd-lens generalize beyond P_L, close implications, and purge retired strings", async () => {
  const { readFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  const { judgeUse } = await import("./integrity-agent.ts");
  const { lcdLens } = await import("./lcd-lens.ts");

  // 1. judgeUse catches inversions, contradictions, and vague thirds on non-P_L locks (`C_d`, `Tau`, `Track W`)
  const cdLock = {
    term: "C_d",
    def: "Parameter inflation / debasement without matching productive causal value. Never KV competition. Never Operational Overhead.",
  };
  const cdInversion = judgeUse(cdLock, "Here C_d measures KV competition in the attention cache.");
  assert.equal(cdInversion.action, "redirect");
  assert.equal(cdInversion.attack, "inversion");

  const cdContradiction = judgeUse(cdLock, "C_d is both parameter inflation and not parameter inflation.");
  assert.equal(cdContradiction.action, "redirect");
  assert.equal(cdContradiction.law, "non-contradiction");

  const cdVagueThird = judgeUse(cdLock, "C_d is something in between parameter inflation and overhead.");
  assert.equal(cdVagueThird.action, "redirect");
  assert.equal(cdVagueThird.law, "excluded-middle");

  // Multi-clause negations with articles, `neither ... nor`, `A and not B`, and matrix negation hold cleanly
  const { TRACK_W_GLOSSARY } = await import("./integrity-agent.ts");
  assert.equal(
    judgeUse(TRACK_W_GLOSSARY[1], "P_L is Productive Hierarchy, not an erank or singular-value proxy.").action,
    "hold",
  );
  assert.equal(
    judgeUse(cdLock, "C_d is parameter inflation, neither Operational Overhead nor KV competition.").action,
    "hold",
  );
  assert.equal(
    judgeUse(cdLock, "C_d is parameter inflation and not KV competition.").action,
    "hold",
  );
  assert.equal(
    judgeUse(cdLock, "It is false that C_d is KV competition.").action,
    "hold",
  );

  // Closed-world `:=` definition silently dropping required attributes redirects as GOALPOST_OR_SILENT_RENAME
  const squareLock = {
    term: "Square",
    def: "Polygon with four sides, right angles, and equal sides.",
    requiredAttributes: ["polygon", "four sides", "right angles", "equal sides"],
  };
  const squareDilution = judgeUse(squareLock, "Square := polygon");
  assert.equal(squareDilution.action, "redirect");
  assert.equal(squareDilution.p6Regime, "GOALPOST_OR_SILENT_RENAME");

  // 2. lcdLens computes implication-closed cl(collection) cap cl(demand)
  const fnSpecific = {
    id: "exact-svd-spectrum",
    does: "Collects full singular-value spectrum of attn.o.",
    implies: ["weight-geometry-snapshot"],
  };
  const fnGeneral = {
    id: "weight-geometry-snapshot",
    does: "Weight geometry snapshot.",
  };
  const closedVerdict = lcdLens(
    {
      id: "svd-run",
      collection: [fnSpecific],
      claimed: [fnSpecific],
    },
    {
      charge: "Need weight geometry snapshot",
      need: [fnGeneral],
    },
  );
  assert.deepEqual(
    closedVerdict.meet.map((f) => f.id),
    ["weight-geometry-snapshot"],
  );
  assert.equal(closedVerdict.exclusive, false);

  // 3. Verify retired strings are completely purged from upgraded engine sources
  const dir = new URL(".", import.meta.url).pathname;
  for (const file of ["integrity-agent.ts", "lcd-lens.ts", "diamond3d.ts", "presuppositional-rag.ts"]) {
    const src = readFileSync(join(dir, file), "utf8");
    assert.doesNotMatch(src, /path capacity/i, `${file} still contains "path capacity"`);
    assert.doesNotMatch(src, /Hold, find, let fail/i, `${file} still contains "Hold, find, let fail"`);
  }
  const ragSrc = readFileSync(join(dir, "presuppositional-rag.ts"), "utf8");
  assert.doesNotMatch(ragSrc, /0\.92/, "presuppositional-rag.ts still contains 0.92");
  assert.doesNotMatch(ragSrc, /"ANALOGY"/, "presuppositional-rag.ts still contains ANALOGY");
  assert.doesNotMatch(ragSrc, /sycophancy/i, "presuppositional-rag.ts still contains sycophancy");
  assert.doesNotMatch(ragSrc, /interactive.*simulation/i, "presuppositional-rag.ts still contains interactive simulation");
  assert.doesNotMatch(ragSrc, /BLUEBRAIN|Blue Brain/i, "presuppositional-rag.ts still contains Blue-Brain default");
});
