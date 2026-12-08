/**
 * Pillar I — Bipolar P6 Formal Concept Analysis (FCA) Galois Lattice,
 * Monotone QuickXplain MUS Extraction, Morphism-Aware Dimensional Unit-Join,
 * and Unconditional Q-Rank / Nullspace Quotienting (V / ker G).
 *
 * Zero external dependencies; compatible with `node --experimental-strip-types`.
 * Strictly separated from `lcd-lens.ts` so the outside integrity monitor preserves
 * its two-object dual cap (Semantic Integrity + LCD).
 */

export const P6_REGIMES = [
  "EXACT_LOCK",
  "SPECIALIZATION",
  "PROGRESSIVE_SCAFFOLD_OPEN",
  "GOALPOST_OR_SILENT_RENAME",
  "INVERSION_OR_CONTRADICTION",
] as const;

export type P6Regime = (typeof P6_REGIMES)[number];

export type BipolarState = {
  posMask: bigint;
  negMask: bigint;
  openMask: bigint;
};

export type HornRule = {
  /** Bitmask of required positive antecedents A in (A => c). */
  antecedentMask: bigint;
  /** Consequent attribute index c >= 0 in (A => c). */
  consequentBit: number;
};

export type NegativeClause = {
  /** Bitmask C of mutually incompatible attributes: (/\_{a in C} a) => false. */
  conflictMask: bigint;
};

export type BipolarTheory = {
  hornRules: readonly HornRule[];
  exclusions: readonly NegativeClause[];
};

export type ClosedBipolarState = {
  posMask: bigint;
  negMask: bigint;
  declaredOpenMask: bigint;
  effectiveOpenMask: bigint;
  contradictionMask: bigint;
  isConsistent: boolean;
};

export type BipolarP6Verdict = {
  regime: P6Regime;
  lockedClosed: ClosedBipolarState;
  usedClosed: ClosedBipolarState;
  clashMask: bigint;
  missingPosMask: bigint;
  missingNegMask: bigint;
  extraPosMask: bigint;
  extraNegMask: bigint;
};

/** Verified 61-bit primes for PSD-Hadamard multi-prime modular rank & CRT. */
export const VERIFIED_61BIT_PRIMES = [
  (1n << 61n) - 1n, // 2305843009213693951 (Mersenne prime M_61)
  (1n << 61n) - 31n, // 2305843009213693921
  (1n << 61n) - 45n, // 2305843009213693907
] as const;

/** Known composite 61-bit trap (2^61 - 21 = 3 * 19 * ...); explicitly barred. */
export const FORBIDDEN_COMPOSITE_61BIT = (1n << 61n) - 21n;

export function absBigInt(x: bigint): bigint {
  return x < 0n ? -x : x;
}

export function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y > 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function popcountBigInt(mask: bigint): number {
  if (mask < 0n) {
    throw new RangeError("popcountBigInt requires a non-negative bitmask");
  }
  let m = mask;
  let count = 0;
  while (m > 0n) {
    m &= m - 1n;
    count += 1;
  }
  return count;
}

export function maskFromIndices(indices: readonly number[]): bigint {
  let mask = 0n;
  for (const idx of indices) {
    if (!Number.isInteger(idx) || idx < 0) {
      throw new RangeError(`Bit index must be a non-negative integer, got ${idx}`);
    }
    mask |= 1n << BigInt(idx);
  }
  return mask;
}

export function indicesFromMask(mask: bigint): number[] {
  if (mask < 0n) {
    throw new RangeError("indicesFromMask requires a non-negative bitmask");
  }
  const out: number[] = [];
  let m = mask;
  let bit = 0;
  while (m > 0n) {
    if ((m & 1n) !== 0n) out.push(bit);
    m >>= 1n;
    bit += 1;
  }
  return out;
}

/**
 * Bipolar Horn + Contrapositive closure `(cl+(u), cl-(u))` over `(posMask, negMask, openMask)`.
 *
 * `openMask` (`0x07 OPEN` guard) exerts zero positive or negative inferential force:
 * unresolved bits never trigger Horn rules or contrapositive exclusions (`OPEN != false`).
 */
export function bipolarClosure(
  state: BipolarState,
  theory: BipolarTheory = { hornRules: [], exclusions: [] },
): ClosedBipolarState {
  if (state.posMask < 0n || state.negMask < 0n || state.openMask < 0n) {
    throw new RangeError("BipolarState masks must be non-negative BigInts");
  }

  let pos = state.posMask;
  let neg = state.negMask;
  const open = state.openMask;

  let changed = true;
  while (changed) {
    changed = false;

    for (const rule of theory.hornRules) {
      const cBit = 1n << BigInt(rule.consequentBit);
      const ant = rule.antecedentMask;

      // Forward Horn: A subseteq pos => c in pos
      if ((pos & ant) === ant && (pos & cBit) === 0n) {
        pos |= cBit;
        changed = true;
      }

      // Unit Contrapositive: c in neg and all-but-one antecedent in pos => remaining antecedent in neg
      if ((neg & cBit) !== 0n && ant !== 0n) {
        const rem = ant & ~pos;
        if (popcountBigInt(rem) === 1 && (neg & rem) === 0n) {
          neg |= rem;
          changed = true;
        } else if (rem === 0n && (pos & cBit) === 0n) {
          pos |= cBit;
          changed = true;
        }
      }
    }

    for (const ex of theory.exclusions) {
      const cMask = ex.conflictMask;
      if (cMask === 0n) continue;
      const rem = cMask & ~pos;
      if (popcountBigInt(rem) === 1 && (neg & rem) === 0n) {
        neg |= rem;
        changed = true;
      } else if (rem === 0n && (neg & cMask) !== cMask) {
        neg |= cMask;
        changed = true;
      }
    }
  }

  const contradictionMask = pos & neg;
  const effectiveOpenMask = open & ~(pos | neg);
  return {
    posMask: pos,
    negMask: neg,
    declaredOpenMask: open,
    effectiveOpenMask,
    contradictionMask,
    isConsistent: contradictionMask === 0n,
  };
}

/**
 * Exhaustive, mutually exclusive 5-regime Bipolar P6 classification comparing a
 * locked referential definition L against a candidate usage U under theory T.
 */
export function classifyBipolarP6(
  locked: BipolarState,
  used: BipolarState,
  theory: BipolarTheory = { hornRules: [], exclusions: [] },
): BipolarP6Verdict {
  const L = bipolarClosure(locked, theory);
  const U = bipolarClosure(used, theory);

  const clashMask =
    L.contradictionMask |
    U.contradictionMask |
    (U.posMask & L.negMask) |
    (U.negMask & L.posMask);

  const missingPosMask = L.posMask & ~U.posMask;
  const missingNegMask = L.negMask & ~U.negMask;
  const extraPosMask = U.posMask & ~L.posMask;
  const extraNegMask = U.negMask & ~L.negMask;

  if (clashMask !== 0n) {
    return {
      regime: "INVERSION_OR_CONTRADICTION",
      lockedClosed: L,
      usedClosed: U,
      clashMask,
      missingPosMask,
      missingNegMask,
      extraPosMask,
      extraNegMask,
    };
  }

  const hasMissing = (missingPosMask | missingNegMask) !== 0n;
  const hasExtra = (extraPosMask | extraNegMask) !== 0n;

  let regime: P6Regime;
  if (!hasMissing && !hasExtra) {
    regime = "EXACT_LOCK";
  } else if (!hasMissing && hasExtra) {
    regime = "SPECIALIZATION";
  } else if (hasMissing && !hasExtra) {
    const hasGroundedAnchor =
      ((U.posMask & L.posMask) | (U.negMask & L.negMask)) !== 0n;
    const completedUnderOpen = bipolarClosure(
      {
        posMask: U.posMask | (U.effectiveOpenMask & L.posMask),
        negMask: U.negMask | (U.effectiveOpenMask & L.negMask),
        openMask: 0n,
      },
      theory,
    );
    const openCoversMissing =
      completedUnderOpen.isConsistent &&
      (L.posMask & ~completedUnderOpen.posMask) === 0n &&
      (L.negMask & ~completedUnderOpen.negMask) === 0n;
    regime =
      hasGroundedAnchor && openCoversMissing
        ? "PROGRESSIVE_SCAFFOLD_OPEN"
        : "GOALPOST_OR_SILENT_RENAME";
  } else {
    regime = "GOALPOST_OR_SILENT_RENAME";
  }

  return {
    regime,
    lockedClosed: L,
    usedClosed: U,
    clashMask,
    missingPosMask,
    missingNegMask,
    extraPosMask,
    extraNegMask,
  };
}

export type FormalConcept = {
  extentMask: bigint;
  intentMask: bigint;
};

export type JoinExtentGapVerdict = {
  parentExtentMask: bigint;
  branch1ExtentMask: bigint;
  branch2ExtentMask: bigint;
  unionExtentMask: bigint;
  overlapExtentMask: bigint;
  gapExtentMask: bigint;
  gapObjectIndices: number[];
  gapObjects: string[];
  /** F_FD: false dichotomy iff |A(P) \ (A1 U A2)| > 0. */
  isFalseDichotomy: boolean;
  /** F_EM: proper bivalent Excluded Middle partition A1 sqcup A2 == A(P) (protected). */
  isProperExcludedMiddle: boolean;
};

/**
 * Finite Formal Context `(G, M, I)` with exact Galois connection `(.)'` and lattice meet/join.
 */
export class FormalContext {
  readonly objects: readonly string[];
  readonly attributes: readonly string[];
  readonly objectRows: readonly bigint[];
  readonly allObjectsMask: bigint;
  readonly allAttributesMask: bigint;

  constructor(opts: {
    objects: readonly string[];
    attributes: readonly string[];
    incidence: readonly (readonly number[] | bigint)[];
  }) {
    if (opts.incidence.length !== opts.objects.length) {
      throw new Error("FormalContext incidence row count must match objects.length");
    }
    this.objects = [...opts.objects];
    this.attributes = [...opts.attributes];
    this.allObjectsMask = (1n << BigInt(this.objects.length)) - 1n;
    this.allAttributesMask = (1n << BigInt(this.attributes.length)) - 1n;
    this.objectRows = opts.incidence.map((row) => {
      const mask = typeof row === "bigint" ? row : maskFromIndices(row);
      return mask & this.allAttributesMask;
    });
  }

  /** Object derivation A' = { m in M | forall g in A, (g, m) in I }. */
  primeObjects(extentMask: bigint): bigint {
    const ext = extentMask & this.allObjectsMask;
    let intent = this.allAttributesMask;
    for (let g = 0; g < this.objects.length; g += 1) {
      if ((ext & (1n << BigInt(g))) !== 0n) {
        intent &= this.objectRows[g];
      }
    }
    return intent;
  }

  /** Attribute derivation B' = { g in G | forall m in B, (g, m) in I }. */
  primeAttributes(intentMask: bigint): bigint {
    const intMask = intentMask & this.allAttributesMask;
    let extent = 0n;
    for (let g = 0; g < this.objects.length; g += 1) {
      if ((this.objectRows[g] & intMask) === intMask) {
        extent |= 1n << BigInt(g);
      }
    }
    return extent;
  }

  closeExtent(extentMask: bigint): bigint {
    return this.primeAttributes(this.primeObjects(extentMask));
  }

  closeIntent(intentMask: bigint): bigint {
    return this.primeObjects(this.primeAttributes(intentMask));
  }

  conceptFromObjects(extentMask: bigint): FormalConcept {
    const intentMask = this.primeObjects(extentMask);
    return {
      extentMask: this.primeAttributes(intentMask),
      intentMask,
    };
  }

  conceptFromAttributes(intentMask: bigint): FormalConcept {
    const extentMask = this.primeAttributes(intentMask);
    return {
      extentMask,
      intentMask: this.primeObjects(extentMask),
    };
  }

  meet(c1: FormalConcept, c2: FormalConcept): FormalConcept {
    const extentMask = c1.extentMask & c2.extentMask;
    return {
      extentMask,
      intentMask: this.primeObjects(extentMask),
    };
  }

  join(c1: FormalConcept, c2: FormalConcept): FormalConcept {
    const intentMask = c1.intentMask & c2.intentMask;
    return {
      extentMask: this.primeAttributes(intentMask),
      intentMask,
    };
  }

  /**
   * FCA Join-Extent Gap test:
   * Flags `F_FD` (False Dichotomy) iff `|A(P) \ (A1 U A2)| > 0`, where `P` is either
   * an explicit ambient parent concept or the FCA join `C1 v C2 = ((A1 U A2)'', B1 cap B2)`.
   * Protects proper bivalent Excluded Middle (`F_EM`: `A1 cap A2 == empty` and `A1 U A2 == A(P)`).
   */
  analyzeJoinExtentGap(
    branch1: FormalConcept,
    branch2: FormalConcept,
    ambientParent?: FormalConcept,
  ): JoinExtentGapVerdict {
    const c1 = this.conceptFromObjects(branch1.extentMask);
    const c2 = this.conceptFromObjects(branch2.extentMask);
    const parent = ambientParent
      ? this.conceptFromObjects(ambientParent.extentMask)
      : this.join(c1, c2);

    const a1 = c1.extentMask & parent.extentMask;
    const a2 = c2.extentMask & parent.extentMask;
    const unionExtentMask = a1 | a2;
    const overlapExtentMask = a1 & a2;
    const gapExtentMask = parent.extentMask & ~unionExtentMask;
    const gapObjectIndices = indicesFromMask(gapExtentMask);

    return {
      parentExtentMask: parent.extentMask,
      branch1ExtentMask: a1,
      branch2ExtentMask: a2,
      unionExtentMask,
      overlapExtentMask,
      gapExtentMask,
      gapObjectIndices,
      gapObjects: gapObjectIndices.map((idx) => this.objects[idx]),
      isFalseDichotomy: gapExtentMask !== 0n,
      isProperExcludedMiddle:
        gapExtentMask === 0n &&
        overlapExtentMask === 0n &&
        parent.extentMask !== 0n &&
        a1 !== 0n &&
        a2 !== 0n,
    };
  }
}

/**
 * Junker (AAAI 2004) Monotone `QuickXplain` Minimal Unsatisfiable Subset (MUS) extractor.
 *
 * Given consistent `background` (`isUnsat(background) === false`) and prioritized
 * `candidates` `C`, returns a minimal subset `M subseteq C` in priority order such that
 * `isUnsat(background U M) === true` and removing any element of `M` restores satisfiability.
 * Returns `null` if `background U candidates` is satisfiable.
 */
export function quickXplain<T>(
  background: readonly T[],
  candidates: readonly T[],
  isUnsat: (subset: readonly T[]) => boolean,
): T[] | null {
  if (!isUnsat([...background, ...candidates])) {
    return null;
  }
  if (isUnsat(background)) {
    throw new Error("QuickXplain precondition violated: background constraints are already unsatisfiable");
  }
  if (candidates.length === 0) {
    return [];
  }

  function qx(bg: readonly T[], delta: readonly T[], cands: readonly T[]): T[] {
    if (delta.length > 0 && isUnsat(bg)) {
      return [];
    }
    if (cands.length === 1) {
      return [cands[0]];
    }
    const mid = Math.floor(cands.length / 2);
    const c1 = cands.slice(0, mid);
    const c2 = cands.slice(mid);
    const delta2 = qx([...bg, ...c1], c1, c2);
    const delta1 = qx([...bg, ...delta2], delta2, c1);
    return [...delta1, ...delta2];
  }

  return qx(background, background, candidates);
}

export type TaggedBipolarAssertion = {
  id: string;
  posMask?: bigint;
  negMask?: bigint;
  openMask?: bigint;
};

/**
 * Extracts a minimal conflicting subset (MUS) of bipolar assertions under `theory`.
 */
export function extractBipolarMus(
  background: readonly TaggedBipolarAssertion[],
  candidates: readonly TaggedBipolarAssertion[],
  theory: BipolarTheory = { hornRules: [], exclusions: [] },
): TaggedBipolarAssertion[] | null {
  const isSetUnsat = (items: readonly TaggedBipolarAssertion[]): boolean => {
    let posMask = 0n;
    let negMask = 0n;
    let openMask = 0n;
    for (const item of items) {
      posMask |= item.posMask ?? 0n;
      negMask |= item.negMask ?? 0n;
      openMask |= item.openMask ?? 0n;
    }
    return !bipolarClosure({ posMask, negMask, openMask }, theory).isConsistent;
  };

  return quickXplain(background, candidates, isSetUnsat);
}

export type DimensionVector = Readonly<Record<string, bigint>>;

export type DimensionQuantity = {
  name: string;
  dim: DimensionVector;
};

export type DimensionMorphism = {
  id: string;
  /** Additive exponent shift: dim(f(a)) = dim(a) + deltaDim(f). */
  deltaDim: DimensionVector;
  /** Optional strict domain guard requiring dim(a) == requiredSourceDim. */
  requiredSourceDim?: DimensionVector;
};

export type UnitJoinVerdict = {
  comparable: boolean;
  effectiveDimA: DimensionVector;
  effectiveDimB: DimensionVector;
  joinedDim: DimensionVector | null;
  residualDelta: DimensionVector;
  explanation: string;
};

export function normalizeDimension(dim: Readonly<Record<string, bigint | number>>): DimensionVector {
  const entries = Object.entries(dim)
    .map(([k, v]) => [k.trim(), typeof v === "bigint" ? v : BigInt(v)] as const)
    .filter(([k, v]) => k.length > 0 && v !== 0n)
    .sort(([a], [b]) => a.localeCompare(b));
  const out: Record<string, bigint> = {};
  for (const [k, v] of entries) out[k] = v;
  return out;
}

export function dimFromUnit(unit: string): DimensionVector {
  const trimmed = unit.trim();
  if (!trimmed || trimmed === "1" || trimmed === "dimensionless") {
    return {};
  }
  return normalizeDimension({ [trimmed]: 1n });
}

export function addDimensions(a: DimensionVector, b: DimensionVector): DimensionVector {
  const acc: Record<string, bigint> = { ...a };
  for (const [k, v] of Object.entries(b)) {
    acc[k] = (acc[k] ?? 0n) + v;
  }
  return normalizeDimension(acc);
}

export function subtractDimensions(a: DimensionVector, b: DimensionVector): DimensionVector {
  const acc: Record<string, bigint> = { ...a };
  for (const [k, v] of Object.entries(b)) {
    acc[k] = (acc[k] ?? 0n) - v;
  }
  return normalizeDimension(acc);
}

export function dimensionsEqual(a: DimensionVector, b: DimensionVector): boolean {
  return Object.keys(subtractDimensions(a, b)).length === 0;
}

export function formatDimension(dim: DimensionVector): string {
  const keys = Object.keys(dim).sort();
  if (keys.length === 0) return "1";
  return keys.map((k) => (dim[k] === 1n ? k : `${k}^${dim[k]}`)).join(" * ");
}

/**
 * Applies a typed morphism `f` to quantity `q`: `dim(f(q)) = dim(q) + deltaDim(f)`.
 */
export function applyDimensionMorphism(
  q: DimensionQuantity,
  morphism: DimensionMorphism,
): DimensionQuantity {
  const normQ = normalizeDimension(q.dim);
  if (morphism.requiredSourceDim) {
    const req = normalizeDimension(morphism.requiredSourceDim);
    if (!dimensionsEqual(normQ, req)) {
      throw new Error(
        `Morphism ${morphism.id} domain mismatch: expected ${formatDimension(req)}, got ${formatDimension(normQ)}`,
      );
    }
  }
  return {
    name: `${morphism.id}(${q.name})`,
    dim: addDimensions(normQ, normalizeDimension(morphism.deltaDim)),
  };
}

/**
 * Morphism-aware dimensional `unit-join` (kept strictly outside `lcd-lens` to preserve
 * the 2-object SI + LCD monitor cap).
 */
export function unitJoin(
  a: DimensionQuantity,
  b: DimensionQuantity,
  opts?: {
    morphismA?: DimensionMorphism;
    morphismB?: DimensionMorphism;
  },
): UnitJoinVerdict {
  const effA = opts?.morphismA
    ? applyDimensionMorphism(a, opts.morphismA)
    : { name: a.name, dim: normalizeDimension(a.dim) };
  const effB = opts?.morphismB
    ? applyDimensionMorphism(b, opts.morphismB)
    : { name: b.name, dim: normalizeDimension(b.dim) };

  const residualDelta = subtractDimensions(effA.dim, effB.dim);
  const comparable = Object.keys(residualDelta).length === 0;

  return {
    comparable,
    effectiveDimA: effA.dim,
    effectiveDimB: effB.dim,
    joinedDim: comparable ? effA.dim : null,
    residualDelta,
    explanation: comparable
      ? `Join holds on dimension [${formatDimension(effA.dim)}] for ${effA.name} and ${effB.name}.`
      : `No join: ${effA.name} [${formatDimension(effA.dim)}] != ${effB.name} [${formatDimension(effB.dim)}] (delta: ${formatDimension(residualDelta)}).`,
  };
}

function modNorm(a: bigint, p: bigint): bigint {
  const r = a % p;
  return r < 0n ? r + p : r;
}

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  let b = modNorm(base, mod);
  let e = exp;
  while (e > 0n) {
    if ((e & 1n) === 1n) result = (result * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

function modInverse(a: bigint, prime: bigint): bigint {
  let t = 0n;
  let newT = 1n;
  let r = prime;
  let newR = modNorm(a, prime);
  while (newR !== 0n) {
    const q = r / newR;
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  if (r !== 1n) {
    throw new Error(`Value ${a} is not invertible modulo ${prime}`);
  }
  return t < 0n ? t + prime : t;
}

/**
 * Deterministic Miller-Rabin primality check (exact for all 0 <= n < 2^64,
 * and strong 12-base witness test above 2^64). Rejects composite `2^61 - 21`.
 */
export function isDeterministicPrime64(n: bigint): boolean {
  if (n < 2n) return false;
  const smallPrimes = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (const p of smallPrimes) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n;
  let s = 0n;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s += 1n;
  }
  for (const a of smallPrimes) {
    if (a >= n) continue;
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let r = 1n; r < s; r += 1n) {
      x = (x * x) % n;
      if (x === n - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}

export function assertVerifiedPrimes(primes: readonly bigint[]): void {
  if (primes.length === 0) {
    throw new Error("At least one verified prime modulus is required");
  }
  const seen = new Set<bigint>();
  for (const p of primes) {
    if (p === FORBIDDEN_COMPOSITE_61BIT || !isDeterministicPrime64(p)) {
      throw new Error(`Composite or unverified modulus rejected: ${p}`);
    }
    if (seen.has(p)) {
      throw new Error(`Duplicate prime modulus rejected: ${p}`);
    }
    seen.add(p);
  }
}

export function verifyIntegerNullspaceBasis(
  matrix: readonly (readonly bigint[])[],
  basis: readonly (readonly bigint[])[],
): boolean {
  for (const z of basis) {
    let allZero = true;
    for (const v of z) {
      if (v !== 0n) {
        allZero = false;
        break;
      }
    }
    if (allZero) return false;
    for (const row of matrix) {
      let dot = 0n;
      for (let j = 0; j < row.length; j += 1) {
        dot += row[j] * z[j];
      }
      if (dot !== 0n) return false;
    }
  }
  return true;
}

function primitiveNormalizeVector(vec: bigint[], anchorCol: number): bigint[] {
  let g = 0n;
  for (const v of vec) g = gcdBigInt(g, v);
  const out = g > 1n ? vec.map((v) => v / g) : [...vec];
  if (out[anchorCol] < 0n) {
    for (let j = 0; j < out.length; j += 1) out[j] = -out[j];
  }
  return out;
}

export type BareissResult = {
  rank: number;
  nullity: number;
  pivotCols: number[];
  determinantPivot: bigint;
  kernelBasis: bigint[][];
};

/**
 * Arbitrary-precision `BigInt` Fraction-Free Jordan-Bareiss Elimination over Q.
 * Exact for any integer matrix (primary path for `m <= 64`), returning exact Q-rank
 * and a verified primitive integer basis for `ker_Q(M)`.
 */
export function bareissRankAndKernel(
  matrix: readonly (readonly (bigint | number)[])[],
): BareissResult {
  const n = matrix.length;
  const m = n === 0 ? 0 : matrix[0].length;
  for (const row of matrix) {
    if (row.length !== m) {
      throw new Error("Matrix rows must have uniform column length");
    }
  }

  if (m === 0) {
    return { rank: 0, nullity: 0, pivotCols: [], determinantPivot: 1n, kernelBasis: [] };
  }
  if (n === 0) {
    const basis: bigint[][] = [];
    for (let j = 0; j < m; j += 1) {
      const e = new Array<bigint>(m).fill(0n);
      e[j] = 1n;
      basis.push(e);
    }
    return { rank: 0, nullity: m, pivotCols: [], determinantPivot: 1n, kernelBasis: basis };
  }

  const A: bigint[][] = matrix.map((row) =>
    row.map((v) => (typeof v === "bigint" ? v : BigInt(v))),
  );
  const pivotCols: number[] = [];
  let prevPivot = 1n;
  let r = 0;

  for (let col = 0; col < m && r < n; col += 1) {
    let piv = -1;
    for (let i = r; i < n; i += 1) {
      if (A[i][col] !== 0n) {
        piv = i;
        break;
      }
    }
    if (piv === -1) continue;

    if (piv !== r) {
      const tmp = A[r];
      A[r] = A[piv];
      A[piv] = tmp;
    }

    const curPivot = A[r][col];
    for (let i = 0; i < n; i += 1) {
      if (i === r) continue;
      const aic = A[i][col];
      for (let j = 0; j < m; j += 1) {
        const num = curPivot * A[i][j] - aic * A[r][j];
        if (num % prevPivot !== 0n) {
          throw new Error("Bareiss invariant failure: non-exact integer division");
        }
        A[i][j] = num / prevPivot;
      }
    }

    prevPivot = curPivot;
    pivotCols.push(col);
    r += 1;
  }

  const pivSet = new Set(pivotCols);
  const kernelBasis: bigint[][] = [];
  for (let col = 0; col < m; col += 1) {
    if (pivSet.has(col)) continue;
    const vec = new Array<bigint>(m).fill(0n);
    vec[col] = prevPivot;
    for (let t = 0; t < r; t += 1) {
      vec[pivotCols[t]] = -A[t][col];
    }
    kernelBasis.push(primitiveNormalizeVector(vec, col));
  }

  const bigintMatrix = matrix.map((row) =>
    row.map((v) => (typeof v === "bigint" ? v : BigInt(v))),
  );
  if (!verifyIntegerNullspaceBasis(bigintMatrix, kernelBasis)) {
    throw new Error("Bareiss postcondition failure: M * z != 0");
  }

  return {
    rank: r,
    nullity: m - r,
    pivotCols,
    determinantPivot: prevPivot,
    kernelBasis,
  };
}

type ModularRref = {
  prime: bigint;
  rank: number;
  pivotCols: number[];
  rref: bigint[][];
};

function modularGaussJordan(matrix: readonly (readonly bigint[])[], prime: bigint): ModularRref {
  const n = matrix.length;
  const m = n === 0 ? 0 : matrix[0].length;
  const A: bigint[][] = matrix.map((row) => row.map((v) => modNorm(v, prime)));
  const pivotCols: number[] = [];
  let r = 0;

  for (let col = 0; col < m && r < n; col += 1) {
    let piv = -1;
    for (let i = r; i < n; i += 1) {
      if (A[i][col] !== 0n) {
        piv = i;
        break;
      }
    }
    if (piv === -1) continue;
    if (piv !== r) {
      const tmp = A[r];
      A[r] = A[piv];
      A[piv] = tmp;
    }

    const inv = modInverse(A[r][col], prime);
    for (let j = col; j < m; j += 1) {
      A[r][j] = (A[r][j] * inv) % prime;
    }

    for (let i = 0; i < n; i += 1) {
      if (i === r || A[i][col] === 0n) continue;
      const factor = A[i][col];
      for (let j = col; j < m; j += 1) {
        A[i][j] = modNorm(A[i][j] - factor * A[r][j], prime);
      }
    }

    pivotCols.push(col);
    r += 1;
  }

  return { prime, rank: r, pivotCols, rref: A.slice(0, r) };
}

function crtCombine(residues: readonly bigint[], moduli: readonly bigint[]): { value: bigint; modulus: bigint } {
  let M = 1n;
  for (const m of moduli) M *= m;
  let sum = 0n;
  for (let i = 0; i < moduli.length; i += 1) {
    const mi = moduli[i];
    const Mi = M / mi;
    const inv = modInverse(Mi % mi, mi);
    sum = (sum + residues[i] * Mi * inv) % M;
  }
  return { value: modNorm(sum, M), modulus: M };
}

/**
 * Extended Euclidean rational reconstruction of `a mod M` into `num / den`
 * with `|num| <= bound` and `0 < den <= bound` where `2 * bound^2 < M`.
 */
function rationalReconstruct(a: bigint, M: bigint): { num: bigint; den: bigint } | null {
  let bound = 1n;
  // Integer isqrt(M / 2)
  let x = M >> 1n;
  if (x > 0n) {
    let y = 1n << BigInt((x.toString(2).length + 1) >> 1);
    while (y > x / y) {
      y = (y + x / y) >> 1n;
    }
    bound = y;
  }

  let r0 = M;
  let r1 = modNorm(a, M);
  let t0 = 0n;
  let t1 = 1n;

  while (r1 > bound) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [t0, t1] = [t1, t0 - q * t1];
  }

  if (t1 === 0n || absBigInt(t1) > bound) return null;
  if (gcdBigInt(r1, t1) !== 1n) return null;
  const num = t1 < 0n ? -r1 : r1;
  const den = absBigInt(t1);
  if (modNorm(num - a * den, M) !== 0n) return null;
  return { num, den };
}

export type MultiPrimeRankResult = {
  rank: number;
  nullity: number;
  pivotCols: number[];
  primeRanks: { prime: bigint; rank: number }[];
  psdHadamardBound: bigint | null;
  primeProduct: bigint;
  hadamardCertified: boolean;
  nullVectorCertified: boolean;
  kernelBasis: bigint[][];
};

/**
 * PSD-Hadamard multi-prime modular elimination across verified 61-bit primes
 * `{2^61 - 1, 2^61 - 31, 2^61 - 45}` (never composite `2^61 - 21`), paired with
 * CRT rational reconstruction and exact integer `M * z == 0` two-sided certification.
 */
export function psdHadamardMultiPrimeRank(
  matrix: readonly (readonly (bigint | number)[])[],
  opts?: {
    primes?: readonly bigint[];
    isPsdGram?: boolean;
  },
): MultiPrimeRankResult {
  const primes = opts?.primes ?? VERIFIED_61BIT_PRIMES;
  assertVerifiedPrimes(primes);

  const M: bigint[][] = matrix.map((row) =>
    row.map((v) => (typeof v === "bigint" ? v : BigInt(v))),
  );
  const n = M.length;
  const m = n === 0 ? 0 : M[0].length;
  for (const row of M) {
    if (row.length !== m) {
      throw new Error("Matrix rows must have uniform column length");
    }
  }
  if (m === 0 || n === 0) {
    const bareiss = bareissRankAndKernel(M);
    return {
      rank: bareiss.rank,
      nullity: bareiss.nullity,
      pivotCols: bareiss.pivotCols,
      primeRanks: primes.map((p) => ({ prime: p, rank: 0 })),
      psdHadamardBound: 0n,
      primeProduct: primes.reduce((acc, p) => acc * p, 1n),
      hadamardCertified: true,
      nullVectorCertified: true,
      kernelBasis: bareiss.kernelBasis,
    };
  }

  const runs = primes.map((p) => modularGaussJordan(M, p));
  let maxRank = 0;
  for (const run of runs) {
    if (run.rank > maxRank) maxRank = run.rank;
  }

  // Group primes achieving maxRank by pivot column signature and pick the group with largest primeProduct
  const groupsByPivot = new Map<string, { runs: ModularRref[]; product: bigint }>();
  for (const run of runs) {
    if (run.rank !== maxRank) continue;
    const key = run.pivotCols.join(",");
    const g = groupsByPivot.get(key);
    if (g) {
      g.runs.push(run);
      g.product *= run.prime;
    } else {
      groupsByPivot.set(key, { runs: [run], product: run.prime });
    }
  }
  let bestGroup: { runs: ModularRref[]; product: bigint } | null = null;
  for (const g of groupsByPivot.values()) {
    if (bestGroup === null || g.product > bestGroup.product) {
      bestGroup = g;
    }
  }
  const matchingRuns = bestGroup!.runs;
  const bestRun = matchingRuns[0];
  const primeProduct = bestGroup!.product;

  let psdHadamardBound: bigint | null = null;
  let hadamardCertified = false;
  if (opts?.isPsdGram && n === m) {
    const diags = M.map((row, idx) => row[idx]).sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));
    if (diags.every((d) => d >= 0n)) {
      if (maxRank === m) {
        psdHadamardBound = diags.reduce((acc, d) => acc * (d === 0n ? 1n : d), 1n);
        hadamardCertified = true; // Lower bound maxRank == m already proves full rank unconditionally
      } else {
        // Bound every (maxRank + 1) x (maxRank + 1) principal minor: 0 <= det(G_{S,S}) <= prod_{t=0..maxRank} d_{(t)}
        let prod = 1n;
        for (let t = 0; t <= maxRank && t < diags.length; t += 1) {
          prod *= diags[t];
        }
        psdHadamardBound = prod;
        hadamardCertified = prod < primeProduct;
      }
    }
  }

  // Reconstruct m - maxRank candidate integer nullspace basis vectors via CRT + rational reconstruction
  const pivSet = new Set(bestRun.pivotCols);
  const moduli = matchingRuns.map((r) => r.prime);
  const kernelBasis: bigint[][] = [];
  let reconstructionOk = true;

  for (let col = 0; col < m; col += 1) {
    if (pivSet.has(col)) continue;
    const rats: { num: bigint; den: bigint }[] = [];
    let lcmDen = 1n;

    for (let t = 0; t < maxRank; t += 1) {
      const residues = matchingRuns.map((run) => run.rref[t][col]);
      const combined = crtCombine(residues, moduli);
      const rec = rationalReconstruct(combined.value, combined.modulus);
      if (!rec) {
        reconstructionOk = false;
        break;
      }
      rats.push(rec);
      lcmDen = (lcmDen / gcdBigInt(lcmDen, rec.den)) * rec.den;
    }
    if (!reconstructionOk) break;

    const vec = new Array<bigint>(m).fill(0n);
    vec[col] = lcmDen;
    for (let t = 0; t < maxRank; t += 1) {
      vec[bestRun.pivotCols[t]] = -rats[t].num * (lcmDen / rats[t].den);
    }
    kernelBasis.push(primitiveNormalizeVector(vec, col));
  }

  const nullVectorCertified =
    reconstructionOk &&
    kernelBasis.length === m - maxRank &&
    verifyIntegerNullspaceBasis(M, kernelBasis);

  return {
    rank: maxRank,
    nullity: m - maxRank,
    pivotCols: bestRun.pivotCols,
    primeRanks: runs.map((r) => ({ prime: r.prime, rank: r.rank })),
    psdHadamardBound,
    primeProduct,
    hadamardCertified,
    nullVectorCertified,
    kernelBasis: nullVectorCertified ? kernelBasis : [],
  };
}

export type UnconditionalQRankResult = {
  rank: number;
  nullity: number;
  pivotCols: number[];
  kernelBasis: bigint[][];
  method: "BAREISS_EXACT_BIGINT" | "MULTI_PRIME_TWO_SIDED_CERTIFIED" | "BAREISS_FALLBACK_EXACT";
  hadamardCertified: boolean;
  nullVectorCertified: boolean;
};

/**
 * Unconditional Q-rank & nullspace `V / ker G`:
 * - Uses arbitrary-precision `BigInt` Fraction-Free Bareiss Elimination for `m <= 64`.
 * - Uses PSD-Hadamard multi-prime elimination across `{2^61 - 1, 2^61 - 31, 2^61 - 45}`
 *   with two-sided integer `M * z == 0` certification for `m > 64` (falling back to
 *   arbitrary-precision `BigInt` Bareiss if rational entries exceed the 183-bit CRT bound).
 */
export function unconditionalQRankAndNullspace(
  matrix: readonly (readonly (bigint | number)[])[],
  opts?: {
    bareissMaxCols?: number;
    isPsdGram?: boolean;
    primes?: readonly bigint[];
  },
): UnconditionalQRankResult {
  const m = matrix.length === 0 ? 0 : matrix[0].length;
  const threshold = opts?.bareissMaxCols ?? 64;

  if (m <= threshold) {
    const res = bareissRankAndKernel(matrix);
    return {
      rank: res.rank,
      nullity: res.nullity,
      pivotCols: res.pivotCols,
      kernelBasis: res.kernelBasis,
      method: "BAREISS_EXACT_BIGINT",
      hadamardCertified: true,
      nullVectorCertified: true,
    };
  }

  const mp = psdHadamardMultiPrimeRank(matrix, {
    primes: opts?.primes,
    isPsdGram: opts?.isPsdGram,
  });

  if (mp.nullVectorCertified) {
    return {
      rank: mp.rank,
      nullity: mp.nullity,
      pivotCols: mp.pivotCols,
      kernelBasis: mp.kernelBasis,
      method: "MULTI_PRIME_TWO_SIDED_CERTIFIED",
      hadamardCertified: mp.hadamardCertified,
      nullVectorCertified: true,
    };
  }

  // Fallback to exact arbitrary-precision BigInt Bareiss to guarantee unconditional Q-exactness
  const exact = bareissRankAndKernel(matrix);
  return {
    rank: exact.rank,
    nullity: exact.nullity,
    pivotCols: exact.pivotCols,
    kernelBasis: exact.kernelBasis,
    method: "BAREISS_FALLBACK_EXACT",
    hadamardCertified: mp.hadamardCertified,
    nullVectorCertified: true,
  };
}

export type BoundaryStateFeatures = {
  id: string;
  /** Resolved positive/typed boundary feature tokens. */
  features: readonly string[];
  /** Explicit 0x07 OPEN unresolved slots (each receives a private degree-1 proof-guard column). */
  openSlots?: readonly string[];
};

export type TemplateSubtractedQuotient = {
  rawRank: number;
  templateSubtractedRank: number;
  nullity: number;
  independentStateIds: string[];
  dependentStateIds: string[];
  templateEchoStateIds: string[];
  gramMatrix: bigint[][];
  kernelBasis: bigint[][];
  method: UnconditionalQRankResult["method"];
};

function buildGramFromStates(
  states: readonly BoundaryStateFeatures[],
  templateSet: ReadonlySet<string>,
  preserveOpenGuards: boolean,
): { gram: bigint[][]; echoIds: string[] } {
  const m = states.length;
  const featureIndex = new Map<string, number>();
  const stateCols: number[][] = [];
  const echoIds: string[] = [];

  for (let i = 0; i < m; i += 1) {
    const st = states[i];
    const rawUnique = new Set(st.features);
    const colsSet = new Set<number>();

    for (const feat of rawUnique) {
      if (templateSet.has(feat)) continue;
      let idx = featureIndex.get(feat);
      if (idx === undefined) {
        idx = featureIndex.size;
        featureIndex.set(feat, idx);
      }
      colsSet.add(idx);
    }

    if (preserveOpenGuards && st.openSlots) {
      for (let k = 0; k < st.openSlots.length; k += 1) {
        const privateKey = `__OPEN_GUARD__:${i}:${k}:${st.openSlots[k]}`;
        const idx = featureIndex.size;
        featureIndex.set(privateKey, idx);
        colsSet.add(idx);
      }
    }

    if (rawUnique.size > 0 && colsSet.size === 0) {
      echoIds.push(st.id);
    }
    stateCols.push([...colsSet].sort((a, b) => a - b));
  }

  const gram: bigint[][] = Array.from({ length: m }, () => new Array<bigint>(m).fill(0n));
  for (let i = 0; i < m; i += 1) {
    const a = stateCols[i];
    gram[i][i] = BigInt(a.length);
    for (let j = i + 1; j < m; j += 1) {
      const b = stateCols[j];
      let p = 0;
      let q = 0;
      let overlap = 0n;
      while (p < a.length && q < b.length) {
        if (a[p] === b[q]) {
          overlap += 1n;
          p += 1;
          q += 1;
        } else if (a[p] < b[q]) {
          p += 1;
        } else {
          q += 1;
        }
      }
      gram[i][j] = overlap;
      gram[j][i] = overlap;
    }
  }

  return { gram, echoIds };
}

/**
 * Computes Boundary Gram Null-State Quotient `H_phys = V / ker G` paired with
 * Template-Null Subtraction `rank(G(A \ T0))` and private `0x07 OPEN` proof-guard columns.
 */
export function computeTemplateSubtractedQuotient(
  states: readonly BoundaryStateFeatures[],
  templateFeatures: readonly string[] = [],
  opts?: {
    preserveOpenGuards?: boolean;
    bareissMaxCols?: number;
  },
): TemplateSubtractedQuotient {
  const preserveOpen = opts?.preserveOpenGuards ?? true;
  const rawGram = buildGramFromStates(states, new Set<string>(), preserveOpen).gram;
  const rawRes = unconditionalQRankAndNullspace(rawGram, {
    isPsdGram: true,
    bareissMaxCols: opts?.bareissMaxCols,
  });

  const templateSet = new Set(templateFeatures);
  const { gram, echoIds } = buildGramFromStates(states, templateSet, preserveOpen);
  const subRes = unconditionalQRankAndNullspace(gram, {
    isPsdGram: true,
    bareissMaxCols: opts?.bareissMaxCols,
  });

  const pivSet = new Set(subRes.pivotCols);
  const independentStateIds: string[] = [];
  const dependentStateIds: string[] = [];
  for (let i = 0; i < states.length; i += 1) {
    if (pivSet.has(i)) {
      independentStateIds.push(states[i].id);
    } else {
      dependentStateIds.push(states[i].id);
    }
  }

  return {
    rawRank: rawRes.rank,
    templateSubtractedRank: subRes.rank,
    nullity: subRes.nullity,
    independentStateIds,
    dependentStateIds,
    templateEchoStateIds: echoIds,
    gramMatrix: gram,
    kernelBasis: subRes.kernelBasis,
    method: subRes.method,
  };
}
